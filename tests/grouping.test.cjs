const {test}=require('node:test'),assert=require('node:assert/strict'),G=require('../src/grouping.js');
function photo(id,{hash='aaaaaaaaaaaaaaaa',color=100,time,domain='wall',deviation=30,kept=false}={}){return{id,kept,features:{version:G.CONFIG.version,hash,rgb:Array(216).fill(color),deviation,aspect:4/3},captureTime:time===undefined?null:{valueMs:time,domain}};}
test('features composite alpha, pack exactly 64 bits, and reject low-information images',()=>{const rgba=[];for(let y=0;y<8;y++)for(let x=0;x<9;x++)rgba.push(x*25,y*25,0,255);const f=G.features(rgba,9,8,1);assert.equal(f.hash,'0000000000000000');assert.equal(f.rgb.length,216);assert(f.deviation>12);assert.equal(G.hamming('0000000000000000','ffffffffffffffff'),64);assert.throws(()=>G.features([],8,8,1));assert.equal(G.pairDecision(photo('a',{deviation:0}),photo('b',{deviation:0})).match,false);});
test('modified time never relaxes strict visual conditions; capture domains must agree',()=>{const a=photo('a'),b=photo('b',{color:110});a.timestamp=b.timestamp=100;assert(!G.pairDecision(a,b).match);a.captureTime={valueMs:100,domain:'wall'};b.captureTime={valueMs:101,domain:'wall'};assert(G.pairDecision(a,b).match);b.captureTime.domain='instant';assert(!G.pairDecision(a,b).match);b.captureTime={valueMs:100000,domain:'wall'};assert.equal(G.pairDecision(a,b).reason,'capture-time-gap');});
test('exact bytes override metadata, but hash collisions and flat colors do not',()=>{const a=photo('a',{deviation:0}),b=photo('b',{deviation:0,color:255});assert(!G.pairDecision(a,b).match);a.duplicateSetId=b.duplicateSetId='d1';assert.equal(G.pairDecision(a,b).reason,'exact-bytes');});
test('complete linkage prevents A-B-C bridging and keeps deterministic order',async()=>{const photos=[photo('a',{color:100,time:0}),photo('b',{color:110,time:1}),photo('c',{color:120,time:2})];assert(G.pairDecision(photos[0],photos[1]).match);assert(G.pairDecision(photos[1],photos[2]).match);assert(!G.pairDecision(photos[0],photos[2]).match);const groups=await G.groupPhotos(photos);assert.deepEqual(groups.map(g=>g.ids),[['a','b'],['c']]);assert.deepEqual(await G.groupPhotos(photos),groups);G.validate(groups,photos.map(p=>p.id));});
test('incremental import does not join existing groups through a bridge',async()=>{const photos=[photo('a',{color:100,time:0}),photo('c',{color:120,time:2}),photo('b',{color:110,time:1})];const previousGroups=await G.groupPhotos(photos.slice(0,2));const groups=await G.groupPhotos(photos,{previousGroups});assert.deepEqual(groups.map(g=>g.ids),[['a','b'],['c']]);});
test('split, move, merge, review and Undo preserve IDs, later input and kept flags',async()=>{const photos=[photo('a',{kept:true}),photo('b'),photo('c',{color:240})];const initial=await G.groupPhotos(photos);const split=G.editGroups(initial,{type:'split',sourceId:'g-a',photoId:'b'});assert(split.groups.find(g=>g.ids.includes('b')).manual);photos.push(photo('d'));const added=await G.groupPhotos(photos,{previousGroups:split.groups});assert.equal(added.find(g=>g.id==='g-a').ids.length,1);const undone=G.undoEdit(added,split.patch);assert.deepEqual(undone.find(g=>g.id==='g-a').ids,['a','b']);assert(undone.some(g=>g.ids.includes('d')));assert(photos[0].kept);for(const type of ['move','merge','review']){const edit=G.editGroups(initial,{type,sourceId:'g-a',targetId:'g-c',photoId:'b'});G.validate(edit.groups,['a','b','c']);assert.deepEqual(G.undoEdit(edit.groups,edit.patch),initial);}assert(photos[0].kept);});
test('regroup preserves manual memberships and abort never publishes a partition',async()=>{const photos=[photo('a'),photo('b')],initial=await G.groupPhotos(photos);const split=G.editGroups(initial,{type:'split',sourceId:'g-a',photoId:'b'});assert.deepEqual(await G.groupPhotos(photos,{previousGroups:split.groups,reset:true}),split.groups);const c=new AbortController();c.abort();await assert.rejects(G.groupPhotos(photos,{signal:c.signal}),{name:'AbortError'});});
test('50 labeled synthetic comparison cases cover the pair predicate, not real-photo accuracy',async()=>{for(let i=0;i<50;i++){const base=photo('a'+i,{color:50+i,time:0});const near=photo('b'+i,{color:52+i,time:5});const other=photo('c'+i,{color:100+i,time:10});const groups=await G.groupPhotos([base,near,other]);assert.deepEqual(groups.map(g=>g.ids),[[base.id,near.id],[other.id]]);for(const group of groups)for(const a of group.ids)for(const b of group.ids)if(a!==b)assert(G.pairDecision([base,near,other].find(p=>p.id===a),[base,near,other].find(p=>p.id===b)).match);}});

test('aspect threshold is symmetric at its boundary',()=>{const a=photo('a',{time:0}),b=photo('b',{time:0});a.features.aspect=1;b.features.aspect=1.0252;assert.equal(G.pairDecision(a,b).match,false);assert.equal(G.pairDecision(b,a).match,false);});

