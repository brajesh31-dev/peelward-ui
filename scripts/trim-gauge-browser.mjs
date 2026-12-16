import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {chromium} from 'playwright';

const port=Number(process.env.PEELWARD_TRIM_PORT??4464);
const base=process.env.PEELWARD_URL??`http://127.0.0.1:${port}/`;
const host=process.env.PEELWARD_URL?null:spawn(process.execPath,['scripts/serve.mjs','dist'],{stdio:'ignore',env:{...process.env,PORT:String(port)}});
let browser;
const errors=[];
async function open(options){
  const page=await(await browser.newContext(options)).newPage();
  page.on('pageerror',e=>errors.push(e.message));
  assert((await page.goto(base))?.ok());
  if(options.permissions?.includes('clipboard-read')){
    await page.getByRole('button',{name:'Copy trim gauge install command',exact:true}).click();
    await page.waitForFunction(()=>document.querySelector('#trim-install-status')?.textContent==='Install command copied.');
    assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),'npm install @brajesh31-dev/trim-gauge@1.0.0');
  }
  await page.getByRole('link',{name:/Try the trim gauge/i}).click();
  await page.evaluate(()=>customElements.whenDefined('pw-trim-gauge'));
  const gauge=page.locator('pw-trim-gauge');
  await gauge.evaluate(e=>{window.trimChanges=[];document.addEventListener('trimgaugechange',ev=>window.trimChanges.push({...ev.detail,frozen:Object.isFrozen(ev.detail)}));});
  return {page,gauge,slider:gauge.getByRole('slider',{name:'Safe margin',exact:true}),
    review:gauge.getByRole('region',{name:'Artwork marker review',exact:true}),
    status:gauge.getByLabel('Trim gauge status',{exact:true}),button:name=>gauge.getByRole('button',{name,exact:true}),
    state:()=>gauge.evaluate(e=>e.value),preview:()=>gauge.evaluate(e=>e.previewMargin),events:()=>page.evaluate(()=>window.trimChanges),
  };
}
try{
  for(let i=0;;i++){try{if((await fetch(base)).ok)break;}catch(e){if(i===49)throw e;}if(i===49)throw Error('No preview server');await new Promise(r=>setTimeout(r,70));}
  browser=await chromium.launch({executablePath:process.env.PEELWARD_CHROMIUM||undefined,args:['--no-sandbox']});
  const d=await open({viewport:{width:1360,height:1000},permissions:['clipboard-read','clipboard-write']});
  assert.deepEqual(await d.state(),{margin:10});
  assert.deepEqual(await d.gauge.evaluate(e=>e.range),{min:0,max:24,step:1});
  const initialReview=await d.review.innerText();
  assert.match(initialReview,/Folio number/);assert.match(initialReview,/Title block/);
  const risk=()=>d.review.locator('[data-marker-id][data-risk]').evaluateAll(nodes=>nodes.map(e=>e.dataset.markerId));
  assert.deepEqual(await risk(),['folio-number','edge-maker-mark']);
  await d.slider.press('Home');
  assert.equal(await d.preview(),0);assert.deepEqual(await risk(),[]);
  assert.deepEqual(await d.state(),{margin:10});assert.deepEqual(await d.events(),[]);
  await d.button('Cancel preview').press('Enter');
  assert.equal(await d.preview(),10);assert.deepEqual(await d.events(),[]);
  await d.slider.press('End');
  assert.equal(await d.preview(),24);
  assert.match(await d.review.innerText(),/Header rule/);
  assert.deepEqual(await risk(),['folio-number','header-rule','edge-maker-mark']);
  assert.match(await d.review.locator('[data-marker-id="title-block"]').innerText(),/Safe/);
  assert.match(await d.status.innerText(),/3 of 5 markers at risk/);
  assert.deepEqual(await d.state(),{margin:10});
  await d.button('Apply margin').press('Enter');
  assert.deepEqual(await d.state(),{margin:24});
  assert.deepEqual(await d.events(),[{margin:24,frozen:true}]);
  await d.button('Apply margin').evaluate(el=>el.click());
  assert.equal((await d.events()).length,1);
  await d.gauge.evaluate(e=>{e.markers=[{id:'literal',label:'<em>Literal marker</em>',x:10,y:10}];e.margin=10;});
  assert(await d.review.getByText('<em>Literal marker</em>',{exact:true}).isVisible());
  assert.equal(await d.review.locator('em').count(),0);
  assert.equal((await d.events()).length,1);

  const m=await open({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  await m.slider.scrollIntoViewIfNeeded();
  const bar=await m.slider.boundingBox();assert(bar);
  await m.page.touchscreen.tap(bar.x+bar.width*.83,bar.y+bar.height/2);
  assert.notEqual(await m.preview(),10);assert.deepEqual(await m.state(),{margin:10});
  const apply=m.button('Apply margin');await apply.scrollIntoViewIfNeeded();
  const hit=await apply.boundingBox();assert(hit);
  await m.page.touchscreen.tap(hit.x+hit.width/2,hit.y+hit.height/2);
  assert.equal((await m.state()).margin,await m.preview());
  assert.equal((await m.events()).length,1);
  assert.equal(await m.page.evaluate(()=>document.documentElement.scrollWidth),390);
  assert.deepEqual(errors,[]);
  console.log('Trim Gauge: inclusive marker review, uncommitted draft, cancel, deliberate apply, literal labels and narrow touch verified.');
}finally{await browser?.close();host?.kill();}
