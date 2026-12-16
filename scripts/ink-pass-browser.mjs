import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {chromium} from 'playwright';

const port=Number(process.env.PEELWARD_INK_PASS_PORT??4469);
const base=process.env.PEELWARD_URL??`http://127.0.0.1:${port}/`;
const host=process.env.PEELWARD_URL?null:spawn(process.execPath,['scripts/serve.mjs','dist'],{stdio:'ignore',env:{...process.env,PORT:String(port)}});
let browser;
const errors=[];
async function open(options){
  const page=await(await browser.newContext(options)).newPage();
  page.on('pageerror',e=>errors.push(e.message));
  assert((await page.goto(base))?.ok());
  if(options.permissions?.includes('clipboard-read')){
    await page.getByRole('button',{name:'Copy ink pass order install command',exact:true}).click();
    await page.waitForFunction(()=>document.querySelector('#passes-install-status')?.textContent==='Install command copied.');
    assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),'npm install @brajesh31-dev/ink-pass-order@1.0.0');
  }
  await page.getByRole('link',{name:'Try ink pass order',exact:true}).click();
  await page.evaluate(()=>customElements.whenDefined('pw-ink-pass-order'));
  const card=page.locator('pw-ink-pass-order');
  await page.evaluate(()=>{window.inkPassChanges=[];document.addEventListener('inkpassorderchange',e=>window.inkPassChanges.push({order:e.detail.order,frozen:Object.isFrozen(e.detail)&&Object.isFrozen(e.detail.order)}));});
  return {page,card,button:name=>card.getByRole('button',{name,exact:true}),
    ids:()=>card.evaluate(e=>({draft:e.preview,value:e.value})),events:()=>page.evaluate(()=>window.inkPassChanges)};
}
try{
  for(let i=0;;i++){try{if((await fetch(base)).ok)break;}catch(e){if(i===49)throw e;}if(i===49)throw Error('No preview server');await new Promise(r=>setTimeout(r,70));}
  browser=await chromium.launch({executablePath:process.env.PEELWARD_CHROMIUM||undefined,args:['--no-sandbox']});
  const start=['base','detail','accent','key'];
  const moved=['base','accent','detail','key'];
  const d=await open({viewport:{width:1360,height:1000},permissions:['clipboard-read','clipboard-write']});
  assert.deepEqual(await d.ids(),{draft:start,value:start});
  const move=d.button('Move Accent plate up');
  await move.focus();
  await d.page.keyboard.press('Enter');
  assert.deepEqual(await d.ids(),{draft:moved,value:start});
  assert(await move.evaluate(el=>el===el.getRootNode().activeElement));
  assert.deepEqual(await d.events(),[]);
  await d.button('Cancel preview').click();
  assert.deepEqual(await d.ids(),{draft:start,value:start});
  await move.click();
  await d.button('Apply order').click();
  assert.deepEqual(await d.ids(),{draft:moved,value:moved});
  assert.deepEqual(await d.events(),[{order:moved,frozen:true}]);
  const m=await open({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  assert(await m.page.evaluate(()=>matchMedia('(prefers-reduced-motion: reduce)').matches));
  await m.button('Move Base tint down').tap();
  await m.button('Apply order').tap();
  assert.deepEqual((await m.ids()).value,['detail','base','accent','key']);
  assert(await m.page.evaluate(()=>document.documentElement.scrollWidth===innerWidth));
  assert.deepEqual(errors,[]);
  console.log('Ink Pass Order: move by keyboard, preserve focus, separate draft and commit, cancel, and 390px reduced-motion touch verified.');
} finally {
  await browser?.close();
  host?.kill();
}
