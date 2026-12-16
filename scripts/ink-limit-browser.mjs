import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {chromium} from 'playwright';

const port=Number(process.env.PEELWARD_INK_PORT??4465);
const base=process.env.PEELWARD_URL??`http://127.0.0.1:${port}/`;
const host=process.env.PEELWARD_URL?null:spawn(process.execPath,['scripts/serve.mjs','dist'],{stdio:'ignore',env:{...process.env,PORT:String(port)}});
let browser;
const errors=[];
async function open(options){
  const page=await(await browser.newContext(options)).newPage();
  page.on('pageerror',e=>errors.push(e.message));
  assert((await page.goto(base))?.ok());
  if(options.permissions?.includes('clipboard-read')){
    await page.getByRole('button',{name:'Copy ink limit card install command',exact:true}).click();
    await page.waitForFunction(()=>document.querySelector('#ink-install-status')?.textContent==='Install command copied.');
    assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),'npm install @brajesh31-dev/ink-limit-card@1.0.0');
  }
  await page.getByRole('link',{name:/Try the ink limit card/i}).click();
  await page.evaluate(()=>customElements.whenDefined('pw-ink-limit-card'));
  const card=page.locator('pw-ink-limit-card');
  await card.evaluate(e=>{window.inkChanges=[];document.addEventListener('inklimitcardchange',ev=>window.inkChanges.push({...ev.detail,frozen:Object.isFrozen(ev.detail)}));});
  return {page,card,field:name=>card.getByRole('spinbutton',{name,exact:true}),
    status:card.getByLabel('Ink limit status',{exact:true}),button:name=>card.getByRole('button',{name,exact:true}),
    state:()=>card.evaluate(e=>e.value),preview:()=>card.evaluate(e=>e.preview),events:()=>page.evaluate(()=>window.inkChanges)};
}
try{
  for(let i=0;;i++){try{if((await fetch(base)).ok)break;}catch(e){if(i===49)throw e;}if(i===49)throw Error('No preview server');await new Promise(r=>setTimeout(r,70));}
  browser=await chromium.launch({executablePath:process.env.PEELWARD_CHROMIUM||undefined,args:['--no-sandbox']});
  const d=await open({viewport:{width:1360,height:1000},permissions:['clipboard-read','clipboard-write']});
  const starting={cyan:80,magenta:68,yellow:55,key:44};
  assert.deepEqual(await d.state(),starting);
  assert.deepEqual(await d.card.evaluate(e=>e.summary),{total:247,cap:280,delta:-33,status:'below'});
  await d.field('Cyan').fill('101');
  assert.deepEqual(await d.preview(),starting);
  assert.match(await d.status.innerText(),/Enter whole percentages from 0 to 100/);
  await d.button('Apply coverage').evaluate(el=>el.click());
  assert.equal((await d.events()).length,0);
  await d.field('Cyan').fill('100');
  await d.field('Magenta').fill('95');
  const draft={cyan:100,magenta:95,yellow:55,key:44};
  assert.deepEqual(await d.preview(),draft);
  assert.deepEqual(await d.state(),starting);
  assert.equal((await d.events()).length,0);
  assert.match(await d.status.innerText(),/294/);
  await d.button('Cancel preview').press('Enter');
  assert.deepEqual(await d.preview(),starting);
  assert.equal((await d.events()).length,0);
  await d.field('Cyan').fill('100');
  await d.field('Magenta').fill('95');
  await d.button('Apply coverage').press('Enter');
  assert.deepEqual(await d.state(),draft);
  assert.deepEqual(await d.events(),[{...draft,total:294,cap:280,delta:14,status:'above',frozen:true}]);
  await d.button('Apply coverage').evaluate(el=>el.click());
  assert.equal((await d.events()).length,1);
  await d.card.evaluate(e=>{e.channels={cyan:60,magenta:40,yellow:25,key:10};e.cap=135;});
  assert.deepEqual(await d.card.evaluate(e=>e.summary),{total:135,cap:135,delta:0,status:'at'});
  assert.equal((await d.events()).length,1);

  const m=await open({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  await m.field('Key (black)').fill('100');
  assert.deepEqual(await m.state(),starting);
  const apply=m.button('Apply coverage');await apply.scrollIntoViewIfNeeded();
  const hit=await apply.boundingBox();assert(hit);
  await m.page.touchscreen.tap(hit.x+hit.width/2,hit.y+hit.height/2);
  assert.equal((await m.state()).key,100);
  assert.equal((await m.events())[0].total,303);
  assert.equal((await m.events()).length,1);
  assert.equal(await m.page.evaluate(()=>document.documentElement.scrollWidth),390);
  assert.deepEqual(errors,[]);
  console.log('Ink Limit Card: exact sum, host cap, cancel, explicit informational over-cap apply, and narrow touch verified.');
}finally{await browser?.close();host?.kill();}
