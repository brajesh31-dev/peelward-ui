const fallback=[
 {id:'registration',label:'Registration aligned',required:true},
 {id:'trim',label:'Trim guides reviewed',required:true},
 {id:'ink',label:'Ink coverage noted',required:false}
];
const literal=(value,n)=>typeof value==='string'?value.trim().slice(0,n):'';
export function normalizeProofCheckpoints(items){
 const ids=new Set();
 return (Array.isArray(items)?items.slice(0,12):[]).flatMap(item=>{
  const id=literal(item?.id,80),label=literal(item?.label,160);
  if(!id||!label||ids.has(id))return [];
  ids.add(id);return [{id,label,required:item.required===true}];
 });
}
export function summarizeProofSignoff(items,checked){
 const checkpoints=normalizeProofCheckpoints(items);
 const ids=new Set(Array.isArray(checked)?checked.slice(0,24):[]);
 return {checked:checkpoints.filter(item=>ids.has(item.id)).map(item=>item.id),
  missingRequired:checkpoints.filter(item=>item.required&&!ids.has(item.id)).map(item=>item.id),total:checkpoints.length};
}
const freeze=snapshot=>Object.freeze({checked:Object.freeze(snapshot.checked),missingRequired:Object.freeze(snapshot.missingRequired),total:snapshot.total});
const same=(a,b)=>a.length===b.length&&a.every((id,i)=>id===b[i]);
const style=`
:host{display:block;color:#303651;font:1rem/1.45 system-ui,sans-serif}
*{box-sizing:border-box}
section{background:#e9e5d8;border:1px solid #a49a83;padding:clamp(.7rem,3vw,1.35rem)}
.slip{background:#fbf5e4;border:1px solid #aa9b7f;box-shadow:3px 4px 0 #d8c9ac;padding:clamp(.7rem,3vw,1.3rem);position:relative}
.slip::before{content:'';position:absolute;inset:4px;pointer-events:none;border:1px solid #e2d4b7}
h3{margin:0;font:500 clamp(1.35rem,4vw,1.9rem) Georgia,serif}
.serial{font:700 .72rem monospace;letter-spacing:.12em;color:#6d4c39;margin:0 0 .45rem}
fieldset{border:0;margin:.72rem 0 0;padding:0;min-width:0}legend{position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden}
label{display:grid;grid-template-columns:auto 1.1rem minmax(0,1fr) auto;align-items:center;gap:.45rem;min-height:48px;border-top:1px solid #c5b592;padding:.36rem .12rem}
label:last-of-type{border-bottom:1px solid #c5b592}
input{width:1.08rem;height:1.08rem;accent-color:#4c4e78;margin:0}
label[data-checked]{background:#f0ebd8}
.label-text{overflow-wrap:anywhere}
.ordinal,.flag{font:700 .71rem monospace;color:#70583d}
.flag{font-size:.69rem}
.coupon{margin:.8rem 0 0;border:1px solid #9895af;border-left:5px solid #545679;background:#e9e5ee;padding:.58rem .68rem;display:grid;gap:.3rem}
.coupon[data-signed]{background:#e4dfed}
.coupon strong{font:700 .75rem monospace;letter-spacing:.07em;text-transform:uppercase}
.coupon p{margin:0;font-size:.88rem;overflow-wrap:anywhere}
.actions{display:flex;flex-wrap:wrap;gap:.45rem;margin-top:.85rem}
button{min-height:44px;font:inherit;color:inherit;background:#fdf5df;border:1px solid #93856f;border-radius:3px;padding:.4rem .55rem}
button[aria-disabled=true]{opacity:.58}button:not([aria-disabled=true]){cursor:pointer}
:focus-visible{outline:2px solid #494e80;outline-offset:2px}
output{display:block;margin:.7rem 0 0;color:#54443d;font-size:.86rem}
.empty{font-size:.85rem}
[hidden]{display:none!important}
@media(max-width:380px){label{grid-template-columns:auto 1rem minmax(0,1fr);gap:.36rem}.flag{grid-column:3}}
`;
const Base=globalThis.HTMLElement??class {};
export class ProofSignoff extends Base {
 #checkpoints=normalizeProofCheckpoints(fallback);#checked=[];#committed=null;#list;#empty;#status;#coupon;#couponTitle;#couponText;#buttons;
 constructor(){
  super();
  const root=this.attachShadow({mode:'open'});
  root.innerHTML=`<style>${style}</style><section aria-label="Proof Signoff"><div class="slip"><p class="serial">PRESS DESK / INSPECTION SLIP</p><h3>Inspection checkpoints</h3><fieldset><legend>Inspection checkpoints</legend><div class="list"></div><p class="empty">No checkpoints supplied.</p></fieldset><aside class="coupon" aria-label="Committed signoff"><strong></strong><p></p></aside></div><div class="actions"><button type="button" aria-describedby="proof-status">Sign off proof</button><button type="button">Cancel preview</button><button type="button">Reset inspection</button></div><output id="proof-status" aria-live="polite" aria-label="Proof signoff status"></output></section>`;
  const q=s=>root.querySelector(s);this.#list=q('.list');this.#empty=q('.empty');this.#status=q('output');
  this.#coupon=q('.coupon');this.#couponTitle=q('.coupon strong');this.#couponText=q('.coupon p');this.#buttons=[...root.querySelectorAll('button')];
  this.#list.addEventListener('change',e=>{
   if(!e.target.matches('input[data-id]'))return;
   const id=e.target.dataset.id;
   this.checked=e.target.checked?[...this.#checked,id]:this.#checked.filter(key=>key!==id);
  });
  this.#buttons[0].addEventListener('click',()=>this.#sign());
  this.#buttons[1].addEventListener('click',()=>this.#cancel());
  this.#buttons[2].addEventListener('click',()=>this.#reset());
  root.addEventListener('keydown',e=>{if(e.key==='Escape'&&this.#dirty()){e.preventDefault();this.#cancel();}});
  this.#draw(true);
 }
 connectedCallback(){for(const key of ['checkpoints','checked'])if(Object.hasOwn(this,key)){const value=this[key];delete this[key];this[key]=value;}}
 get checkpoints(){return this.#checkpoints.map(item=>({...item}));}
 set checkpoints(value){
  this.#checkpoints=normalizeProofCheckpoints(value);this.#checked=[];this.#committed=null;this.#draw(true);
 }
 get checked(){return [...this.#checked];}
 set checked(value){this.#checked=summarizeProofSignoff(this.#checkpoints,value).checked;this.#draw();}
 get preview(){return freeze(summarizeProofSignoff(this.#checkpoints,this.#checked));}
 get value(){return this.#committed;}
 #dirty(){return !same(this.#checked,this.#committed?.checked??[]);}
 #draw(rebuild=false){
  const state=this.preview,canCommit=state.total>0&&!state.missingRequired.length&&(!this.#committed||this.#dirty());
  if(rebuild){
   const doc=this.ownerDocument,controls=this.#checkpoints.map((item,i)=>{
    const label=doc.createElement('label');
    const ordinal=doc.createElement('span');ordinal.className='ordinal';ordinal.setAttribute('aria-hidden','true');ordinal.textContent=String(i+1).padStart(2,'0');
    const input=doc.createElement('input');input.type='checkbox';input.dataset.id=item.id;input.setAttribute('aria-label',item.label);
    const text=doc.createElement('span');text.className='label-text';text.textContent=item.label;
    const flag=doc.createElement('span');flag.className='flag';flag.id=`flag-${i}`;flag.textContent=item.required?'Required':'Optional';input.setAttribute('aria-describedby',flag.id);
    label.append(ordinal,input,text,flag);return label;
   });
   this.#list.replaceChildren(...controls);
  }
  for(const label of this.#list.children){
   const input=label.querySelector('input');input.checked=state.checked.includes(input.dataset.id);label.toggleAttribute('data-checked',input.checked);
  }
  this.#empty.hidden=state.total>0;
  this.#buttons[0].setAttribute('aria-disabled',String(!canCommit));
  this.#buttons[1].setAttribute('aria-disabled',String(!this.#dirty()));
  this.#buttons[2].setAttribute('aria-disabled',String(!state.checked.length&&!this.#committed));
  this.#coupon.toggleAttribute('data-signed',!!this.#committed);
  this.#couponTitle.textContent=this.#committed?'Signoff recorded':'Awaiting signoff';
  this.#couponText.textContent=this.#committed
   ?this.#checkpoints.filter(item=>this.#committed.checked.includes(item.id)).map(item=>item.label).join('; ')||'No optional checkpoints were marked.'
   :'No committed inspection is on this slip.';
  const missing=this.#checkpoints.filter(item=>state.missingRequired.includes(item.id)).map(item=>item.label);
  const progress=`${state.checked.length} of ${state.total} checkpoints marked.`;
  const detail=!state.total?'Add checkpoints before signing off.':missing.length?`Required before signoff: ${missing.join('; ')}.`:
   this.#committed&&!this.#dirty()?'Signoff recorded.':'Ready to sign off.';
  const message=`${progress} ${detail}`;
  if(this.#status.textContent!==message)this.#status.textContent=message;
 }
 #sign(){
  const state=this.preview;if(!state.total||state.missingRequired.length||(this.#committed&&!this.#dirty()))return;
  this.#committed=state;this.#draw();

  if(typeof this.#coupon.animate==='function'&&!this.ownerDocument.defaultView?.matchMedia('(prefers-reduced-motion: reduce)').matches){
   this.#coupon.getAnimations().forEach(animation=>animation.cancel());
   this.#coupon.animate([{transform:'translateY(-.3rem)',opacity:.55},{transform:'translateY(0)',opacity:1}],{duration:200,easing:'ease-out'});
  }
  this.#emit('signoff');
 }
 #cancel(){if(!this.#dirty())return;this.#checked=[...(this.#committed?.checked??[])];this.#draw();}
 #reset(){
  if(!this.#checked.length&&!this.#committed)return;
  const had=!!this.#committed;this.#committed=null;this.#checked=[];
  this.#coupon.getAnimations().forEach(animation=>animation.cancel());this.#draw();
  if(had)this.#emit('reset');
 }
 #emit(action){this.dispatchEvent(new CustomEvent('proofsignoffchange',{detail:Object.freeze({action,value:this.value}),bubbles:true,composed:true}));}
}
if(globalThis.customElements&&!customElements.get('pw-proof-signoff'))customElements.define('pw-proof-signoff',ProofSignoff);
