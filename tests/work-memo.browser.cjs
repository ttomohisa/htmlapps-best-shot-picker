'use strict';
const assert=require('node:assert/strict'),path=require('node:path'), fs=require('node:fs');
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright');
const key='best-shot-picker.work-memo.v1';
const img=(name,fixture)=>({name,mimeType:fixture.endsWith('png')?'image/png':'image/jpeg',buffer:fs.readFileSync(path.join(__dirname,'fixtures',fixture))});
const a=img('private-a.jpg','landscape.jpg'),b=img('private-b.png','transparent.png');
(async()=>{
 const browser=await chromium.launch();
 try{for(const variant of ['index.html','index.self-extract.html']){
  const context=await browser.newContext({locale:variant==='index.html'?'en':'ja',viewport:{width:1360,height:900}});
  const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(8000);
  const open=async()=>{if(!await page.locator('#workMemo').evaluate(n=>n.open))await page.locator('#workMemo > summary').click();};
  const add=async (files,total=files.length)=>{await page.locator('#fileInput').setInputFiles(files);await page.waitForFunction(n=>document.querySelectorAll('.photo-card').length===n&&!document.querySelector('#analysisProgress:not([hidden])')&&!!document.querySelector('#analysisResult').textContent,total);};
  const apply=async()=>{await page.locator('#restoreMemoButton').click();await page.locator('#appConfirmOk').click();};
  const undo=page.locator('#appToastAction');
  const focusedAndVisible=selector=>page.locator(selector).evaluate(button=>{
    const r=button.getBoundingClientRect();
    return document.activeElement===button && r.top>=document.querySelector('.app-header').getBoundingClientRect().bottom &&
      r.bottom<=document.querySelector('#appMobileBottomBar').getBoundingClientRect().top &&
      document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)===button;
  });
  const read=()=>page.evaluate(k=>localStorage.getItem(k),key);
  await page.goto(pathToFileURL(path.resolve(__dirname,'../dist',variant)).href);
  await page.locator('#workMemo').waitFor({state:'attached'});assert.equal(await read(),null);
  await add([a,b]);await page.locator('.photo-card .keep-button').first().click();
  await page.locator('#nextUnreviewedButton').click();await page.locator('#reviewAndNextButton').click();assert.equal(await read(),null);
  await open();await page.locator('#saveMemoButton').click();await page.waitForFunction(k=>!!localStorage.getItem(k),key);
  const saved=await read();assert(!saved.includes('private-'));assert(JSON.parse(saved).reviewed.length===1);
  await page.reload();await page.locator('#memoAvailable').waitFor();assert.equal(await page.locator('.photo-card').count(),0);
  await add([b,{...a,name:'renamed.jpg'}]);assert.equal(await page.locator('.photo-card.kept').count(),0);
  await page.locator('#memoAvailable').click();await page.locator('#restoreMemoButton').click();await page.locator('#appConfirmCancel').click();
  assert.equal(await page.locator('.photo-card.kept').count(),0);
  await page.setViewportSize({width:320,height:360});
  await page.locator('[data-mobile-key="save"]').click();
  await apply();
  await page.waitForFunction(()=>document.querySelectorAll('.photo-card.kept').length===1);
  assert.equal(await page.locator('.photo-card.kept .photo-name').textContent(),'renamed.jpg');assert.match(await page.locator('#reviewProgress').textContent(),/1\s*\/\s*2/);
  assert(await focusedAndVisible('#appToastAction'),'Undo is reachable above the phone navigation');
  await page.keyboard.press('Enter');
  assert(await focusedAndVisible('#restoreMemoButton'),'Undo returns focus to Apply memo');
  assert.equal(await page.locator('.photo-card.kept').count(),0);
  assert.match(await page.locator('#reviewProgress').textContent(),/0\s*\/\s*2/);
  assert.match(await page.locator('#memoStatus').innerText(),/undone|取り消しました/);
  assert.equal(await read(),saved);
  await page.setViewportSize({width:1360,height:900});
  await apply();
  // A failed replacement must leave the earlier record intact.
  await page.evaluate(()=>{window.memoOriginalSet=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='best-shot-picker.work-memo.v1')throw new DOMException('test quota','QuotaExceededError');return window.memoOriginalSet.call(this,k,v);};});
  await page.locator('#saveMemoButton').click();await page.locator('#appConfirmOk').click();
  await page.waitForFunction(()=>/space|空き容量/.test(document.querySelector('#memoStatus').textContent));assert.equal(await read(),saved);
  await page.evaluate(()=>{Storage.prototype.setItem=window.memoOriginalSet;});
  // Holding an actual file read lets a user change Keep during the matching pass.
  await page.evaluate(()=>{const orig=Blob.prototype.arrayBuffer;Blob.prototype.arrayBuffer=async function(){Blob.prototype.arrayBuffer=orig;await new Promise(resolve=>{window.releaseMemoRead=resolve;});return orig.call(this);};});
  await page.locator('#saveMemoButton').click();await page.waitForFunction(()=>typeof window.releaseMemoRead==='function');
  await page.locator('.photo-card .keep-button').first().click();await page.evaluate(()=>window.releaseMemoRead());
  await page.waitForFunction(()=>/changed during|照合中に/.test(document.querySelector('#memoStatus').textContent));assert.equal(await read(),saved);
  // A cloud placeholder can become unreadable after its thumbnail was decoded.
  await page.evaluate(()=>{const orig=Blob.prototype.arrayBuffer;Blob.prototype.arrayBuffer=function(){Blob.prototype.arrayBuffer=orig;return Promise.reject(new DOMException('fixture only','NotReadableError'));};});
  await page.locator('#restoreMemoButton').click();await page.waitForFunction(()=>/could not be read|読み取れません/.test(document.querySelector('#memoStatus').textContent));
  assert.equal(await read(),saved);assert.equal(await page.locator('.photo-card.kept').count(),2);
  await page.locator('#clearButton').click();await page.locator('#appConfirmOk').click();assert.equal(await read(),saved);
  await add([a,{...a,name:'copy.jpg'},img('new.png','quality-detail.png')]);await open();await page.locator('#restoreMemoButton').click();
  await page.waitForFunction(()=>!document.querySelector('#restoreMemoButton').disabled && document.querySelector('#memoStatus').textContent.includes('1'));
  assert.equal(await page.locator('.photo-card.kept').count(),0);assert(!await page.locator('#appConfirmDialog').evaluate(n=>n.open));
  await page.locator('#saveMemoButton').click();await page.locator('#appConfirmCancel').click();assert.equal(await read(),saved);
  await page.locator('#deleteMemoButton').click();await page.locator('#appConfirmCancel').click();assert.equal(await read(),saved);
  await page.locator('#deleteMemoButton').click();await page.locator('#appConfirmOk').click();assert.equal(await read(),null);assert.equal(await page.locator('.photo-card').count(),3);
  // Both photos and both groups are marked in the memo, but only the second
  // of each is new when we apply it. Undo must leave the first pair alone.
  await page.reload();await page.locator('#addButton').waitFor();await add([a,b]);
  for(const button of await page.locator('.photo-card .keep-button').all())await button.click();
  await page.locator('#nextUnreviewedButton').click();
  await page.locator('#reviewAndNextButton').click();await page.locator('#reviewAndNextButton').click();
  await open();await page.locator('#saveMemoButton').click();await page.waitForFunction(k=>!!localStorage.getItem(k),key);
  const both=await read();
  await page.reload();await page.locator('#memoAvailable').waitFor();await add([a,b]);
  await page.locator('#nextUnreviewedButton').click();await page.locator('#reviewAndNextButton').click();
  await page.locator('#groupFilter').selectOption('');
  await page.locator('.photo-card .keep-button').first().click();
  await page.locator('#memoAvailable').click();await page.locator('#restoreMemoButton').click();await page.locator('#appConfirmCancel').click();
  assert(await undo.isVisible(),'Cancelling leaves the preceding Keep Undo available');
  await apply();
  assert.equal(await page.locator('.photo-card.kept').count(),2);
  assert.match(await page.locator('#reviewProgress').textContent(),/All groups reviewed|すべてのグループを確認済み/);
  await page.locator('#restoreMemoButton').click();
  await page.waitForFunction(()=>/No new marks|追加できる印/.test(document.querySelector('#memoStatus').textContent));
  assert(await undo.isVisible());await undo.click();
  assert.equal(await page.locator('.photo-card.kept .photo-name').textContent(),a.name);
  assert.match(await page.locator('#reviewProgress').textContent(),/1\s*\/\s*2/);
  assert.match(await page.locator('.group-chip').first().textContent(),/Reviewed|確認済み/);
  assert.equal(await read(),both);
  await apply();await add([{...b,name:'later.png'}],3);
  assert(await undo.isHidden(),'New input invalidates memo Undo');
  assert.match(await page.locator('#reviewProgress').textContent(),/2\s*\/\s*3/);
  assert.equal(await page.locator('.photo-card.kept').count(),2);
  assert.deepEqual(errors,[]);console.log('memo: save/reload, changed input order/filename, review, Undo, later input, ambiguous, new/missing, cancel, reset and delete:',variant);
  await context.close();
 }}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
