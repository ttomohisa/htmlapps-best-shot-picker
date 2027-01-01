'use strict';
const {test} = require('node:test'), assert=require('node:assert/strict');
const Core=require('../src/core.js');
const k=n=>n.toString(16).padStart(64,'0');
const photo=(n,key,kept=false)=>({id:'session-'+n,key:k(key),kept,file:{name:'private.jpg',path:'/home/private.jpg'},name:'private.jpg',gps:'secret'});
const group=(id,members,reviewed=false)=>({id,ids:members.map(p=>p.id),reviewed});
test('fingerprints use every byte, not filename, date or selected sampling windows; bounded chunks and cancellation',async()=>{
 const data=new Uint8Array(4*1024*1024+1), one=new Blob([data]);let max=0;
 const file={size:one.size,slice:(a,b)=>{max=Math.max(max,b-a);return one.slice(a,b);},name:'a.jpg'};
 const a=await Core.workMemoKey(file);assert.match(a,/^[0-9a-f]{64}$/);assert(max<=4*1024*1024);assert.equal(a,await Core.workMemoKey(one));
 data[data.length-1]=1;assert.notEqual(a,await Core.workMemoKey(new Blob([data])));
 const c=new AbortController();c.abort();await assert.rejects(Core.workMemoKey(file,c.signal),{name:'AbortError'});
});
test('memo contains only identifiers, keep flags and reviewed memberships; session ids/names never serialized',()=>{
 const a=photo(1,10,true),b=photo(2,11);
 const memo=Core.makeWorkMemo([a,b],[group('session-group',[a,b],true)]);
 assert.deepEqual(memo,{version:1,photos:[[k(10),1],[k(11),0]],reviewed:[[0,1]]});
 assert.deepEqual(Core.parseWorkMemo(JSON.stringify(memo)),memo);
});
test('reordered new session ids match whole reviewed sets, merging only positive marks',()=>{
 const a=photo(1,10,true),b=photo(2,11),c=photo(3,12);const memo=Core.makeWorkMemo([a,b,c],[group('g',[a,b],true),group('h',[c])]);
 const x=photo(50,11,true),y=photo(51,10),z=photo(52,12,true),groups=[group('different',[x,y]),group('already',[z],true)];
 const plan=Core.planWorkMemo(memo,[x,y,z],groups);
 assert.deepEqual(plan.keepIds,[y.id]);assert.deepEqual(plan.reviewIds,['different']);assert.equal(plan.matched,3);assert.equal(plan.missing+plan.ambiguous+plan.extra+plan.skippedGroups,0);
 assert(!y.kept&&!groups[0].reviewed && z.kept && groups[1].reviewed);
});
test('the memo plan lists only new marks without counting existing reviews as mismatches',()=>{
 const a=photo(1,1,true),b=photo(2,2,true);
 const memo=Core.makeWorkMemo([a,b],[group('g',[a],true),group('h',[b],true)]);
 const x=photo(3,1,true),y=photo(4,2);
 const plan=Core.planWorkMemo(memo,[x,y],[group('already',[x],true),group('new',[y])]);
 assert.deepEqual(plan,{keepIds:[y.id],reviewIds:['new'],matched:2,missing:0,ambiguous:0,extra:0,skippedGroups:0});
 assert.equal(y.kept,false);
});
test('missing, changed, new and byte-identical copies cannot transfer a choice to a lookalike or partial group',()=>{
 const a=photo(1,1,true),b=photo(2,2,true),d=photo(3,2,false),c=photo(4,3,true);
 const memo=Core.makeWorkMemo([a,b,d,c],[group('g',[a,c],true),group('dups',[b,d],true)]);
 const present=[photo(10,1),photo(11,2),photo(12,4)];
 const plan=Core.planWorkMemo(memo,present,[group('smaller',[present[0]])]);
 assert.deepEqual(plan.keepIds,[present[0].id]);assert.deepEqual(plan.reviewIds,[]);assert.equal(plan.skippedGroups,2);
 assert.equal(plan.matched,1);assert.equal(plan.missing,1);assert.equal(plan.ambiguous,2);assert.equal(plan.extra,1);
 const newDupe=Core.planWorkMemo(memo,[photo(11,1),photo(12,1)],[]);assert.deepEqual(newDupe.keepIds,[]);assert.equal(newDupe.ambiguous,1);
});
test('invalid and oversized records are rejected as a whole rather than partly applied',()=>{
 const good={version:1,photos:[[k(1),1],[k(2),0]],reviewed:[[0,1]]};
 for(const delta of [{version:2},{photos:[[k(1),'yes']]},{photos:[['photo-1',0]]},{reviewed:[[0,2]]},{reviewed:[[1,1]]},{reviewed:[[0],[0]]},{reviewed:[[]]},{photos:[]}])assert.throws(()=>Core.parseWorkMemo(JSON.stringify({...good,...delta})));
 assert.throws(()=>Core.parseWorkMemo(' '.repeat(2*1024*1024+1)));assert.throws(()=>Core.makeWorkMemo(Array(10001).fill(photo(1,1)),[]));
});
