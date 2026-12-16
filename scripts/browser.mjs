import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {chromium} from 'playwright';

const port=Number(process.env.PEELWARD_TEST_PORT??4462);
const base=process.env.PEELWARD_URL??`http://127.0.0.1:${port}/`;
const host=process.env.PEELWARD_URL?null:spawn(process.execPath,['scripts/serve.mjs','dist'],{stdio:'ignore',env:{...process.env,PORT:String(port)}});
let browser;
const errors=[];
async function open(options){
  const page=await(await browser.newContext(options)).newPage();
  page.on('pageerror',e=>errors.push(e.message));
  assert((await page.goto(base))?.ok());
  if(options.permissions?.includes('clipboard-read')){
    await page.getByRole('button',{name:'Copy install command',exact:true}).click();
    await page.waitForFunction(()=>document.querySelector('#lift-install-status')?.textContent==='Install command copied.');
    assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),'npm install @brajesh31-dev/lift-register@1.0.0');
  }
  await page.getByRole('link',{name:/Try the lift register/i}).click();
  await page.evaluate(()=>customElements.whenDefined('pw-lift-register'));
  const control=page.locator('pw-lift-register');
  await control.evaluate(e=>{
    window.commits=[];
    document.addEventListener('liftregisterchange',ev=>window.commits.push({...ev.detail,frozen:Object.isFrozen(ev.detail)}));
  });
  return {
    page,control,button:name=>control.getByRole('button',{name,exact:true}),
    stage:control.locator('.stage'),seal:control.locator('.seal'),dock:control.locator('.dock'),
    value:()=>control.evaluate(e=>e.value),
    events:()=>page.evaluate(()=>window.commits),
  };
}
const phase=ui=>ui.stage.getAttribute('data-phase');
async function tap(ui,locator){
  await locator.scrollIntoViewIfNeeded();
  const box=await locator.boundingBox();assert(box);
  await ui.page.touchscreen.tap(box.x+box.width/2,box.y+box.height/2);
}
try {
  for(let i=0;;i++){try{if((await fetch(base)).ok)break;}catch(e){if(i===49)throw e;}if(i===49)throw Error('No preview server');await new Promise(r=>setTimeout(r,70));}
  browser=await chromium.launch({executablePath:process.env.PEELWARD_CHROMIUM||undefined,args:['--no-sandbox']});
  const d=await open({viewport:{width:1360,height:1000},permissions:['clipboard-read','clipboard-write']});
  assert.deepEqual(await d.value(),{sealId:'P-042',state:'available'});
  await d.button('Lift seal').press('Space');
  assert.equal(await phase(d),'lifted');
  assert.equal((await d.value()).state,'available');
  assert.deepEqual(await d.events(),[]);
  await d.button('Place seal').press('Enter');
  assert.equal(await phase(d),'placed');
  assert.deepEqual((await d.events()).map(({action,source,state,frozen})=>({action,source,state,frozen})),
    [{action:'place',source:'button',state:'placed',frozen:true}]);
  await d.button('Undo placement').press('Enter');
  assert.equal((await d.value()).state,'available');
  assert.equal((await d.events()).at(-1).action,'undo');

  await d.seal.scrollIntoViewIfNeeded();
  const seal=await d.seal.boundingBox(),dock=await d.dock.boundingBox();
  assert(seal&&dock);
  const start={x:seal.x+seal.width*.78,y:seal.y+seal.height*.2};
  const ending={x:dock.x+dock.width*.5,y:dock.y+dock.height*.5};
  await d.page.mouse.move(start.x,start.y);
  await d.page.mouse.down();
  await d.page.mouse.move(start.x-12,start.y+12,{steps:3});
  assert.equal(await phase(d),'peeling');
  assert.equal((await d.value()).state,'available');
  await d.page.keyboard.press('Escape');
  await d.page.mouse.up();
  assert.equal((await d.value()).state,'available');
  assert.equal((await d.events()).length,2);
  await d.page.mouse.move(start.x,start.y);
  await d.page.mouse.down();
  await d.page.mouse.move(start.x-51,start.y+42,{steps:7});
  assert.equal(await phase(d),'lifted');
  await d.page.mouse.move(ending.x,ending.y,{steps:12});
  assert.equal((await d.value()).state,'available');
  await d.page.mouse.up();
  assert.equal((await d.value()).state,'placed');
  assert.deepEqual((await d.events()).at(-1),
    {sealId:'P-042',action:'place',source:'pointer',state:'placed',frozen:true});
  await d.button('Reset').press('Enter');
  assert.equal((await d.events()).at(-1).action,'reset');
  assert.equal((await d.value()).state,'available');
  await d.control.evaluate(e=>{const copy=e.value;copy.sealId='Unlinked';});
  assert.equal((await d.value()).sealId,'P-042');

  const mobile=await open({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  await tap(mobile,mobile.button('Lift seal'));
  assert.equal((await mobile.value()).state,'available');
  await tap(mobile,mobile.button('Place seal'));
  assert.equal((await mobile.value()).state,'placed');
  assert.equal((await mobile.events()).length,1);
  await tap(mobile,mobile.button('Reset'));
  const touchSession=await mobile.page.context().newCDPSession(mobile.page);
  await mobile.seal.scrollIntoViewIfNeeded();
  const tr=await mobile.seal.boundingBox(),dr=await mobile.dock.boundingBox();
  assert(tr&&dr);
  const origin={x:tr.x+tr.width*.82,y:tr.y+tr.height*.19};
  const goal={x:dr.x+dr.width*.5,y:dr.y+dr.height*.5};
  const touch=async(type,point)=>{
    await touchSession.send('Input.dispatchTouchEvent',{type,touchPoints:point?[{...point,id:1}]:[]});
  };
  await touch('touchStart',origin);
  await touch('touchMove',{x:origin.x-58,y:origin.y+40});
  await mobile.page.waitForFunction(()=>document.querySelector('pw-lift-register')?.shadowRoot.querySelector('.stage')?.dataset.phase==='lifted');
  await touch('touchMove',{x:goal.x,y:goal.y});
  await mobile.page.waitForFunction(()=>document.querySelector('pw-lift-register')?.shadowRoot.querySelector('.dock')?.hasAttribute('data-hover'));
  await touch('touchEnd');
  assert.equal((await mobile.value()).state,'placed');
  assert.equal((await mobile.events()).at(-1).source,'pointer');
  assert.equal(await mobile.seal.evaluate(e=>e.getAnimations().length),0);
  assert.equal(await mobile.page.evaluate(()=>document.documentElement.scrollWidth),390);
  assert.deepEqual(errors,[]);
  console.log('Lift Register: keyboard lift/place/undo, pointer cancellation and commit, and 390px touch buttons and captured peel with reduced motion verified.');
}finally{
  await browser?.close();
  host?.kill();
}
