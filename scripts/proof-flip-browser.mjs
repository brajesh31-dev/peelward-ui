import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {chromium} from 'playwright';

const port=Number(process.env.PEELWARD_FLIP_PORT??4470);
const base=process.env.PEELWARD_URL??`http://127.0.0.1:${port}/`;
const host=process.env.PEELWARD_URL?null:spawn(process.execPath,['scripts/serve.mjs','dist'],{stdio:'ignore',env:{...process.env,PORT:String(port)}});
let browser;
const errors=[];
async function open(options){
  const page=await(await browser.newContext(options)).newPage();
  page.on('pageerror',e=>errors.push(e.message));
  assert((await page.goto(base))?.ok());
  if(options.permissions?.includes('clipboard-read')){
    await page.getByRole('button',{name:'Copy proof flip install command',exact:true}).click();
    await page.waitForFunction(()=>document.querySelector('#flip-install-status')?.textContent==='Install command copied.');
    assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),'npm install @brajesh31-dev/proof-flip@1.0.0');
  }
  await page.getByRole('link',{name:'Try proof flip',exact:true}).click();
  await page.evaluate(()=>customElements.whenDefined('pw-proof-flip'));
  const card=page.locator('pw-proof-flip');
  await page.evaluate(()=>{window.proofFlipChanges=[];document.addEventListener('proofflipchange',e=>window.proofFlipChanges.push({action:e.detail.action,frozen:Object.isFrozen(e.detail)&&Object.isFrozen(e.detail.landmark)}));});
  return {page,card,flip:card.getByRole('button',{name:'Flip proof',exact:true}),
    axis:card.getByRole('combobox',{name:'Turn axis',exact:true}),state:()=>card.evaluate(e=>e.value),
    events:()=>page.evaluate(()=>window.proofFlipChanges)};
}
const xy=({landmark})=>[landmark.x,landmark.y];
try{
  for(let i=0;;i++){try{if((await fetch(base)).ok)break;}catch(e){if(i===49)throw e;}if(i===49)throw Error('No preview server');await new Promise(r=>setTimeout(r,70));}
  browser=await chromium.launch({executablePath:process.env.PEELWARD_CHROMIUM||undefined,args:['--no-sandbox']});
  const d=await open({viewport:{width:1360,height:1000},permissions:['clipboard-read','clipboard-write']});
  assert.deepEqual(xy(await d.state()),[24,72]);
  await d.flip.focus();
  await d.page.keyboard.press('Space');
  assert.equal((await d.state()).side,'back');
  assert.deepEqual(xy(await d.state()),[76,72]);
  assert(await d.flip.evaluate(el=>el===el.getRootNode().activeElement));
  await d.axis.selectOption('short');
  assert.deepEqual(xy(await d.state()),[24,28]);
  await d.card.getByRole('combobox',{name:'Landmark',exact:true}).selectOption('plate');
  assert.deepEqual(xy(await d.state()),[76,77]);
  assert.deepEqual(await d.events(),['flip','axis','landmark'].map(action=>({action,frozen:true})));
  const m=await open({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  assert(await m.page.evaluate(()=>matchMedia('(prefers-reduced-motion: reduce)').matches));
  await m.flip.tap();
  assert.deepEqual(xy(await m.state()),[76,72]);
  assert(await m.page.evaluate(()=>document.documentElement.scrollWidth===innerWidth));
  assert.deepEqual(errors,[]);
  console.log('Proof Flip: named flip through keyboard and 390px touch, both reflections, stable focus, and frozen landmarks verified.');
} finally {
  await browser?.close();
  host?.kill();
}
