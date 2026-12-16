import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {readFile} from 'node:fs/promises';
import {chromium} from 'playwright';

const port=Number(process.env.PEELWARD_TICKET_PORT??4471);
const base=process.env.PEELWARD_URL??`http://127.0.0.1:${port}/`;
const host=process.env.PEELWARD_URL?null:spawn(process.execPath,['scripts/serve.mjs','dist'],{stdio:'ignore',env:{...process.env,PORT:String(port)}});
let browser;
const errors=[];
async function open(options){
  const page=await(await browser.newContext({...options,acceptDownloads:true})).newPage();
  page.on('pageerror',e=>errors.push(e.message));
  assert((await page.goto(base))?.ok());
  if(options.permissions?.includes('clipboard-read')){
    await page.getByRole('button',{name:'Copy job ticket install command',exact:true}).click();
    await page.waitForFunction(()=>document.querySelector('#ticket-install-status')?.textContent==='Install command copied.');
    assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),'npm install @brajesh31-dev/job-ticket@1.0.0');
  }
  await page.getByRole('link',{name:'Try the job ticket',exact:true}).click();
  await page.evaluate(()=>customElements.whenDefined('pw-job-ticket'));
  const card=page.locator('pw-job-ticket');
  await page.evaluate(()=>{window.ticketEvents=[];document.addEventListener('jobticketdownload',e=>window.ticketEvents.push({text:e.detail.text,filename:e.detail.filename,frozen:Object.isFrozen(e.detail)&&Object.isFrozen(e.detail.ticket)}));});
  return {page,card,
    button:name=>card.getByRole('button',{name,exact:true}),
    copies:card.getByRole('spinbutton',{name:'Copies',exact:true}),
    text:()=>card.evaluate(e=>e.exportText),
    events:()=>page.evaluate(()=>window.ticketEvents)};
}
async function confirmDownload(s,action){
  const [download]=await Promise.all([s.page.waitForEvent('download',{timeout:7000}),action()]);
  const actual=await readFile(await download.path(),'utf8');
  assert.equal(actual,await s.text());
  const events=await s.events();
  assert.equal(events.length,1);
  assert.equal(events[0].frozen,true);
  assert.equal(events[0].text,actual);
  assert.equal(events[0].filename,download.suggestedFilename());
  assert(/\.txt$/.test(download.suggestedFilename()));
}
try{
  for(let i=0;;i++){try{if((await fetch(base)).ok)break;}catch(e){if(i===49)throw e;}if(i===49)throw Error('No preview server');await new Promise(r=>setTimeout(r,70));}
  browser=await chromium.launch({executablePath:process.env.PEELWARD_CHROMIUM||undefined,args:['--no-sandbox']});
  const d=await open({viewport:{width:1360,height:1000},permissions:['clipboard-read','clipboard-write']});
  assert((await d.text()).includes('PW-042'));
  await d.button('Preview ticket').focus();
  await d.page.keyboard.press('Enter');
  assert.deepEqual(await d.events(),[]);
  await d.copies.fill('0');
  assert(!await d.card.evaluate(e=>e.value));
  assert.equal(await d.button('Download ticket').isEnabled(),false);
  await d.copies.fill('140');
  await d.button('Download ticket').focus();
  await confirmDownload(d,()=>d.page.keyboard.press('Enter'));
  assert((await d.text()).includes('140'));
  const m=await open({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  assert(await m.page.evaluate(()=>matchMedia('(prefers-reduced-motion: reduce)').matches));
  await confirmDownload(m,()=>m.button('Download ticket').tap());
  assert(await m.page.evaluate(()=>document.documentElement.scrollWidth===innerWidth));
  assert.deepEqual(errors,[]);
  console.log('Job Ticket: preview, disabled invalid export, keyboard and 390px touch downloads, exact plain-text bytes and frozen data verified.');
} finally {
  await browser?.close();
  host?.kill();
}
