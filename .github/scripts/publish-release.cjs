'use strict';

const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const zlib = require('node:zlib');
const {execFileSync} = require('node:child_process');

const slug = 'best-shot-picker';
const sha256 = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
const repository = 'ttomohisa/htmlapps-best-shot-picker';
const namesFor = tag => {const stem='htmlapps-'+slug+'-'+tag; return [stem+'.html',stem+'.self-extract.html',stem+'.zip','SHA256SUMS.txt'];};
const assetDigest = asset => 'sha256:'+sha256(asset.bytes);
const versionPattern = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;
const shaPattern = /^[a-f0-9]{40}$/;
const readJSON = filename => JSON.parse(fs.readFileSync(filename,'utf8').replace(/^\uFEFF/,''));

function readReleaseRequest(root) {
  const cfg=readJSON(path.join(root,'app.config.json'));
  const pkg=readJSON(path.join(root,'package.json'));
  assert.ok(versionPattern.test(cfg.version)&&pkg.version===cfg.version,'Conflicting or invalid app version');
  assert.equal(cfg.slug,slug,'Unexpected app slug');
  const tag='v'+cfg.version, note=path.join(root,'release-notes',tag+'.md');
  if(!fs.existsSync(note))return null;
  const notes=fs.readFileSync(note,'utf8').trim();
  assert.ok(notes&&notes.length<20_000&&!notes.includes('best-shot-picker release commit:'),'Invalid release notes');
  return {tag,version:cfg.version,notes};
}

function loadVerifiedBuild(dir,head,version) {
  assert.ok(shaPattern.test(head),'Invalid release revision');
  assert.equal(fs.readFileSync(path.join(dir,'build-revision.txt'),'utf8').trim(),head,'Build revision mismatch');
  const manifest=readJSON(path.join(dir,'self-extract-manifest.json'));
  const raw=fs.readFileSync(path.join(dir,'index.html')), wrap=fs.readFileSync(path.join(dir,'index.self-extract.html'));
  const build=raw.toString('utf8').match(/^[ \t]*const BUILD_MANIFEST\s*=\s*(\{.*\});\r?$/m);
  assert.ok(build,'Missing readable build manifest');
  const info=JSON.parse(build[1]);
  assert.deepEqual(readJSON(path.join(dir,'dependency-manifest.json')),info,'Dependency manifest differs from the readable build');
  assert.equal(info.app.slug,slug,'Wrong app in build manifest');
  assert.equal(info.app.version,version,'Build version mismatch');
  assert.ok(Number.isFinite(Date.parse(info.generatedAtUtc)),'Invalid build time');
  const check=(bytes,row,label)=>{
    assert.equal(bytes.length,row?.bytes,label+' manifest size mismatch');
    assert.equal(sha256(bytes),row?.sha256,label+' manifest digest mismatch');
  };
  check(raw,manifest.source,'Readable');check(wrap,manifest.output,'Loader');
  const payload=wrap.toString('ascii').match(/<script id="self-extract-payload" type="application\/octet-stream">([A-Za-z0-9+/=\r\n]+)<\/script>/)?.[1];
  assert.ok(payload,'Missing self-extract loader payload');
  const gz=Buffer.from(payload,'base64');
  check(gz,manifest.compressedPayload,'Payload');
  assert.ok(zlib.gunzipSync(gz,{maxOutputLength:raw.length}).equals(raw),'Loader does not restore the readable build');
  return {raw,wrap};
}

function packageRelease(root,dir,head,request) {
  const {raw,wrap}=loadVerifiedBuild(dir,head,request.version);
  const [normal,loader,zip,sums]=namesFor(request.tag);
  const stage=fs.mkdtempSync(path.join(os.tmpdir(),'bsp-publish-'));
  try{
    // Keep the original distribution layout: stable internal names, versioned downloads.
    fs.writeFileSync(path.join(stage,'index.html'),raw);fs.writeFileSync(path.join(stage,'index.self-extract.html'),wrap);
    const manifests=['dependency-manifest.json','self-extract-manifest.json'];
    for(const file of manifests)fs.copyFileSync(path.join(dir,file),path.join(stage,file));
    const docs=['README-FIRST.txt','README.md','README.ja.md','LICENSE','THIRD_PARTY_NOTICES.md','CHANGELOG.md','dependencies.json'];
    for(const file of docs)fs.copyFileSync(path.join(root,file),path.join(stage,file));
    fs.writeFileSync(path.join(stage,'RELEASE.json'),JSON.stringify({
      repository,tag:request.tag,version:request.version,commit:head,htmlSha256:sha256(raw),
      ...(process.env.GITHUB_RUN_ID&&/^\d+$/.test(process.env.GITHUB_RUN_ID)?{ci:'https://github.com/'+repository+'/actions/runs/'+process.env.GITHUB_RUN_ID}:{})
    },null,2)+'\n');
    execFileSync('zip',['-q','-X',zip,'index.html','index.self-extract.html',...manifests,...docs,'RELEASE.json'],{cwd:stage});
    execFileSync('zip',['-T',zip],{cwd:stage,stdio:'pipe'});
    const assets=[
      {name:normal,bytes:raw,contentType:'text/html; charset=utf-8'},
      {name:loader,bytes:wrap,contentType:'text/html; charset=utf-8'},
      {name:zip,bytes:fs.readFileSync(path.join(stage,zip)),contentType:'application/zip'}
    ];
    const list=assets.map(asset=>sha256(asset.bytes)+'  '+asset.name).join('\n')+'\n';
    assets.push({name:sums,bytes:Buffer.from(list),contentType:'text/plain; charset=utf-8'});
    return {tag:request.tag,head,notes:request.notes,assets};
  }finally{fs.rmSync(stage,{recursive:true,force:true})}
}

