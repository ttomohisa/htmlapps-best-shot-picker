'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const app=fs.readFileSync(require('node:path').join(__dirname,'../src/app.js'),'utf8');
function sync(){const match=app.match(/  function syncZoomKeyboard\(\) \{[^]*?\n  \}/);assert(match,'actual keyboard eligibility function exists');const nodes=['viewportA','viewportB','previewViewport'].map(()=>({clientWidth:200,clientHeight:150,scrollWidth:200,scrollHeight:150,tabIndex:-1,img:{getAttribute:()=> 'blob:photo'},querySelector(){return this.img;}}));const fn=vm.runInNewContext(match[0]+';syncZoomKeyboard',{document:{querySelectorAll:()=>nodes}});return{fn,nodes};}
test('only overflowing, displayed images gain a keyboard tab stop',()=>{const h=sync();h.nodes[0].scrollWidth=400;h.nodes[1].scrollHeight=300;h.fn();assert.deepEqual(h.nodes.map(n=>n.tabIndex),[0,0,-1]);h.nodes[0].scrollWidth=200;h.nodes[1].img.getAttribute=()=>null;h.fn();assert.deepEqual(h.nodes.map(n=>n.tabIndex),[-1,-1,-1]);});
test('hidden viewports never keep a stale tab stop; showing and resizing recomputes eligibility',()=>{const h=sync(),n=h.nodes[0];n.scrollWidth=400;n.clientWidth=0;h.fn();assert.equal(n.tabIndex,-1);n.clientWidth=200;h.fn();assert.equal(n.tabIndex,0);n.clientHeight=0;h.fn();assert.equal(n.tabIndex,-1);n.clientHeight=150;n.clientWidth=500;h.fn();assert.equal(n.tabIndex,-1);});

function compareFn(name){
 const match=app.match(new RegExp('  function '+name+'\\([^]*?\\n  \\}'));
 assert(match,'comparison helper: '+name);return vm.runInNewContext(match[0]+';'+name);
}
test('linked pan uses the center of the oriented image, not the fraction of available travel',()=>{
 const read=compareFn('readCompareAxis'),write=compareFn('writeCompareAxis');
 assert.equal(read(500,200,1000),.6);assert.equal(write(.6,400,2000),1000);
 assert.equal(write(.95,400,500),100);assert.equal(write(.02,400,500),0);
 assert.equal(write(.95,400,220),0);assert.equal(read(0,400,220),.5);
});
test('pinned navigation excludes A, wraps through B candidates, and refuses absent/duplicate choices',()=>{
 const next=compareFn('nextCompareId'),ids=['one','two','three'];
 assert.equal(next(ids,'two',1,'one'),'three');assert.equal(next(ids,'two',-1,'one'),'three');
 assert.equal(next(ids,'three',1,'one'),'two');assert.equal(next(ids,'one',1,'one'),null);
 assert.equal(next(ids,'missing',1,'one'),null);assert.equal(next(['one','two'],'two',1,'one'),null);
 assert.equal(next(ids,'one',1,null),'two');assert.deepEqual(ids,['one','two','three']);
});
