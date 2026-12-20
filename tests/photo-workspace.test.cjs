const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'../src/index.template.html'),'utf8');
test('photo picker stays primary; mobile recovery is a disclosure and uses an unfiltered independent input',()=>{
  assert.match(html,/<details id="pickerOptions"[^>]*>(?:(?!<\/details>)[\s\S])*id="fileFallbackButton"/);
  assert.match(html,/<input id="fileFallbackInput" type="file" multiple hidden>/);
  assert.match(html,/<button id="addButton" class="button primary"/);
  assert.match(html,/<div class="picker-actions">\s*<button id="addButton"[\s\S]*?<\/button>\s*<details id="pickerOptions"[^>]*>\s*<summary[^>]*data-i18n-aria-label="otherImport"/,'more actions sits beside Add and retains a localized accessible name');
});
test('group details and optional similarity search do not stand between the filter and the pictures by default',()=>{
  const group=html.match(/<details id="groupBreakdown"[^>]*>([\s\S]*?)<\/details>/);
  assert(group,'Group details are closed initially');
  assert(group[1].includes('id="groupList"'));assert(group[1].includes('id="regroupButton"'));
  assert.match(html,/<details id="similarityTools"[^>]*>\s*<summary[^>]*id="similarityTitle"/);
  assert.match(html,/<span id="analysisResult"|<p id="analysisResult"/);
});