function matchAsset(asset,staged) {
  return staged?.name===asset.name&&staged?.size===asset.bytes.length&&staged?.digest===assetDigest(asset);
}

async function publishPlan(plan,api) {
  assert.ok(shaPattern.test(plan.head)&&versionPattern.test(plan.tag.slice(1))&&plan.tag.startsWith('v'),'Invalid release tag or revision');
  assert.deepEqual(plan.assets.map(a=>a.name),namesFor(plan.tag),'Unexpected release assets');
  const marker='<!-- best-shot-picker release commit: '+plan.head+' -->';
  const previous=await api.findRelease(plan.tag);
  const tagged=await api.tagCommit(plan.tag);
  if(previous&&!previous.draft){
    assert.ok(tagged,'Existing published release has no resolvable tag');
    if(tagged!==plan.head||!previous.body?.includes(marker))return 'version-already-used';
    const names=(await api.assets(previous.id)).filter(a=>/^sha256:[a-f0-9]{64}$/.test(a.digest||'')).map(a=>a.name).sort();
    assert.deepEqual(names,namesFor(plan.tag).slice().sort(),'Existing release assets are incomplete');
    return 'already-published';
  }
  assert.ok(!tagged||tagged===plan.head,'Release tag already targets a different commit');
  assert.ok(!tagged||previous,'Existing tag was not created by this release; leaving it alone');
  assert.equal(await api.mainCommit(),plan.head,'Main advanced; refusing to publish an older revision');
  if(previous)assert.ok(previous.body?.includes(marker)&&previous.target_commitish===plan.head,'Existing draft belongs to another request');
  const draft=previous||await api.createDraft(plan,plan.notes+'\n\n'+marker);
  assert.ok(draft.draft&&draft.target_commitish===plan.head&&draft.tag_name===plan.tag,'Wrong draft target');
  const staged=await api.assets(draft.id);
  const expected=new Map(plan.assets.map(a=>[a.name,a]));
  for(const asset of staged)assert.ok(expected.has(asset.name),'Unexpected file in owned draft: '+asset.name);
  assert.equal(new Set(staged.map(a=>a.name)).size,staged.length,'Duplicate assets in staging');
  for(const asset of plan.assets){
    const old=staged.find(a=>a.name===asset.name);
    if(matchAsset(asset,old))continue;
    if(old)await api.removeAsset(old.id);
    const uploaded=await api.upload(draft.id,asset,assetDigest(asset));
    assert.ok(matchAsset(asset,uploaded),'Uploaded asset digest mismatch: '+asset.name);
  }
  const recheck=await api.assets(draft.id);
  assert.ok(recheck.length===plan.assets.length&&plan.assets.every(a=>recheck.some(b=>matchAsset(a,b))),'Release assets did not all verify');
  assert.equal(await api.mainCommit(),plan.head,'Main advanced during release preparation');
  const nowTagged=await api.tagCommit(plan.tag);
  assert.ok(!nowTagged||nowTagged===plan.head,'Tag changed while preparing the release');
  const published=await api.publish(draft.id);
  assert.ok(!published.draft&&published.id===draft.id&&published.tag_name===plan.tag,'GitHub did not publish the requested draft');
  assert.equal(await api.tagCommit(plan.tag),plan.head,'Published tag does not resolve to the verified revision');
  return 'published';
}

