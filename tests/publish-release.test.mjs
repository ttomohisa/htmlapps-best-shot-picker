import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { gzipSync } from 'node:zlib';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { publishPlan, loadVerifiedBuild, sha256, namesFor, readReleaseRequest } = require('../.github/scripts/publish-release.cjs');
const head='1'.repeat(40), another='2'.repeat(40), tag='v1.1.0';
function makePlan(){
  const assets=namesFor(tag).map(name=>({name,bytes:Buffer.from(name),contentType:'application/octet-stream'}));
  return { tag, head, notes:'Test notes', assets };
}
function mock({current=head,start=null,tagged=null,failAt=0}={}){
  let release=start, tagValue=tagged, uploads=0, calls=[];
  const code=(message)=>Promise.reject(new Error(message));
  const methods={
    async mainCommit(){return current},
    async tagCommit(){return tagValue},
    async findRelease(){return release},
    async createDraft(plan,body){calls.push('draft');return release={id:91,tag_name:plan.tag,target_commitish:plan.head,body,draft:true,assets:[]}},
    async assets(id){assert.equal(id,release.id);return release.assets.map(x=>({...x}))},
    async upload(id,asset,digest){
      assert.equal(id,release.id);calls.push('upload:'+asset.name);
      if(++uploads===failAt)return code('temporary upload failure');
      const uploaded={id:100+uploads,name:asset.name,size:asset.bytes.length,digest};
      release.assets.push(uploaded);return uploaded;
    },
    async removeAsset(id){calls.push('remove:'+id);release.assets=release.assets.filter(asset=>asset.id!==id)},
    async publish(id){assert.equal(id,release.id);calls.push('publish');tagValue=release.target_commitish;release.draft=false;return {...release}},
  };
  return { methods,calls,record:()=>release,rerun:()=>{calls.length=0;uploads=0;failAt=0} };
}
test('verified current main revision publishes exactly one complete release',async()=>{
  const plan=makePlan(),api=mock();
  assert.equal(await publishPlan(plan,api.methods),'published');
  assert.equal(api.record().draft,false);
  assert.equal(api.record().target_commitish,head);
  assert.deepEqual(api.record().assets.map(a=>a.name),namesFor(tag));
  assert.equal(api.calls.at(-1),'publish');
  api.rerun();
  assert.equal(await publishPlan(plan,api.methods),'already-published');
  assert.deepEqual(api.calls,[]);
});
test('upload failure leaves an owned draft, and retry publishes only after all digests verify',async()=>{
  const plan=makePlan(),api=mock({failAt:3});
  await assert.rejects(publishPlan(plan,api.methods),/temporary upload failure/);
  assert.equal(api.record().draft,true);
  assert.equal(api.record().assets.length,2);
  assert.ok(!api.calls.includes('publish'));
  api.rerun();
  assert.equal(await publishPlan(plan,api.methods),'published');
  assert.deepEqual(api.calls,[...namesFor(tag).slice(2).map(n=>'upload:'+n),'publish']);
});
test('a resumed draft replaces stale build assets without mixing two builds',async()=>{
  const initial=makePlan(),api=mock({failAt:3});
  await assert.rejects(publishPlan(initial,api.methods));
  api.rerun();
  const different={...initial,assets:initial.assets.map(a=>({...a,bytes:Buffer.concat([Buffer.from('regenerated'),a.bytes])}))};
  assert.equal(await publishPlan(different,api.methods),'published');
  assert.equal(api.calls.filter(c=>c.startsWith('remove:')).length,2);
  assert.equal(api.record().draft,false);
  assert.deepEqual(api.record().assets.map(a=>a.digest),different.assets.map(a=>'sha256:'+sha256(a.bytes)));
});
test('rejects tag collision, undeclared draft ownership, changed main and incomplete asset uploads',async()=>{
  const plan=makePlan();
  for(const options of [
    {tagged:another},{tagged:head},{current:another},
    {start:{id:2,tag_name:tag,target_commitish:head,body:'owner notes',draft:true,assets:[]}},
  ]){
    const api=mock(options);
    await assert.rejects(publishPlan(plan,api.methods));
    assert.deepEqual(api.calls,[]);
  }
  const api=mock();
  api.methods.upload=async()=>({digest:'sha256:incorrect'});
  await assert.rejects(publishPlan(plan,api.methods),/asset|digest/i);
  assert.equal(api.record().draft,true);
  assert.ok(!api.calls.includes('publish'));
});
test('an existing published version is not rewritten when a later main keeps the version',async()=>{
  const api=mock({tagged:another,start:{id:5,tag_name:tag,body:'existing notes',draft:false}});
  assert.equal(await publishPlan(makePlan(),api.methods),'version-already-used');
  assert.deepEqual(api.calls,[]);
});
test('staging rejects the wrong revision, version, and altered self-extract payload',()=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'bsp-release-test-'));
  try{
    const put=(n,b)=>fs.writeFileSync(path.join(dir,n),b);
    const raw=Buffer.from('    const BUILD_MANIFEST = '+JSON.stringify({generatedAtUtc:'2026-12-17T09:00:00Z',app:{slug:'best-shot-picker',version:'1.1.0'}})+';\n');
    const payload=gzipSync(raw);
    const wrap=Buffer.from('<script id="self-extract-payload" type="application/octet-stream">'+payload.toString('base64')+'</script>');
    put('dependency-manifest.json',JSON.stringify({generatedAtUtc:'2026-12-17T09:00:00Z',app:{slug:'best-shot-picker',version:'1.1.0'}}));
    put('index.html',raw);put('index.self-extract.html',wrap);put('build-revision.txt',head);
    put('self-extract-manifest.json',JSON.stringify({
      source:{bytes:raw.length,sha256:sha256(raw)},
      compressedPayload:{bytes:payload.length,sha256:sha256(payload)},
      output:{bytes:wrap.length,sha256:sha256(wrap)},
    }));
    assert.deepEqual(loadVerifiedBuild(dir,head,'1.1.0'),{raw,wrap});
    assert.throws(()=>loadVerifiedBuild(dir,another,'1.1.0'),/revision/i);
    assert.throws(()=>loadVerifiedBuild(dir,head,'1.2.0'),/version/i);
    put('dependency-manifest.json','{}');
    assert.throws(()=>loadVerifiedBuild(dir,head,'1.1.0'),/dependency manifest/i);
    put('dependency-manifest.json',JSON.stringify({generatedAtUtc:'2026-12-17T09:00:00Z',app:{slug:'best-shot-picker',version:'1.1.0'}}));
    put('index.self-extract.html',Buffer.from('wrong ordinary file'));
    assert.throws(()=>loadVerifiedBuild(dir,head,'1.1.0'),/manifest|loader/i);
  }finally{fs.rmSync(dir,{recursive:true,force:true})}
});
test('release requires a matching version in config/package and an explicit note file',()=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'bsp-requests-test-'));
  try{
    const put=(n,b)=>fs.writeFileSync(path.join(dir,n),JSON.stringify(b));
    put('app.config.json',{version:'1.1.0',slug:'best-shot-picker'});
    put('package.json',{version:'1.0.0'});
    assert.throws(()=>readReleaseRequest(dir),/version/i);
    put('package.json',{version:'1.1.0'});
    assert.equal(readReleaseRequest(dir),null);
    fs.mkdirSync(path.join(dir,'release-notes'));
    fs.writeFileSync(path.join(dir,'release-notes','v1.1.0.md'),'Picker changes\n');
    assert.deepEqual(readReleaseRequest(dir),{tag:'v1.1.0',version:'1.1.0',notes:'Picker changes'});
  }finally{fs.rmSync(dir,{recursive:true,force:true})}
});

test('only a successful deployment of a pushed main commit can release',()=>{
 const yml=fs.readFileSync(new URL('../.github/workflows/deploy-pages.yml',import.meta.url),'utf8');
 const release=yml.split(/^  release:\s*$/m)[1];assert.ok(release);
 assert.match(release,/github\.event_name == 'push'/);assert.match(release,/github\.ref == 'refs\/heads\/main'/);
 assert.match(release,/needs\.deploy\.result == 'success'/);assert.doesNotMatch(release,/needs\.deploy\.result == 'skipped'/);
 assert.match(release,/needs: \[build, deploy\]/);
});
