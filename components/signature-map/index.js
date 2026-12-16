export function normalizeSignatureSettings(value){
 const count=value?.pageCount;
 return {pageCount:Number.isFinite(count)?Math.max(1,Math.min(64,Math.round(count))):10,direction:value?.direction==='right'?'right':'left'};
}
export function getSignatureSheetCount(settings){
 return Math.ceil(normalizeSignatureSettings(settings).pageCount/4);
}
export function getSignaturePanels(settings,sheet=1,side='front'){
 const {pageCount,direction}=normalizeSignatureSettings(settings),total=Math.ceil(pageCount/4),padded=total*4;
 const i=Number.isFinite(sheet)?Math.min(total,Math.max(1,Math.round(sheet)))-1:0;
 const positions=side==='back'?[2+2*i,padded-1-2*i]:[padded-2*i,1+2*i];
 if(direction==='right')positions.reverse();
 return positions.map(position=>position<=pageCount?position:null);
}
const same=(a,b)=>a.pageCount===b.pageCount&&a.direction===b.direction;
const style=`
:host{display:block;color:#493344;font:1rem/1.45 system-ui,sans-serif}
*{box-sizing:border-box}
section{background:#eee6da;border:1px solid #a49389;padding:clamp(.7rem,2.6vw,1.35rem)}
label{display:grid;gap:.28rem;font-size:.86rem;font-weight:650;min-width:0}
input,select,button{min-height:44px;padding:.4rem .55rem;color:inherit;background:#fdf4e2;border:1px solid #a38d83;border-radius:3px;font:inherit;min-width:0}
input[aria-invalid=true]{border:2px solid #8d363f}
:focus-visible{outline:2px solid #763c60;outline-offset:2px}
.controls,.inspection{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.5rem}
.inspection{margin:.8rem 0 .55rem}
.desk{isolation:isolate;position:relative;padding:clamp(.8rem,3vw,1.4rem);background:#dbd9d1;border:1px solid #a4a293;min-height:9.8rem;perspective:600px}
.sheet{position:relative;display:grid;grid-template-columns:1fr 1fr;min-height:clamp(8.3rem,23vw,13.2rem);background:#f8efd9;border:1px solid #a68a7e;box-shadow:3px 3px 0 #b7a18b,6px 6px 0 #c9b8a1;overflow:hidden;transform-origin:center}
.sheet::after{content:'';position:absolute;left:50%;top:0;bottom:0;width:1px;background:#a78e83;box-shadow:2px 0 #ddcdb3;pointer-events:none}
.panel{display:grid;grid-template-rows:auto 1fr auto;gap:.4rem;margin:.5rem;padding:.45rem;border:1px solid #c3ac92;overflow-wrap:anywhere}
.panel[data-blank]{background:repeating-linear-gradient(130deg,#b9a48e25 0 .7px,transparent .7px 8px)}
.panel small{font:700 .68rem/1.2 monospace;color:#7a5164;text-transform:uppercase}
.panel strong{font:500 clamp(1.13rem,4vw,2.4rem)/1.1 Georgia,serif;align-self:center}
.panel span{font-size:.7rem;color:#695442}
.layer-note{margin:.55rem 0;color:#665146;font-size:.83rem}
.actions{display:flex;flex-wrap:wrap;gap:.45rem;margin-top:.65rem}
button[aria-disabled=true]{opacity:.55}button:not([aria-disabled=true]){cursor:pointer}
output{display:block;margin:.55rem 0 0;color:#594455;font-size:.86rem}
`;
const Base=globalThis.HTMLElement??class {};
export class SignatureMap extends Base {
 #applied=normalizeSignatureSettings();#draft=normalizeSignatureSettings();#sheet=1;#side='front';#valid=true;
 #input;#bind;#sheetSelect;#sideSelect;#paper;#panels;#meta;#status;#apply;#cancel;
 constructor(){
  super();
  const root=this.attachShadow({mode:'open'});
  root.innerHTML=`<style>${style}</style><section aria-label="Signature Map"><form><div class="controls"><label>Page count<input type="number" min="1" max="64" step="1" required></label><label>Binding direction<select><option value="left">Left binding</option><option value="right">Right binding</option></select></label></div><div class="inspection"><label>Sheet<select></select></label><label>Side<select><option value="front">Front</option><option value="back">Back</option></select></label></div><div class="desk"><div class="sheet" role="region" aria-label="Sheet panels"><div class="panel"><small>Left panel</small><strong></strong><span></span></div><div class="panel"><small>Right panel</small><strong></strong><span></span></div></div></div><p class="layer-note"></p><div class="actions"><button type="submit">Apply map</button><button type="button">Cancel preview</button></div></form><output aria-label="Signature map status" aria-live="polite"></output></section>`;
  const q=s=>root.querySelector(s);this.#input=q('input');[this.#bind,this.#sheetSelect,this.#sideSelect]=root.querySelectorAll('select');this.#paper=q('.sheet');this.#panels=[...root.querySelectorAll('.panel')];this.#meta=q('.layer-note');this.#status=q('output');[this.#apply,this.#cancel]=root.querySelectorAll('button');
  this.#input.addEventListener('input',()=>{
   this.#valid=this.#input.validity.valid;this.#input.setAttribute('aria-invalid',String(!this.#valid));
   if(this.#valid)this.#draft.pageCount=this.#input.valueAsNumber;
   this.#draw();
  });
  this.#bind.addEventListener('change',()=>{this.#draft.direction=this.#bind.value;this.#draw();});
  this.#sheetSelect.addEventListener('change',()=>{this.#sheet=Number(this.#sheetSelect.value);this.#draw();});
  this.#sideSelect.addEventListener('change',()=>{this.#side=this.#sideSelect.value;this.#draw(true);});
  q('form').addEventListener('submit',e=>{e.preventDefault();this.#commit();});
  this.#cancel.addEventListener('click',()=>this.#restore());
  root.addEventListener('keydown',e=>{if(e.key==='Escape'&&(!this.#valid||!same(this.#draft,this.#applied))){e.preventDefault();this.#restore();}});
  this.#sync();
 }
 connectedCallback(){if(Object.hasOwn(this,'settings')){const value=this.settings;delete this.settings;this.settings=value;}}
 get settings(){return this.value;}
 set settings(value){this.#applied=normalizeSignatureSettings(value);this.#draft={...this.#applied};this.#sync();}
 get value(){return Object.freeze({...this.#applied});}
 get preview(){return Object.freeze({...this.#draft});}
 get sheet(){return this.#sheet;}
 get side(){return this.#side;}
 get panels(){return Object.freeze(getSignaturePanels(this.#draft,this.#sheet,this.#side));}
 #sync(){
  this.#valid=true;this.#input.removeAttribute('aria-invalid');this.#input.value=String(this.#draft.pageCount);this.#bind.value=this.#draft.direction;this.#draw();
 }
 #draw(animate=false){
  const sheetCount=getSignatureSheetCount(this.#draft);
  this.#sheet=Math.min(sheetCount,this.#sheet);
  if(this.#sheetSelect.options.length!==sheetCount){
   const doc=this.ownerDocument,opts=Array.from({length:sheetCount},(_,i)=>{const option=doc.createElement('option');option.value=String(i+1);option.textContent=`Sheet ${i+1}${i===0?' · outermost':''}`;return option;});
   this.#sheetSelect.replaceChildren(...opts);
  }
  this.#sheetSelect.value=String(this.#sheet);
  const panels=this.panels;
  for(let i=0;i<2;i++){
   const panel=this.#panels[i],page=panels[i],label=i?'Right panel':'Left panel';
   panel.toggleAttribute('data-blank',page===null);panel.setAttribute('aria-label',`${label}: ${page===null?'Blank':'Page '+page}`);panel.setAttribute('role','group');
   panel.querySelector('strong').textContent=page===null?'Blank':'Page '+page;
   panel.querySelector('span').textContent=page===null?'Padded slot':'Reading order';
  }
  this.#meta.textContent=`Sheet ${this.#sheet} of ${sheetCount} · ${this.#side==='front'?'Front':'Back'} · ${this.#draft.direction==='right'?'Right':'Left'} binding`;
  const dirty=!same(this.#draft,this.#applied);
  this.#apply.setAttribute('aria-disabled',String(!this.#valid||!dirty));this.#cancel.setAttribute('aria-disabled',String(this.#valid&&!dirty));
  const detail=this.#valid?`Applied ${this.#applied.pageCount} pages, ${this.#applied.direction} binding. Preview ${this.#draft.pageCount} pages, ${this.#draft.direction} binding. ${sheetCount*4-this.#draft.pageCount} blank slots.`:'Enter a whole page count from 1 to 64. The last valid preview remains shown.';
  const message=detail+(this.#valid?` ${this.#meta.textContent}. Left panel: ${panels[0]===null?'Blank':'Page '+panels[0]}. Right panel: ${panels[1]===null?'Blank':'Page '+panels[1]}.`:'');
  if(this.#status.textContent!==message)this.#status.textContent=message;
  if(animate&&!this.ownerDocument.defaultView?.matchMedia('(prefers-reduced-motion: reduce)').matches){
   this.#paper.getAnimations().forEach(animation=>animation.cancel());
   this.#paper.animate([{transform:'rotateY(-13deg) translateX(-3px)',opacity:.69},{transform:'rotateY(4deg)',opacity:1,offset:.61},{transform:'rotateY(0)',opacity:1}],{duration:230,easing:'ease-out'});
  }
 }
 #restore(){if(this.#valid&&same(this.#draft,this.#applied))return;this.#draft={...this.#applied};this.#sync();}
 #commit(){
  if(!this.#valid||same(this.#draft,this.#applied))return;
  this.#applied={...this.#draft};this.#draw();
  this.dispatchEvent(new CustomEvent('signaturemapchange',{detail:this.value,bubbles:true,composed:true}));
 }
}
if(globalThis.customElements&&!customElements.get('pw-signature-map'))customElements.define('pw-signature-map',SignatureMap);
