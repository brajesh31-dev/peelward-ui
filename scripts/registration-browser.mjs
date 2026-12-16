import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {chromium} from 'playwright';

const port=Number(process.env.PEELWARD_REGISTRATION_PORT??4463);
const base=process.env.PEELWARD_URL??`http://127.0.0.1:${port}/`;
const host=process.env.PEELWARD_URL?null:spawn(process.execPath,['scripts/serve.mjs','dist'],{stdio:'ignore',env:{...process.env,PORT:String(port)}});
let browser;
const errors=[];
async function open(options){
  const page=await(await browser.newContext(options)).newPage();
  page.on('pageerror',e=>errors.push(e.message));
  assert((await page.goto(base))?.ok());
  if(options.permissions?.includes('clipboard-read')){
    await page.getByRole('button',{name:'Copy registration install command',exact:true}).click();
    await page.waitForFunction(()=>document.querySelector('#registration-install-status')?.textContent==='Install command copied.');
    assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),'npm install @brajesh31-dev/registration-dial@1.0.0');
  }
  await page.getByRole('link',{name:/Try the registration dial/i}).click();
  await page.evaluate(()=>customElements.whenDefined('pw-registration-dial'));
  const dial=page.locator('pw-registration-dial');
  await dial.evaluate(e=>{window.alignmentChanges=[];document.addEventListener('registrationdialchange',ev=>window.alignmentChanges.push({...ev.detail,frozen:Object.isFrozen(ev.detail)}));});
  return {page,dial,x:dial.getByRole('spinbutton',{name:'Horizontal offset',exact:true}),y:dial.getByRole('spinbutton',{name:'Vertical offset',exact:true}),
    button:name=>dial.getByRole('button',{name,exact:true}),state:()=>dial.evaluate(e=>e.value),preview:()=>dial.evaluate(e=>e.preview),events:()=>page.evaluate(()=>window.alignmentChanges),
  };
}
try{
  for(let i=0;;i++){try{if((await fetch(base)).ok)break;}catch(e){if(i===49)throw e;}if(i===49)throw Error('No preview server');await new Promise(r=>setTimeout(r,70));}
  browser=await chromium.launch({executablePath:process.env.PEELWARD_CHROMIUM||undefined,args:['--no-sandbox']});
  const d=await open({viewport:{width:1360,height:1000},permissions:['clipboard-read','clipboard-write']});
  const initial={x:-6,y:4};
  assert.deepEqual(await d.state(),initial);
  assert.deepEqual(await d.dial.evaluate(e=>e.range),{min:-12,max:12,step:1});
  await d.x.fill('-2');await d.y.fill('6');
  assert.deepEqual(await d.preview(),{x:-2,y:6});
  assert.deepEqual(await d.state(),initial);
  assert.deepEqual(await d.events(),[]);
  await d.button('Cancel preview').press('Enter');
  assert.deepEqual(await d.preview(),initial);
  assert.deepEqual(await d.events(),[]);
  await d.x.fill('-3');
  const preDrag=await d.preview();
  const target=d.dial.locator('.drag-area');
  await target.scrollIntoViewIfNeeded();
  const plate=await target.boundingBox();assert(plate);
  const cx=plate.x+plate.width/2,cy=plate.y+plate.height/2;
  await d.page.mouse.move(cx,cy);await d.page.mouse.down();
  await d.page.mouse.move(cx+20,cy-15,{steps:4});
  assert.notDeepEqual(await d.preview(),preDrag);
  assert.deepEqual(await d.state(),initial);
  await d.page.keyboard.press('Escape');await d.page.mouse.up();
  assert.deepEqual(await d.preview(),preDrag);
  assert.deepEqual(await d.events(),[]);
  await d.x.fill('12');await d.y.fill('-12');
  await d.button('Apply alignment').press('Enter');
  assert.deepEqual(await d.state(),{x:12,y:-12});
  assert.deepEqual(await d.events(),[{x:12,y:-12,action:'apply',frozen:true}]);
  await d.button('Reset to zero').press('Enter');
  assert.deepEqual(await d.state(),{x:0,y:0});
  assert.deepEqual((await d.events()).at(-1),{x:0,y:0,action:'reset',frozen:true});
  await d.button('Reset to zero').evaluate(el=>el.click());
  assert.equal((await d.events()).length,2);
  await d.dial.evaluate(e=>{e.offset={x:-3,y:7};});
  assert.deepEqual(await d.state(),{x:-3,y:7});
  assert.equal((await d.events()).length,2);

  const m=await open({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  await m.x.fill('0');await m.y.fill('0');
  assert.deepEqual(await m.state(),initial);
  const button=m.button('Apply alignment');await button.scrollIntoViewIfNeeded();
  const r=await button.boundingBox();assert(r);
  await m.page.touchscreen.tap(r.x+r.width/2,r.y+r.height/2);
  assert.deepEqual(await m.state(),{x:0,y:0});
  assert.equal((await m.events()).length,1);
  assert.equal(await m.page.evaluate(()=>document.documentElement.scrollWidth),390);
  assert.deepEqual(errors,[]);
  console.log('Registration Dial: bounded two-axis preview, cancel, keyboard commit, reset, and 390px touch verified.');
}finally{await browser?.close();host?.kill();}
