const tints=new Set(['warm','cool','natural']);
const samples=[
 {id:'cotton',label:'Cotton Rag',weight:320,finish:'Uncoated',tint:'warm',description:'A thick, softly flecked specimen with a warm edge.'},
 {id:'vellum',label:'Cloud Vellum',weight:110,finish:'Translucent',tint:'cool',description:'A thin, cool-toned interleaf illustrated with a faint underlying rule.'},
 {id:'bamboo',label:'Bamboo Board',weight:270,finish:'Matte',tint:'natural',description:'A compact board specimen shown with short visible fibers.'}
];
const literal=(value,length)=>typeof value==='string'?value.trim().slice(0,length):'';
export function normalizePaperStocks(value){
 const ids=new Set();
 return (Array.isArray(value)?value.slice(0,16):[]).flatMap(record=>{
  const id=literal(record?.id,80),label=literal(record?.label,140),finish=literal(record?.finish,80);
  if(!id||!label||!finish||!Number.isInteger(record?.weight)||record.weight<20||record.weight>1000||ids.has(id))return [];
  ids.add(id);
  return [{id,label,weight:record.weight,finish,tint:tints.has(record.tint)?record.tint:'natural',description:literal(record.description,360)}];
 });
}
export function resolvePaperStock(stocks,id){
 const items=normalizePaperStocks(stocks);return items.find(stock=>stock.id===id)??items[0]??null;
}
const style=`
:host{display:block;color:#353e42;font:1rem/1.45 system-ui,sans-serif}
*{box-sizing:border-box}
section{padding:clamp(.65rem,2.5vw,1.4rem);border:1px solid #b6ad95;background:#ebe8db}
.desk{position:relative;isolation:isolate;display:grid;min-height:clamp(10.25rem,35vw,16rem);place-items:center;background:#e1e6df;border:1px solid #a7aa9a;padding:1rem .65rem}
.desk::before{content:'';position:absolute;inset:6px;border:1px solid #b5bbad;pointer-events:none}
.platen{position:relative;isolation:isolate;display:grid;place-items:center;width:min(78%,18rem);aspect-ratio:1.72;perspective:650px;min-height:108px}
.platen::before,.platen::after{content:'';position:absolute;inset:2% 1% -1%;background:#f6ead4;border:1px solid #b9ad95;transform:rotate(-9deg) translateX(-.65rem);z-index:-1;box-shadow:0 3px 2px #3c493024}
.platen::after{transform:rotate(8deg) translateX(.65rem);background:#d1ddda;z-index:-2}
.tray-copy{position:absolute;bottom:.25rem;right:.6rem;color:#3f5f57;font:700 .67rem monospace;letter-spacing:.1em}
.specimen{--shade:#f2e5cd;--edge:#baa580;--ink:#4f4b39;width:100%;height:100%;display:grid;place-items:center;background-color:var(--shade);background-image:radial-gradient(#62554133 .7px,transparent .8px),radial-gradient(#fffbefb0 .9px,transparent 1px);background-size:11px 13px,7px 9px;border:1px solid var(--edge);border-bottom:4px solid var(--edge);color:var(--ink);box-shadow:1px 5px 8px #34453645;transform-origin:52% 85%;overflow:hidden}
.specimen[data-tint=cool]{--shade:#dce5e0;--edge:#8ca39e;--ink:#31514e;background-image:repeating-linear-gradient(0deg,#fff6 0 1px,transparent 1px 17px),radial-gradient(#53736b28 .65px,transparent 1px);background-size:auto,9px 9px;border-bottom-width:2px}
.specimen[data-tint=natural]{--shade:#e2d1ac;--edge:#a79161;--ink:#534821;background-image:repeating-linear-gradient(117deg,#6d5b271a 0 .7px,transparent .7px 8px),radial-gradient(#7c622c44 .6px,transparent .8px);background-size:auto,13px 7px;border-bottom-width:5px}
.specimen span{max-width:85%;padding:.3rem .4rem;border-top:1px solid currentColor;border-bottom:1px solid currentColor;font:600 clamp(.85rem,3vw,1.4rem)/1.18 Georgia,serif;text-align:center;overflow-wrap:anywhere}
h3{font:500 1.4rem Georgia,serif;margin:.72rem 0 .18rem;overflow-wrap:anywhere}
.properties{font-size:.9rem;margin:.15rem 0;color:#42544e;overflow-wrap:anywhere}
.description{font-size:.87rem;color:#625340;margin:.25rem 0 .7rem;overflow-wrap:anywhere}
fieldset{border:0;padding:0;margin:.35rem 0 0;min-width:0}
legend{font-weight:700;font-size:.87rem;margin-bottom:.2rem}
.choices{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,9rem),1fr));gap:.45rem}
label{display:grid;grid-template-columns:1rem minmax(0,1fr);align-items:center;min-height:46px;gap:.44rem;text-align:left;padding:.38rem .45rem;border:1px solid #9c9f90;background:#faf3e0;font-size:.87rem;overflow-wrap:anywhere}
label[data-checked]{border-color:#436c64;box-shadow:inset 3px 0 #436c64;background:#e9eee4}
input{width:1rem;height:1rem;margin:0;accent-color:#416c62}
.actions{display:flex;gap:.45rem;flex-wrap:wrap;margin-top:.7rem}
button{min-height:44px;padding:.38rem .6rem;border:1px solid #8c8977;border-radius:3px;background:#fbf4e1;color:inherit;font:inherit}
button[aria-disabled=true]{opacity:.55}button:not([aria-disabled=true]){cursor:pointer}
:focus-visible{outline:2px solid #315f57;outline-offset:2px}
output{display:block;margin:.55rem 0 0;color:#514a43;font-size:.86rem;overflow-wrap:anywhere}
[hidden]{display:none!important}
`;
const Base=globalThis.HTMLElement??class {};
export class PaperStockFolio extends Base {
 #stocks=normalizePaperStocks(samples);#id='cotton';#previewId='cotton';#choices;#specimen;#title;#props;#description;#status;#apply;#cancel;#last;
 constructor(){
  super();
  const root=this.attachShadow({mode:'open'});
  root.innerHTML=`<style>${style}</style><section aria-label="Paper Stock Folio"><div class="desk" aria-hidden="true"><div class="platen"><div class="specimen"><span></span></div></div><small class="tray-copy">FIBER DESK / SWATCH</small></div><h3></h3><p class="properties"></p><p class="description"></p><fieldset><legend>Paper specimens</legend><div class="choices"></div></fieldset><div class="actions"><button type="button">Apply stock</button><button type="button">Cancel preview</button></div><output aria-live="polite" aria-label="Paper stock status"></output></section>`;
  const q=s=>root.querySelector(s);
  this.#choices=q('.choices');this.#specimen=q('.specimen');this.#title=q('h3');this.#props=q('.properties');this.#description=q('.description');this.#status=q('output');[this.#apply,this.#cancel]=root.querySelectorAll('button');
  this.#choices.addEventListener('change',e=>{if(e.target.matches('input[data-id]')&&e.target.checked){this.#previewId=e.target.dataset.id;this.#draw(false,true);}});
  this.#apply.addEventListener('click',()=>this.#commit());
  this.#cancel.addEventListener('click',()=>this.#restore());
  root.addEventListener('keydown',e=>{if(e.key==='Escape'&&this.#previewId!==this.#id){e.preventDefault();this.#restore();}});
  this.#draw(true);
 }
 connectedCallback(){for(const key of ['stocks','selectedId'])if(Object.hasOwn(this,key)){const value=this[key];delete this[key];this[key]=value;}}
 get stocks(){return this.#stocks.map(v=>({...v}));}
 set stocks(value){this.#stocks=normalizePaperStocks(value);this.#id=resolvePaperStock(this.#stocks,this.#id)?.id??null;this.#previewId=this.#id;this.#draw(true);}
 get selectedId(){return this.#id;}
 set selectedId(value){this.#id=resolvePaperStock(this.#stocks,value)?.id??null;this.#previewId=this.#id;this.#draw();}
 get previewId(){return this.#previewId;}
 get value(){return this.#snapshot(this.#id);}
 get preview(){return this.#snapshot(this.#previewId);}
 #snapshot(id){const stock=this.#stocks.find(entry=>entry.id===id);return stock?Object.freeze({...stock}):null;}
 #draw(rebuild=false,animate=false){
  const record=this.preview,selected=this.value,changed=this.#previewId!==this.#id;
  if(rebuild){
   const doc=this.ownerDocument;
   const options=this.#stocks.map(stock=>{
    const label=doc.createElement('label'),input=doc.createElement('input'),name=doc.createElement('span');
    input.type='radio';input.name='paper-stock';input.dataset.id=stock.id;name.textContent=stock.label;label.append(input,name);return label;
   });
   this.#choices.replaceChildren(...options);
  }
  for(const label of this.#choices.children){
   const input=label.querySelector('input');input.checked=input.dataset.id===this.#previewId;label.toggleAttribute('data-checked',input.checked);
  }
  this.#specimen.hidden=!record;this.#specimen.dataset.tint=record?.tint??'natural';
  this.#specimen.querySelector('span').textContent=record?.label??'';
  this.#title.textContent=record?.label??'No paper specimens available';
  this.#props.textContent=record?`${record.weight} gsm · ${record.finish} · ${record.tint}`:'';
  this.#description.textContent=record?.description??'';
  this.#apply.setAttribute('aria-disabled',String(!record||!changed));
  this.#cancel.setAttribute('aria-disabled',String(!changed));
  const message=record?`Preview: ${record.label}. Applied: ${selected?.label??'none'}.`:'Add paper specimens to use the folio.';
  if(this.#status.textContent!==message)this.#status.textContent=message;
  if(this.#last!==this.#previewId){
   this.#specimen.getAnimations().forEach(animation=>animation.cancel());
   if(animate&&record&&typeof this.#specimen.animate==='function'&&!this.ownerDocument.defaultView?.matchMedia('(prefers-reduced-motion: reduce)').matches){
    this.#specimen.animate([{transform:'translateY(7px) rotateX(-31deg) rotateZ(-3deg)',opacity:.67},{transform:'translateY(-4px) rotateX(9deg) rotateZ(1deg)',opacity:1,offset:.56},{transform:'translateY(0) rotateX(0) rotateZ(0)',opacity:1}],{duration:270,easing:'cubic-bezier(.22,.74,.42,1)'});
   }
   this.#last=this.#previewId;
  }
 }
 #restore(){
  if(this.#previewId===this.#id)return;
  const current=this.shadowRoot.activeElement;
  const focusRadio=current?.matches('input[data-id]');
  this.#previewId=this.#id;this.#draw(false,true);
  if(focusRadio)this.#choices.querySelector('input:checked')?.focus({preventScroll:true});
 }
 #commit(){
  if(this.#previewId===this.#id||!this.preview)return;
  this.#id=this.#previewId;this.#draw();
  this.dispatchEvent(new CustomEvent('paperstockfoliochange',{detail:Object.freeze({id:this.#id,stock:this.value}),bubbles:true,composed:true}));
 }
}
if(globalThis.customElements&&!customElements.get('pw-paper-stock-folio'))customElements.define('pw-paper-stock-folio',PaperStockFolio);
