import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {chromium} from 'playwright';

const port=Number(process.env.PEELWARD_PROOF_PORT??4466);
const base=process.env.PEELWARD_URL??`http://127.0.0.1:${port}/`;
const host=process.env.PEELWARD_URL?null:spawn(process.execPath,['scripts/serve.mjs','dist'],{stdio:'ignore',env:{...process.env,PORT:String(port)}});
let browser;
const errors=[];
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function open(options){
  const page=await(await browser.newContext(options)).newPage();
  page.on('pageerror',e=>errors.push(e.message));
  assert((await page.goto(base))?.ok());
  if(options.permissions?.includes('clipboard-read')){
    await page.getByRole('button',{name:'Copy proof signoff install command',exact:true}).click();
    await page.waitForFunction(()=>document.querySelector('#proof-install-status')?.textContent==='Install command copied.');
    assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),'npm install @brajesh31-dev/proof-signoff@1.0.0');
  }
  await page.getByRole('link',{name:'Try proof signoff',exact:true}).click();
  await page.evaluate(()=>customElements.whenDefined('pw-proof-signoff'));
  const card=page.locator('pw-proof-signoff');
  await page.evaluate(()=>{window.proofChanges=[];document.addEventListener('proofsignoffchange',e=>window.proofChanges.push({action:e.detail.action,value:e.detail.value,frozen:Object.isFrozen(e.detail)}));});
  return {page,card,box:name=>card.getByRole('checkbox',{name:new RegExp(name,'i')}),
    button:name=>card.getByRole('button',{name,exact:true}),preview:()=>card.evaluate(e=>e.preview),
    value:()=>card.evaluate(e=>e.value),events:()=>page.evaluate(()=>window.proofChanges)};
}
try{
  for(let i=0;;i++){
    try{if((await fetch(base)).ok)break;}catch(error){if(i===49)throw error;}
    if(i===49)throw Error('No preview server');
    await wait(70);
  }
  browser=await chromium.launch({executablePath:process.env.PEELWARD_CHROMIUM||undefined,args:['--no-sandbox']});
  const d=await open({viewport:{width:1360,height:1000},permissions:['clipboard-read','clipboard-write']});
  const sign='Sign off proof', cancel='Cancel preview', reset='Reset inspection';
  assert.equal(await d.value(),null);
  assert.equal((await d.preview()).missingRequired.length,2);
  assert.equal(await d.events().then(events=>events.length),0);
  for(const name of ['Registration aligned','Trim guides reviewed']){
    await d.box(name).focus();
    await d.page.keyboard.press('Space');
    assert(await d.box(name).isChecked());
  }
  assert.equal((await d.preview()).missingRequired.length,0);
  assert.equal(await d.value(),null);
  await d.button(sign).focus();
  await d.page.keyboard.press('Enter');
  assert.equal((await d.value()).checked.length,2);
  assert.deepEqual((await d.events()).map(x=>[x.action,x.frozen]),[['signoff',true]]);
  await d.box('Ink coverage noted').check();
  assert.equal((await d.preview()).checked.length,3);
  assert.equal((await d.value()).checked.length,2);
  await d.button(cancel).click();
  assert.equal(await d.box('Ink coverage noted').isChecked(),false);
  assert.equal((await d.events()).length,1);
  await d.button(reset).click();
  assert.equal(await d.value(),null);
  assert.deepEqual((await d.events()).map(x=>x.action),['signoff','reset']);
  const m=await open({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  assert(await m.page.evaluate(()=>matchMedia('(prefers-reduced-motion: reduce)').matches));
  for(const name of ['Registration aligned','Trim guides reviewed'])await m.box(name).tap();
  await m.button(sign).tap();
  assert.equal((await m.value()).checked.length,2);
  assert(await m.page.evaluate(()=>document.documentElement.scrollWidth===innerWidth));
  assert.deepEqual(errors,[]);
  console.log('Proof Signoff: keyboard review, explicit commit, optional check, cancel, reset and 390px reduced-motion touch verified.');
} finally {
  await browser?.close();
  host?.kill();
}
