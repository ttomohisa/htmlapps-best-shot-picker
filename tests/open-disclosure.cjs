'use strict';
async function openDisclosure(page,selector){
  const summary=page.locator(selector+':not([open]) > summary');
  if(await summary.count())await summary.click();
}
module.exports={openDisclosure};
