// Interaction coverage through the real file picker and the native, scrollable image viewports.
'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const files=['landscape.jpg','portrait-exif-6.jpg','landscape-2.jpg'].map(x=>path.resolve(__dirname,'fixtures',x));
async function run(browser,variant,mobile,locale){
 const ctx=await browser.newContext({viewport:mobile?{width:320,height:650}:{width:1280,height:800},locale,hasTouch:mobile});
 try{
  const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(6000);
  await p.goto(pathToFileURL(path.resolve(__dirname,'../dist',variant)).href);
  const $=s=>p.locator(s),picker=p.waitForEvent('filechooser');await $('#addButton').click();await (await picker).setFiles(files);
  await p.waitForFunction(()=>document.querySelectorAll('.photo-card').length===3&&document.querySelector('#analysisProgress').hidden);
  if(mobile)await $('[data-mobile-key=compare]').click();
  const ids=()=>Promise.all(['#selectA','#selectB'].map(s=>$(s).inputValue()));
  assert.deepEqual(await ids(),['p1','p2']);
  const pin=$('#pinCompareA'),link=$('#linkComparePosition'),promote=$('#promoteCompareB');
  assert.equal(await pin.count(),1,'explicit pin control');assert.equal(await link.count(),1,'linked-position control');
  await $('#compareZoom').selectOption('4');await link.check();
  async function moveTo(slot,x,y){await $('#viewport'+slot).evaluate((v,[x,y])=>{
   const im=v.firstElementChild;v.scrollTo(im.clientWidth*x-v.clientWidth/2,im.clientHeight*y-v.clientHeight/2);
  },[x,y]);await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));}
  async function centered(slot,x,y){
   await p.waitForFunction(([slot,x,y])=>{const v=document.querySelector('#viewport'+slot),im=v.firstElementChild;
    const target=(z,box,picture)=>Math.max(0,Math.min(picture-box,z*picture-box/2));
    return v.clientWidth&&Math.abs(v.scrollLeft-target(x,v.clientWidth,im.clientWidth))<2&&Math.abs(v.scrollTop-target(y,v.clientHeight,im.clientHeight))<2;},[slot,x,y]);
  }
  await moveTo('A',.65,.55);
  if(mobile)await $('#slotB').click();await centered('B',.65,.55);
  await moveTo('B',.47,.65);
  if(mobile)await $('#slotA').click();await centered('A',.47,.65);
  await link.uncheck();await moveTo('A',.4,.4);if(mobile)await $('#slotB').click();await centered('B',.47,.65);
  await $('#compareZoom').selectOption('fit');
  assert.equal(await $('#viewportB').evaluate(v=>v.scrollLeft+v.scrollTop),0);
  await pin.check();assert(await $('#selectA').isDisabled());assert(await promote.isEnabled());
  assert.equal(await promote.evaluate(el=>getComputedStyle(el).borderTopWidth),'0px','promotion stays a quiet text action');
  assert.deepEqual(await $('#selectB option').evaluateAll(ns=>ns.map(n=>n.value)),['p2','p3']);
  await $('#slotA').click();await $('#nextButton').click();assert.deepEqual(await ids(),['p1','p3']);
  if(mobile)assert(await $('#viewportB').isVisible(),'B changes and comes into view');
  await $('#nextButton').press('ArrowRight');assert.deepEqual(await ids(),['p1','p2']);
  await promote.focus();await p.keyboard.press('Enter');assert.deepEqual(await ids(),['p2','p1']);assert(await pin.isChecked());
  assert.equal(await $('.photo-card.kept').count(),0);assert.equal(await $('#selectedList li').count(),0);
  await pin.uncheck();assert(await $('#selectA').isEnabled());
  if(mobile)await $('#slotB').click();await $('#selectB').selectOption('p2');assert(await pin.isDisabled(),'do not silently choose another B when the pair is identical');
  await $('#selectB').selectOption('p1');await pin.check();
  if(mobile)await $('[data-mobile-key=photos]').click();await $('#groupFilter').selectOption('g-p1');
  if(mobile)await $('[data-mobile-key=compare]').click();
  assert(!await pin.isChecked(),'never silently pin a replacement outside the selected group');
  assert(await $('#comparePinNotice').isVisible());
  if(mobile)await $('[data-mobile-key=photos]').click();await $('#groupFilter').selectOption('');
  if(mobile)await $('[data-mobile-key=compare]').click();
  assert(await $('#comparePinNotice').isHidden(),'do not show a stale unpin explanation in the next group');
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));assert.deepEqual(errors,[]);
  console.log('compare tools:',variant,mobile?'mobile':'desktop',locale);
 }finally{await ctx.close();}
}
(async()=>{const browser=await chromium.launch(process.env.BSP_CHROMIUM_PATH?{executablePath:process.env.BSP_CHROMIUM_PATH}:{});try{
 for(const v of (process.env.BSP_COMPARE_VARIANT?[process.env.BSP_COMPARE_VARIANT]:['index.html','index.self-extract.html']))for(const m of [false,true])for(const l of ['ja','en'])await run(browser,v,m,l);
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
