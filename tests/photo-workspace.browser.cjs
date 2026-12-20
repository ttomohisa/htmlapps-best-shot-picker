'use strict';
// Seven unrelated synthetic images reproduce the busy all-singles case without a personal library.
const assert=require('node:assert/strict'),path=require('node:path');
const { pathToFileURL }=require('node:url'),{ chromium }=require('playwright');
const { flatPng }=require('./performance.browser.cjs');
(async()=>{
 const browser=await chromium.launch();
 try {for (const variant of ['index.html','index.self-extract.html']) {
   for (const [width,height,locale] of [[320,568,'ja'],[390,780,'ja'],[390,780,'en'],[844,390,'en'],[1360,900,'en']]) {
     const mobile=width<768||height<500;
     const context=await browser.newContext({viewport:{width,height},locale,hasTouch:mobile});
     try {
       const page=await context.newPage();const errors=[];
       page.on('pageerror',e=>errors.push(e.message));
       await page.goto(pathToFileURL(path.resolve(__dirname,'../dist',variant)).href);
       const add=page.locator('#addButton'); await add.waitFor();
       assert(await page.locator('#sessionBar').isHidden(),'no empty counter/reset');
       assert(await page.locator('#fileFallbackButton').isHidden(),'no competing fallback');
       const addPicker=page.waitForEvent('filechooser'); await add.click();
       const picked=await addPicker;assert.equal(await picked.element().getAttribute('id'),'fileInput');
       const files=Array.from({length:7},(_,i)=>({name:'shot-'+i+'.png',mimeType:'image/png',buffer:flatPng(2+i)}));
       if(mobile){
         // A provider can return zero files, so the alternative must not require an error.
         await picked.setFiles([]);await page.locator('#pickerOptions summary').click();
         const fallbackPicker=page.waitForEvent('filechooser');await page.locator('#fileFallbackButton').click();
         const fallback=await fallbackPicker;assert.equal(await fallback.element().getAttribute('id'),'fileFallbackInput');
         assert.equal(await fallback.element().getAttribute('accept'),null);await fallback.setFiles(files);
         await page.locator('#pickerOptions summary').click();
       }else{await picked.setFiles(files);}
       await page.waitForFunction(()=>document.querySelectorAll('.photo-card').length===7 && !document.querySelector('#analysisProgress:not([hidden])') && document.querySelector('#analysisResult').textContent.length>0);
       assert(await page.locator('#regroupButton').isHidden());
       assert(await page.locator('#similarityLimit').isHidden());
       const summary=await page.locator('#groupSummary').innerText();
       assert.match(summary,/7/);assert.doesNotMatch(summary,/\b0\b/);
       await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));
       if(height>=568)assert(await page.locator('.photo-card').first().evaluate(n=>n.getBoundingClientRect().top < (document.querySelector('#appMobileBottomBar').getBoundingClientRect().top || innerHeight)-36),'first photo visible');
       await page.locator('#groupBreakdown summary').click();assert.equal(await page.locator('.group-chip:visible').count(),7);
       assert(await page.locator('#regroupButton').isVisible());await page.locator('#groupBreakdown summary').click();
       await page.locator('#similarityTitle').press('Enter');assert(await page.locator('#similarityLimit').isVisible());await page.locator('#similarityTitle').press('Enter');
       assert(await page.locator('#findSimilarButton').isHidden());
       const card=page.locator('.photo-card').first();await card.locator('.keep-button').click();
       assert.equal(await card.locator('.keep-button').getAttribute('aria-pressed'),'true');
       assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
       assert.deepEqual(errors,[]);console.log('photo workspace:',variant,width+'x'+height,locale);
     } finally {await context.close();}
   }
 }}finally{await browser.close();}
})().catch(e=>{console.error(e); process.exitCode=1;});
