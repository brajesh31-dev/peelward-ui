import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {chromium} from 'playwright';

const port=Number(process.env.PEELWARD_STOCK_PORT??4467);
const base=process.env.PEELWARD_URL??`http://127.0.0.1:${port}/`;
const host=process.env.PEELWARD_URL?null:spawn(process.execPath,['scripts/serve.mjs','dist'],{stdio:'ignore',env:{...process.env,PORT:String(port)}});
let browser;
const errors=[];
async function open(options){
  const page=await(await browser.newContext(options)).newPage();
  page.on('pageerror',e=>errors.push(e.message));
  assert((await page.goto(base))?.ok());
  if(options.permissions?.includes('clipboard-read')){
    await page.getByRole('button',{name:'Copy paper stock folio install command',exact:true}).click();
    await page.waitForFunction(()=>document.querySelector('#stock-install-status')?.textContent==='Install command copied.');
    assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),'npm install @brajesh31-dev/paper-stock-folio@1.0.0');
  }
  await page.getByRole('link',{name:'Try the paper stock folio',exact:true}).click();
  await page.evaluate(()=>customElements.whenDefined('pw-paper-stock-folio'));
  const card=page.locator('pw-paper-stock-folio');
  await page.evaluate(()=>{window.stockChanges=[];document.addEventListener('paperstockfoliochange',e=>window.stockChanges.push({id:e.detail.id,frozen:Object.isFrozen(e.detail)&&Object.isFrozen(e.detail.stock)}));});
  return {page,card,radio:name=>card.getByRole('radio',{name:new RegExp(name,'i')}),
    button:name=>card.getByRole('button',{name,exact:true}),events:()=>page.evaluate(()=>window.stockChanges),
    state:()=>card.evaluate(e=>[e.selectedId,e.previewId])};
}
try{
  for(let i=0;;i++){try{if((await fetch(base)).ok)break;}catch(e){if(i===49)throw e;}if(i===49)throw Error('No preview server');await new Promise(r=>setTimeout(r,70));}
  browser=await chromium.launch({executablePath:process.env.PEELWARD_CHROMIUM||undefined,args:['--no-sandbox']});
  const d=await open({viewport:{width:1360,height:1000},permissions:['clipboard-read','clipboard-write']});
  assert.deepEqual(await d.state(),['cotton','cotton']);
  await d.radio('Cotton Rag').focus();
  await d.page.keyboard.press('ArrowRight');
  assert(await d.radio('Cloud Vellum').isChecked());
  assert.deepEqual(await d.state(),['cotton','vellum']);
  assert.deepEqual(await d.events(),[]);
  await d.button('Cancel preview').click();
  assert.deepEqual(await d.state(),['cotton','cotton']);
  await d.radio('Cloud Vellum').check();
  await d.button('Apply stock').focus();
  await d.page.keyboard.press('Enter');
  assert.deepEqual(await d.state(),['vellum','vellum']);
  assert.deepEqual(await d.events(),[{id:'vellum',frozen:true}]);
  await d.card.evaluate(e=>{e.selectedId='bamboo';});
  assert.deepEqual(await d.state(),['bamboo','bamboo']);
  assert.equal((await d.events()).length,1);
  const t=await open({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  assert(await t.page.evaluate(()=>matchMedia('(prefers-reduced-motion: reduce)').matches));
  await t.radio('Bamboo Board').tap();
  assert.deepEqual(await t.state(),['cotton','bamboo']);
  await t.button('Apply stock').tap();
  assert.deepEqual(await t.state(),['bamboo','bamboo']);
  assert(await t.page.evaluate(()=>document.documentElement.scrollWidth===innerWidth));
  assert.deepEqual(errors,[]);
  console.log('Paper Stock Folio: native arrow navigation, cancel, frozen apply event, host updates, and 390px reduced-motion touch verified.');
} finally {
  await browser?.close();
  host?.kill();
}