function githubReleaseAPI(repository,token) {
  assert.match(repository,/^[a-zA-Z0-9_.-]+\/[a-zA-Z0-9_.-]+$/);
  assert.ok(token,'GitHub Actions release token is not set');
  const prefix='/repos/'+repository;
  const call=async(method,route,{json,bytes,contentType,optional=false,upload=false}={})=>{
    const base=upload?'https://uploads.github.com':'https://api.github.com';
    const headers={'Accept':'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28',
      'User-Agent':'best-shot-picker-release-workflow','Authorization':'Bearer '+token};
    if(contentType)headers['Content-Type']=contentType;
    else if(json)headers['Content-Type']='application/json';
    const res=await fetch(base+prefix+route,{method,headers,redirect:'error',signal:AbortSignal.timeout(90_000),
      body:bytes||(json?JSON.stringify(json):undefined)});
    if(optional&&res.status===404)return null;
    if(res.status===204)return null;
    if(!res.ok)throw new Error('GitHub release API '+method+' '+route+' returned HTTP '+res.status);
    return res.json();
  };
  const get=async(route,optional=false)=>call('GET',route,{optional});
  return {
    async mainCommit(){return (await get('/git/ref/heads/main')).object.sha},
    async tagCommit(tag){
      const ref=await get('/git/ref/tags/'+encodeURIComponent(tag),true);
      if(!ref)return null;
      let object=ref.object;
      const seen=new Set();
      while(object?.type==='tag'){
        if(seen.has(object.sha)||seen.size>=8||!shaPattern.test(object.sha))throw new Error('Invalid annotated tag chain');
        seen.add(object.sha);object=(await get('/git/tags/'+object.sha)).object;
      }
      if(object?.type!=='commit'||!shaPattern.test(object.sha))throw new Error('Tag does not resolve to a commit');
      return object.sha;
    },
    async findRelease(tag){
      const published=await get('/releases/tags/'+encodeURIComponent(tag),true);
      if(published)return published;
      // Listing with write access also finds drafts left by a prior attempt.
      for(let page=1;page<=100;page++){
        const batch=await get('/releases?per_page=100&page='+page);
        const hit=batch.find(r=>r.tag_name===tag);
        if(hit)return hit;
        if(batch.length<100)return null;
      }
      throw new Error('Could not determine whether a draft already exists');
    },
    async createDraft(plan,body){return call('POST','/releases',{json:{
      tag_name:plan.tag,target_commitish:plan.head,name:'Best Shot Picker '+plan.tag,
      body,draft:true,prerelease:false,make_latest:'false'
    }})},
    async assets(id){return get('/releases/'+Number(id)+'/assets?per_page=100')},
    async removeAsset(id){return call('DELETE','/releases/assets/'+Number(id))},
    async upload(id,asset){return call('POST','/releases/'+Number(id)+'/assets?name='+encodeURIComponent(asset.name),{
      upload:true,bytes:asset.bytes,contentType:asset.contentType
    })},
    async publish(id){return call('PATCH','/releases/'+Number(id),{json:{draft:false,make_latest:'true'}})}
  };
}

async function main(action) {
  const root=process.cwd(),request=readReleaseRequest(root);
  if(action==='gate'){
    const state=request?'true':'false';
    fs.appendFileSync(process.env.GITHUB_OUTPUT,'ready='+state+'\n');
    console.log(request?'Requested '+request.tag:'No release notes for this version; not publishing.');
    return;
  }
  assert.ok(['verify','publish'].includes(action)&&request,'No matching release request');
  const expected=process.env.EXPECTED_SHA;
  assert.equal(execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),expected,'Release checkout revision differs');
  const plan=packageRelease(root,process.env.ARTIFACT_DIR,expected,request);
  if(action==='verify'){
    console.log('Verified '+request.tag+' '+expected+': '+plan.assets.map(a=>a.name+' ('+a.bytes.length+' bytes)').join(', '));
    return;
  }
  assert.equal(process.env.GITHUB_REF,'refs/heads/main','Only main may publish');
  assert.equal(process.env.GITHUB_EVENT_NAME,'push','Only a verified main push may publish');
  assert.equal(process.env.GITHUB_SHA,expected,'Workflow and build revision differ');
  assert.equal(process.env.GITHUB_REPOSITORY,repository,'Unexpected release repository');
  const api=githubReleaseAPI(process.env.GITHUB_REPOSITORY,process.env.GH_TOKEN);
  console.log('Release '+request.tag+': '+await publishPlan(plan,api));
}
if(require.main===module)main(process.argv[2]).catch(error=>{console.error(error.message);process.exitCode=1});
module.exports={readReleaseRequest,loadVerifiedBuild,packageRelease,publishPlan,namesFor,sha256};
