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
  const add=async files=>{await page.locator('#fileInput').setInputFiles(files);await page.waitForFunction(n=>document.querySelectorAll('.photo-card').length===n&&!document.querySelector('#analysisProgress:not([hidden])')&&!!document.querySelector('#analysisResult').textContent,files.length);};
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
  await page.locator('#restoreMemoButton').click();await page.locator('#appConfirmOk').click();
  await page.waitForFunction(()=>document.querySelectorAll('.photo-card.kept').length===1);
  assert.equal(await page.locator('.photo-card.kept .photo-name').textContent(),'renamed.jpg');assert.match(await page.locator('#reviewProgress').innerText(),/1\s*\/\s*2/);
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
  assert.deepEqual(errors,[]);console.log('memo: save/reload, changed input order/filename, review, ambiguous, new/missing, cancel, reset and delete:',variant);
  await context.close();
 }}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
