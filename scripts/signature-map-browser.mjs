import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {chromium} from 'playwright';

const port=Number(process.env.PEELWARD_SIGNATURE_PORT??4468);
const base=process.env.PEELWARD_URL??`http://127.0.0.1:${port}/`;
const host=process.env.PEELWARD_URL?null:spawn(process.execPath,['scripts/serve.mjs','dist'],{stdio:'ignore',env:{...process.env,PORT:String(port)}});
let browser;
const errors=[];
async function open(options){
  const page=await(await browser.newContext(options)).newPage();
  page.on('pageerror',e=>errors.push(e.message));
  assert((await page.goto(base))?.ok());
  if(options.permissions?.includes('clipboard-read')){
    await page.getByRole('button',{name:'Copy signature map install command',exact:true}).click();
    await page.waitForFunction(()=>document.querySelector('#signature-install-status')?.textContent==='Install command copied.');
    assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),'npm install @brajesh31-dev/signature-map@1.0.0');
  }
  await page.getByRole('link',{name:'Try the signature map',exact:true}).click();
  await page.evaluate(()=>customElements.whenDefined('pw-signature-map'));
  const card=page.locator('pw-signature-map');
  await page.evaluate(()=>{window.signatureChanges=[];document.addEventListener('signaturemapchange',e=>window.signatureChanges.push({...e.detail,frozen:Object.isFrozen(e.detail)}));});
  return {page,card,choice:name=>card.getByRole('combobox',{name,exact:true}),
    button:name=>card.getByRole('button',{name,exact:true}),panels:()=>card.evaluate(e=>e.panels),
    value:()=>card.evaluate(e=>e.value),events:()=>page.evaluate(()=>window.signatureChanges)};
}
try{
  for(let i=0;;i++){try{if((await fetch(base)).ok)break;}catch(e){if(i===49)throw e;}if(i===49)throw Error('No preview server');await new Promise(r=>setTimeout(r,70));}
  browser=await chromium.launch({executablePath:process.env.PEELWARD_CHROMIUM||undefined,args:['--no-sandbox']});
  const d=await open({viewport:{width:1360,height:1000},permissions:['clipboard-read','clipboard-write']});
  assert.deepEqual(await d.panels(),[null,1]);
  await d.choice('Side').selectOption('back');
  assert.deepEqual(await d.panels(),[2,null]);
  await d.choice('Sheet').selectOption('2');
  assert.deepEqual(await d.panels(),[4,9]);
  assert.deepEqual(await d.events(),[]);
  await d.choice('Binding direction').focus();
  await d.page.keyboard.press('End');
  assert.deepEqual(await d.panels(),[9,4]);
  assert.deepEqual(await d.value(),{pageCount:10,direction:'left'});
  await d.button('Apply map').focus();
  await d.page.keyboard.press('Enter');
  assert.deepEqual(await d.events(),[{pageCount:10,direction:'right',frozen:true}]);
  const pages=d.card.getByRole('spinbutton',{name:'Page count',exact:true});
  await pages.fill('8');
  await d.button('Cancel preview').click();
  assert.deepEqual(await d.value(),{pageCount:10,direction:'right'});
  assert.equal(await pages.inputValue(),'10');
  assert.equal((await d.events()).length,1);
  const m=await open({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  assert(await m.page.evaluate(()=>matchMedia('(prefers-reduced-motion: reduce)').matches));
  await m.choice('Binding direction').selectOption('right');
  await m.button('Apply map').tap();
  assert.deepEqual(await m.panels(),[1,null]);
  assert(await m.page.evaluate(()=>document.documentElement.scrollWidth===innerWidth));
  assert.deepEqual(errors,[]);
  console.log('Signature Map: left/right ordering, padded blanks, view-only sheet and side, keyboard commit, cancel and narrow touch verified.');
} finally {
  await browser?.close();
  host?.kill();
}
