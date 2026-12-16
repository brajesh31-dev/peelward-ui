const inks=new Set(['teal','plum','ochre','charcoal','rust']);
const initial=[
 {id:'base',label:'Base tint',ink:'ochre'},{id:'detail',label:'Detail plate',ink:'teal'},
 {id:'accent',label:'Accent plate',ink:'plum'},{id:'key',label:'Key linework',ink:'charcoal'}
];
const literal=(value,n)=>typeof value==='string'?value.trim().slice(0,n):'';
export function normalizeInkPasses(passes){
 const ids=new Set();
 return (Array.isArray(passes)?passes.slice(0,16):[]).flatMap(item=>{
  const id=literal(item?.id,80),label=literal(item?.label,140);
  if(!id||!label||ids.has(id))return [];
  ids.add(id);return [{id,label,ink:inks.has(item.ink)?item.ink:'charcoal'}];
 });
}
export function resolveInkPassOrder(passes,order){
 const pending=new Set(normalizeInkPasses(passes).map(item=>item.id)),resolved=[];
 for(const id of Array.isArray(order)?order.slice(0,32):[]){
  if(pending.delete(id))resolved.push(id);
 }
 return [...resolved,...pending];
}
export function moveInkPass(order,id,direction){
 const next=Array.isArray(order)?order.slice():[],from=next.indexOf(id);
 if(from<0||(direction!=='up'&&direction!=='down'))return next;
 const to=from+(direction==='up'?-1:1);
 if(to>=0&&to<next.length)[next[from],next[to]]=[next[to],next[from]];
 return next;
}
const same=(a,b)=>a.length===b.length&&a.every((id,i)=>b[i]===id);
const style=`
:host{display:block;color:#344840;font:1rem/1.45 system-ui,sans-serif}
*{box-sizing:border-box}
section{padding:clamp(.75rem,2.6vw,1.4rem);border:1px solid #a7a38d;background:#e9e8dd}
h3{font:500 1.42rem Georgia,serif;margin:0 0 .25rem}
.hint,.empty{margin:.25rem 0 .65rem;color:#555c50;font-size:.86rem}
.deck{position:relative;min-width:0;padding:.6rem;background:#e2e5da;border:1px solid #abae9b}
.deck::before{content:'';position:absolute;pointer-events:none;inset:4px;border:1px solid #bdc1b0}
ol{position:relative;margin:0;padding:0;list-style:none;display:grid;gap:.43rem}
li{--ink:#454345;min-width:0;position:relative;display:grid;grid-template-columns:auto minmax(0,1fr) auto auto;gap:.4rem;align-items:center;padding:.42rem .45rem .42rem .6rem;border:1px solid #9e9680;border-left:6px solid var(--ink);background:#fbf3df;box-shadow:2px 2px 0 #c6bea7}
li[data-ink=teal]{--ink:#527b72}li[data-ink=plum]{--ink:#855b78}li[data-ink=ochre]{--ink:#a47124}li[data-ink=rust]{--ink:#a2584b}
.position{display:grid;align-items:center;min-height:1.65rem;padding:0 .25rem;border:1px solid #bca98d;color:#655340;font:700 .73rem monospace}
.info{min-width:0;overflow-wrap:anywhere;display:grid}
.info strong{font:500 1.05rem Georgia,serif}
.info small{font-size:.73rem;color:#635243;text-transform:capitalize}
button{min-height:44px;padding:.35rem .5rem;background:#fbf3e1;color:#3b5046;border:1px solid #8e9485;border-radius:3px;font:inherit}
.move{min-width:44px;font:700 .78rem system-ui,sans-serif}
button[aria-disabled=true]{opacity:.53}button:not([aria-disabled=true]){cursor:pointer}
button:focus-visible{outline:2px solid #305d55;outline-offset:2px}
.actions{display:flex;flex-wrap:wrap;gap:.45rem;margin-top:.65rem}
output{display:block;margin:.56rem 0 0;color:#564c43;font-size:.87rem;overflow-wrap:anywhere}
[hidden]{display:none!important}
@media(max-width:360px){li{gap:.2rem;padding-inline:.3rem}.move{padding-inline:.3rem}}
`;
const Base=globalThis.HTMLElement??class {};
export class InkPassOrder extends Base {
 #passes=normalizeInkPasses(initial);#order=initial.map(item=>item.id);#draft=[...this.#order];#list;#empty;#apply;#cancel;#status;#nodes=new Map();
 constructor(){
  super();
  const root=this.attachShadow({mode:'open'});
  root.innerHTML=`<style>${style}</style><section aria-label="Ink Pass Order"><h3>Pass sequence</h3><p class="hint">Move a slip up or down, then apply the draft order.</p><div class="deck"><ol role="list" aria-label="Ink pass sequence"></ol><p class="empty">No ink passes supplied.</p></div><div class="actions"><button type="button">Apply order</button><button type="button">Cancel preview</button></div><output aria-label="Ink pass order status" aria-live="polite"></output></section>`;
  this.#list=root.querySelector('ol');this.#empty=root.querySelector('.empty');[this.#apply,this.#cancel]=root.querySelectorAll('.actions button');this.#status=root.querySelector('output');
  this.#list.addEventListener('click',e=>{
   const button=e.target.closest('button[data-direction]');if(!button||button.getAttribute('aria-disabled')==='true')return;
   const id=button.closest('li').dataset.id,direction=button.dataset.direction,next=moveInkPass(this.#draft,id,direction);
   if(same(next,this.#draft))return;
   this.#draft=next;this.#draw(true,`${this.#passes.find(item=>item.id===id).label} moved to position ${next.indexOf(id)+1} of ${next.length}. Draft order.`);
  });
  this.#apply.addEventListener('click',()=>this.#commit());
  this.#cancel.addEventListener('click',()=>this.#restore());
  root.addEventListener('keydown',e=>{if(e.key==='Escape'&&!same(this.#order,this.#draft)){e.preventDefault();this.#restore();}});
  this.#configure();
 }
 connectedCallback(){for(const key of ['passes','order'])if(Object.hasOwn(this,key)){const value=this[key];delete this[key];this[key]=value;}}
 get passes(){return this.#passes.map(item=>({...item}));}
 set passes(value){this.#passes=normalizeInkPasses(value);this.#order=resolveInkPassOrder(this.#passes,this.#order);this.#draft=[...this.#order];this.#configure();}
 get order(){return this.value;}
 set order(value){this.#order=resolveInkPassOrder(this.#passes,value);this.#draft=[...this.#order];this.#draw();}
 get value(){return Object.freeze([...this.#order]);}
 get preview(){return Object.freeze([...this.#draft]);}
 #configure(){
  const doc=this.ownerDocument,active=this.shadowRoot.activeElement,oldId=active?.closest('li')?.dataset.id;
  this.#nodes=new Map(this.#passes.map(pass=>{
   const row=doc.createElement('li');row.dataset.id=pass.id;row.dataset.ink=pass.ink;
   const pos=doc.createElement('span');pos.className='position';pos.setAttribute('aria-hidden','true');
   const info=doc.createElement('div');info.className='info';
   const name=doc.createElement('strong');name.textContent=pass.label;
   const note=doc.createElement('small');info.append(name,note);row.append(pos,info);
   for(const direction of ['up','down']){
    const button=doc.createElement('button');button.type='button';button.className='move';button.dataset.direction=direction;button.textContent=direction==='up'?'↑ Up':'↓ Down';button.setAttribute('aria-label',`Move ${pass.label} ${direction}`);row.append(button);
   }
   return [pass.id,row];
  }));
  this.#list.replaceChildren();this.#draw();
  if(oldId)this.#nodes.get(oldId)?.querySelector(`button[data-direction="${active.dataset.direction}"]`)?.focus({preventScroll:true});
 }
 #draw(animate=false,message){
  const active=this.shadowRoot.activeElement;
  const activeRow=active?.closest('li');
  const motion=animate&&!this.ownerDocument.defaultView?.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const previous=motion?new Map([...this.#list.children].map(node=>[node,node.getBoundingClientRect().top])):null;
  this.#draft.forEach((id,index)=>{
   const row=this.#nodes.get(id),pos=index+1;
   row.querySelector('.position').textContent=String(pos).padStart(2,'0');
   row.querySelector('small').textContent=`${row.dataset.ink} · position ${pos} of ${this.#draft.length}`;
   row.querySelector('[data-direction=up]').setAttribute('aria-disabled',String(index===0));
   row.querySelector('[data-direction=down]').setAttribute('aria-disabled',String(pos===this.#draft.length));
   if(this.#list.children[index]!==row)this.#list.insertBefore(row,this.#list.children[index]??null);
  });
  if(activeRow&&active.isConnected&&this.shadowRoot.activeElement!==active)active.focus({preventScroll:true});
  if(previous)for(const [node,top] of previous){
   node.getAnimations().forEach(animation=>animation.cancel());
   const delta=top-node.getBoundingClientRect().top;
   if(Math.abs(delta)>.5)node.animate([{transform:`translateY(${delta}px)`},{transform:'translateY(0)'}],{duration:220,easing:'cubic-bezier(.23,.7,.42,1)'});
  }
  this.#empty.hidden=this.#draft.length>0;
  const dirty=!same(this.#draft,this.#order);
  this.#apply.setAttribute('aria-disabled',String(!dirty));this.#cancel.setAttribute('aria-disabled',String(!dirty));
  this.#status.textContent=message??(this.#draft.length?`${this.#draft.length} passes. ${dirty?'Draft order not applied.':'Applied order shown.'}`:'Add ink passes to plan a sequence.');
 }
 #restore(){if(same(this.#draft,this.#order))return;this.#draft=[...this.#order];this.#draw(true,'Draft canceled. Applied order restored.');}
 #commit(){
  if(same(this.#draft,this.#order))return;
  this.#order=[...this.#draft];this.#draw(false,'Ink pass order applied.');
  this.dispatchEvent(new CustomEvent('inkpassorderchange',{detail:Object.freeze({order:this.value}),bubbles:true,composed:true}));
 }
}
if(globalThis.customElements&&!customElements.get('pw-ink-pass-order'))customElements.define('pw-ink-pass-order',InkPassOrder);
