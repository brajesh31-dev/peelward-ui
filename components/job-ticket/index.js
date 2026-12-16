const defaults={id:'PW-042',title:'Headland trail cards',copies:120,stock:'Cotton Rag'};
const text=(v,n)=>typeof v==='string'?v.replace(/[\p{Cc}\p{Cf}\u2028\u2029]/gu,' ').replace(/\s+/gu,' ').trim().slice(0,n):'';
export function normalizeJobTicket(record){
 const rawId=typeof record?.id==='string'?record.id.trim():'';
 if(!/^[a-z0-9][a-z0-9_-]{0,31}$/i.test(rawId))return null;
 const id=rawId.toUpperCase(),title=text(record.title,120),stock=text(record.stock,80),copies=record.copies;
 if(!title||!stock||!Number.isInteger(copies)||copies<1||copies>9999)return null;
 return {id,title,copies,stock};
}
export function formatJobTicket(record){
 const ticket=normalizeJobTicket(record);
 return ticket?`PEELWARD JOB TICKET\nJob ID: ${ticket.id}\nTitle: ${ticket.title}\nCopies: ${ticket.copies}\nPaper stock: ${ticket.stock}\n`:'';
}
export function jobTicketFilename(record){
 const ticket=normalizeJobTicket(record);
 return ticket?`peelward-job-${ticket.id.toLowerCase()}.txt`:'';
}
const style=`
:host{display:block;color:#453935;font:1rem/1.45 system-ui,sans-serif}
*{box-sizing:border-box}
section{padding:clamp(.75rem,2.6vw,1.45rem);border:1px solid #ac9d89;background:#eee7d7}
h3{font:500 1.45rem Georgia,serif;margin:0 0 .4rem}
.Mini{font:.85rem/1.4 system-ui,sans-serif;color:#685544;margin:.25rem 0 .75rem}
.fields{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.58rem .65rem}
label{display:grid;align-content:start;gap:.29rem;font-weight:650;font-size:.86rem;min-width:0}
input,button{min-height:44px;padding:.42rem .55rem;font:inherit;color:inherit;background:#fcf4e0;border:1px solid #947e6a;border-radius:3px;min-width:0}
input[aria-invalid=true]{border:2px solid #8d4036}
:focus-visible{outline:2px solid #476651;outline-offset:2px}
.actions{display:flex;flex-wrap:wrap;gap:.45rem;margin-top:.7rem}
button[aria-disabled=true]{opacity:.55}button:not([aria-disabled=true]){cursor:pointer}
.preview{position:relative;background:#fbf2dc;border:1px solid #a98c71;padding:.75rem;margin:.85rem 0 .4rem;box-shadow:2px 3px 0 #d1bfa3;transform-origin:50% 0}
.preview::after{content:'';position:absolute;inset:auto .45rem .28rem;height:2px;background:repeating-linear-gradient(90deg,#987e6d 0 5px,transparent 5px 8px);pointer-events:none}
.preview p{font:700 .75rem monospace;color:#716047;margin:0 0 .46rem;letter-spacing:.09em}
pre{margin:0 0 .35rem;font:.82rem/1.6 monospace;white-space:pre-wrap;overflow-wrap:anywhere}
output{display:block;margin:.6rem 0 .15rem;color:#564d42;font-size:.87rem;overflow-wrap:anywhere}
[hidden]{display:none!important}
@media(max-width:440px){.fields{grid-template-columns:1fr}}
`;
const Base=globalThis.HTMLElement??class {};
export class JobTicket extends Base {
 #record={...defaults};#fields;#previewButton;#download;#preview;#body;#status;#open=false;#animation;
 constructor(){
  super();
  const root=this.attachShadow({mode:'open'});
  root.innerHTML=`<style>${style}</style><section aria-label="Job Ticket"><h3>Local handoff slip</h3><p class="Mini">Use letters, digits, hyphens, or underscores in the job ID. The ticket stays in your browser.</p><form><div class="fields"><label>Job ID<input name="id" type="text" required maxlength="32" autocomplete="off" spellcheck="false"></label><label>Job title<input name="title" type="text" required maxlength="120" autocomplete="off"></label><label>Copies<input name="copies" type="number" required min="1" max="9999" step="1"></label><label>Paper stock<input name="stock" type="text" required maxlength="80" autocomplete="off"></label></div><div class="actions"><button type="button" aria-label="Preview ticket" aria-expanded="false" aria-controls="ticket-preview">Preview ticket</button><button type="button">Download ticket</button></div></form><div id="ticket-preview" class="preview" aria-label="Ticket preview" role="region" hidden><p>LOCAL TEXT EXPORT</p><pre></pre></div><output aria-label="Job ticket status" aria-live="polite"></output></section>`;
  const q=s=>root.querySelector(s);this.#fields=[...root.querySelectorAll('input')];[this.#previewButton,this.#download]=root.querySelectorAll('button');this.#preview=q('.preview');this.#body=q('pre');this.#status=q('output');
  this.#fields.forEach(field=>field.addEventListener('input',()=>{this.#record=this.#read();this.#draw();}));
  q('form').addEventListener('submit',event=>event.preventDefault());
  this.#previewButton.addEventListener('click',()=>this.#toggle());
  this.#download.addEventListener('click',()=>this.#save());
  root.addEventListener('keydown',event=>{if(event.key==='Escape'&&this.#open){event.preventDefault();this.#toggle();}});
  this.#fill(defaults);this.#draw();
 }
 connectedCallback(){if(Object.hasOwn(this,'ticket')){const value=this.ticket;delete this.ticket;this.ticket=value;}}
 disconnectedCallback(){
  this.#animation?.cancel();
  // Revocation is delayed through these finite timers so disconnection does not race a pending save.
 }
 get ticket(){return this.value;}
 set ticket(value){
  const supplied={id:typeof value?.id==='string'?value.id:'',title:typeof value?.title==='string'?value.title:'',stock:typeof value?.stock==='string'?value.stock:'',copies:typeof value?.copies==='number'?value.copies:''};
  this.#fill(supplied);this.#record=this.#read();this.#draw();
 }
 get value(){const ticket=normalizeJobTicket(this.#record);return ticket?Object.freeze(ticket):null;}
 get exportText(){return formatJobTicket(this.#record);}
 #fill(ticket){for(const field of this.#fields)field.value=String(ticket[field.name]);}
 #read(){return Object.fromEntries(this.#fields.map(field=>[field.name,field.name==='copies'?field.valueAsNumber:field.value]));}
 #draw(){
  const ticket=this.value,raw=this.#record;
  const invalid={id:!/^[a-z0-9][a-z0-9_-]{0,31}$/i.test(String(raw.id??'').trim()),title:!text(raw.title,120),copies:!Number.isInteger(raw.copies)||raw.copies<1||raw.copies>9999,stock:!text(raw.stock,80)};
  for(const field of this.#fields)field.setAttribute('aria-invalid',String(invalid[field.name]));
  this.#previewButton.setAttribute('aria-expanded',String(this.#open));
  this.#previewButton.textContent=this.#open?'Hide preview':'Preview ticket';
  this.#preview.hidden=!this.#open;
  this.#body.textContent=ticket?this.exportText:'Complete all required fields to preview the ticket.';
  this.#download.setAttribute('aria-disabled',String(!ticket));
  const hints={id:'Job ID must start with a letter or digit and use no spaces or slashes.',title:'Enter a job title.',copies:'Enter a whole number of copies from 1 to 9999.',stock:'Enter a paper stock.'};
  const message=ticket?'Ticket ready for local text download.':Object.keys(invalid).filter(key=>invalid[key]).map(key=>hints[key]).join(' ');
  if(message!==this.#status.textContent)this.#status.textContent=message;
 }
 #toggle(){
  this.#open=!this.#open;this.#animation?.cancel();this.#draw();
  if(this.#open&&typeof this.#preview.animate==='function'&&!this.ownerDocument.defaultView?.matchMedia('(prefers-reduced-motion: reduce)').matches){
   this.#animation=this.#preview.animate([{transform:'translateY(-5px) rotateX(-11deg)',opacity:.6},{transform:'translateY(0) rotateX(0)',opacity:1}],{duration:210,easing:'cubic-bezier(.21,.74,.43,1)'});
  }
 }
 #save(){
  const ticket=this.value;if(!ticket)return;
  const view=this.ownerDocument.defaultView,filename=jobTicketFilename(ticket),body=this.exportText;
  if(!view?.URL?.createObjectURL){this.#open=true;this.#draw();this.#status.textContent='Download unavailable here. Select the preview text to copy it manually.';return;}
  const url=view.URL.createObjectURL(new view.Blob([body],{type:'text/plain;charset=utf-8'}));
  const a=this.ownerDocument.createElement('a');a.hidden=true;a.href=url;a.download=filename;this.shadowRoot.append(a);
  try{a.click();}finally{a.remove();view.setTimeout(()=>view.URL.revokeObjectURL(url),1500);}
  this.#status.textContent=`Download requested: ${filename}.`;
  this.dispatchEvent(new CustomEvent('jobticketdownload',{detail:Object.freeze({ticket,filename,text:body}),bubbles:true,composed:true}));
 }
}
if(globalThis.customElements&&!customElements.get('pw-job-ticket'))customElements.define('pw-job-ticket',JobTicket);