test('merge Undo restores original group order',()=>{const initial=['a','b','c'].map(id=>({id:'g-'+id,ids:[id],manual:false,reviewed:false}));const edit=G.editGroups(initial,{type:'merge',sourceId:'g-a',targetId:'g-c'});assert.deepEqual(G.undoEdit(edit.groups,edit.patch),initial);});

test('reviewing a pending group locks its membership for later analysis',async()=>{const pending=[{id:'g-a',ids:['a'],manual:false,reviewed:false,pending:true}];const reviewed=G.editGroups(pending,{type:'review',sourceId:'g-a'}).groups;const grouped=await G.groupPhotos([photo('a'),photo('b')],{previousGroups:reviewed.filter(g=>!g.pending||g.manual)});assert.equal(grouped.length,2);assert.equal(grouped[0].reviewed,true);assert.equal(grouped[0].manual,true);});

test('reviewed automatic groups keep their members while new matches remain unreviewed', async () => {
  const photos = [photo('a', {kept:true}), photo('b'), photo('c'), photo('d')];
  const initial = await G.groupPhotos(photos.slice(0, 2));
  const review = {type:'review', sourceId:'g-a'};
  const previousGroups = G.editGroups(initial, review).groups;
  assert.equal(previousGroups[0].manual, false);
  const grouped = await G.groupPhotos(photos, {previousGroups});
  assert.deepEqual(grouped, [
    {id:'g-a', ids:['a','b'], manual:false, reviewed:true},
    {id:'g-c', ids:['c','d'], manual:false, reviewed:false}
  ]);
  assert.deepEqual(previousGroups, [grouped[0]]);
  const reopened = G.editGroups(previousGroups, review).groups;
  assert.deepEqual(await G.groupPhotos(photos, {previousGroups:reopened}), await G.groupPhotos(photos));
  assert.deepEqual(photos.filter(p=>p.kept).map(p=>p.id), ['a']);
});

test('malformed visual features abstain symmetrically instead of throwing or joining', () => {
  const base = photo('base', { time: 0 });
  const invalid = [
    ['missing feature', null], ['wrong version', { version: 'other' }], ['missing version', { version: undefined }],
    ...['', 'x', '0'.repeat(15), '0'.repeat(17), 'gggggggggggggggg', '0xaaaaaaaaaaaaaaaa', 123, null].map(hash => ['invalid hash', { hash }]),
    ...[undefined, null, [], Array(216), Array(216).fill('100'), { length: 216 }, new Float32Array(216)].map(rgb => ['invalid RGB', { rgb }]),
    ...[NaN, Infinity, -1, 256].map(value => { const rgb = Array(216).fill(100); rgb[123] = value; return ['invalid RGB value', { rgb }]; }),
    ...[NaN, Infinity, 0, -1, '1'].map(aspect => ['invalid aspect', { aspect }]),
    ...[NaN, Infinity, -1, '30', undefined, 128].map(deviation => ['invalid deviation', { deviation }])
  ];
  for (const [label, patch] of invalid) {
    const other = photo('invalid', { time: 0 }); other.features = patch === null ? null : { ...other.features, ...patch };
    for (const [a, b] of [[base, other], [other, base]]) assert.deepEqual(G.pairDecision(a, b), { match: false, reason: 'features-unavailable' }, label);
  }
});

test('unknown timestamp domains never relax strict visual thresholds or impose a capture-time gap', () => {
  for (const domain of [undefined, null, '', 'utc', 'file-last-modified', 'WALL', {}]) {
    const a = photo('a', { time: 0 }), b = photo('b', { time: 1, color: 110 });
    a.captureTime.domain = domain; b.captureTime.domain = domain;
    assert.equal(G.pairDecision(a, b).match, false); assert.equal(G.pairDecision(a, b).reason, 'strict-visual');
    b.features.rgb.fill(100); b.captureTime.valueMs = 999999999;
    assert.equal(G.pairDecision(a, b).match, true); assert.equal(G.pairDecision(a, b).reason, 'strict-visual');
  }
  for (const domain of ['wall', 'instant']) assert.equal(G.pairDecision(photo('a', { time: 0, domain }), photo('b', { time: 1, domain, color: 110 })).reason, 'capture-and-visual');
});

test('validated features retain exact-duplicate priority and ordinary numeric boundary behavior', () => {
  const a = photo('a'), b = photo('b'); a.duplicateSetId = b.duplicateSetId = 'verified';
  a.features = null; b.features = { hash: 'not-hex', rgb: null };
  assert.deepEqual(G.pairDecision(a, b), { match: true, reason: 'exact-bytes' });
  const x = photo('x', { hash: 'AAAAAAAAAAAAAAAA' }), y = photo('y');
  assert.equal(G.pairDecision(x, y).match, true);
  x.features.deviation = 0; assert.equal(G.pairDecision(x, y).reason, 'low-information');
});

test('invalid new features keep a separate group without changing saved membership, order or Keep', async () => {
  const photos = [photo('a', { kept: true }), photo('b'), photo('broken'), photo('later')];
  photos[2].features.hash = 'not-hex';
  const previousGroups = await G.groupPhotos(photos.slice(0, 2));
  const snapshot = structuredClone({ photos, previousGroups });
  const result = await G.groupPhotos(photos, { previousGroups });
  assert.deepEqual(result.map(group => group.ids), [['a', 'b', 'later'], ['broken']]);
  assert.deepEqual({ photos, previousGroups }, snapshot);
});
