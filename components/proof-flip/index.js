const sample=[
 {id:'caption',label:'Caption edge',x:24,y:72},
 {id:'plate',label:'Plate mark',x:76,y:23},
 {id:'target',label:'Registration target',x:60,y:50}
];
const text=(value,n)=>typeof value==='string'?value.trim().slice(0,n):'';
export function normalizeProofLandmarks(records){
 const seen=new Set();
 return (Array.isArray(records)?records.slice(0,24):[]).flatMap(item=>{
  const id=text(item?.id,80),label=text(item?.label,140),x=item?.x,y=item?.y;
  if(!id||!label||seen.has(id)||![x,y].every(n=>Number.isFinite(n)&&n>=0&&n<=100))return [];
  seen.add(id);return [{id,label,x,y}];
 });
}
const tidy=value=>Number(value.toFixed(10));
export function projectProofLandmark(landmark,axis='long',side='front'){
 const record=normalizeProofLandmarks([landmark])[0];
 if(!record)return null;
 if(side!=='back')return record;
 if(axis==='short')return {...record,y:tidy(100-record.y)};
 return {...record,x:tidy(100-record.x)};
}
const pct=n=>new Intl.NumberFormat('en',{maximumFractionDigits:2}).format(n)+'%';
const style=`
:host{display:block;color:#44364c;font:1rem/1.45 system-ui,sans-serif}
*{box-sizing:border-box}
section{background:#ede7db;border:1px solid #a9998b;padding:clamp(.72rem,2.6vw,1.4rem)}
.controls{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.5rem}
label{display:grid;gap:.28rem;font-size:.88rem;font-weight:650;min-width:0}
select,button{min-height:44px;padding:.4rem .55rem;color:inherit;background:#faf1df;border:1px solid #987f88;border-radius:3px;font:inherit;min-width:0}
button{cursor:pointer;margin-top:.65rem}
:focus-visible{outline:2px solid #6b476a;outline-offset:2px}
.desk{position:relative;display:grid;place-items:center;min-height:clamp(12rem,44vw,24rem);margin-top:.7rem;padding:1rem;background:#e5dcd7;border:1px solid #b3a19c;perspective:620px;isolation:isolate}
.desk::before{content:'';position:absolute;inset:5px;border:1px solid #cab8b0;pointer-events:none}
.holder{position:relative;width:min(89%,27rem);aspect-ratio:1.47}
.paper{position:absolute;inset:0;background:#f9efd9;border:1px solid #a98d84;border-bottom:3px solid #ae9584;box-shadow:2px 5px 8px #573d5142;overflow:hidden;transform-origin:left center;backface-visibility:visible}
.paper[data-axis=short]{transform-origin:center top}
.paper[data-side=back]{background:#f0e6d8}
.paper svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.paper .drawing{transform-origin:center}
.paper[data-side=back][data-axis=long] .drawing{transform:scaleX(-1)}
.paper[data-side=back][data-axis=short] .drawing{transform:scaleY(-1)}
.hinge{position:absolute;top:0;bottom:0;left:2px;width:4px;background:#8a6483}
.paper[data-axis=short] .hinge{top:2px;left:0;right:0;bottom:auto;width:auto;height:4px}
.dot{position:absolute;transform:translate(-50%,-50%);font:700 .68rem monospace;display:grid;place-items:center;width:1.35rem;height:1.35rem;border-radius:50%;background:#f5d89e;border:2px solid #805969;color:#5a3b4d;z-index:2}
.face{position:absolute;left:.4rem;bottom:.35rem;font:700 .67rem monospace;letter-spacing:.11em;color:#683d5d;background:#fcf2df;border:1px solid #c6aa9c;padding:.18rem .25rem}
.ghost{pointer-events:none}
output{display:block;margin:.67rem 0 .18rem;color:#544753;font-size:.88rem;overflow-wrap:anywhere}
.note{font-size:.78rem;color:#65564d;margin:.38rem 0 0}
[hidden]{display:none!important}
`;
const sketch=`<svg viewBox="0 0 440 300" preserveAspectRatio="none" aria-hidden="true"><g class="drawing" fill="none">
<path d="M22 22h396v256H22z" stroke="#c5a892" stroke-dasharray="4 5"/>
<path d="M47 39h346v179H47z" stroke="#ba9a95"/><path d="M47 39h346v179H47z" stroke="#ba9a95"/>
<path d="M65 66h30m-15-15v30M345 66h30m-15-15v30M65 191h30m-15-15v30M345 191h30m-15-15v30" stroke="#94660d" stroke-width="2"/>
<circle cx="254" cy="117" r="44" fill="#dfb786" fill-opacity=".48" stroke="#b87b5c"/>
<path d="M81 169c32-15 59-65 93-66 11 0 22 4 36 14 19 14 31 16 54 5 20-11 34-23 48-18 14 4 26 23 47 17M82 183c37-13 51-41 76-46 24-5 45 13 68 21 29 10 39-4 59-12 23-10 44-13 73 9" stroke="#725b76" stroke-width="2"/>
<path d="M127 207h181m-202 27h230m-216 10h201m-185 11h119" stroke="#98788a" stroke-width="2"/>
</g></svg>`;
const Base=globalThis.HTMLElement??class {};
export class ProofFlip extends Base {
 #landmarks=normalizeProofLandmarks(sample);#selectedId='caption';#axis='long';#side='front';
 #axisControl;#landmarkControl;#button;#holder;#paper;#dot;#face;#status;#ghost=null;#animations=[];
 constructor(){
  super();
  const root=this.attachShadow({mode:'open'});
  root.innerHTML=`<style>${style}</style><section aria-label="Proof Flip"><div class="controls"><label>Turn axis<select><option value="long">Long edge · vertical axis</option><option value="short">Short edge · horizontal axis</option></select></label><label>Landmark<select></select></label></div><div class="desk" aria-hidden="true"><div class="holder"><div class="paper">${sketch}<span class="hinge"></span><span class="dot"></span><span class="face"></span></div></div></div><button type="button" aria-label="Flip proof"></button><output aria-label="Proof flip status" aria-live="polite"></output><p class="note">Coordinates are measured right and down from each viewed face’s upper-left corner.</p></section>`;
  const q=s=>root.querySelector(s);[this.#axisControl,this.#landmarkControl]=root.querySelectorAll('select');this.#button=q('button');this.#holder=q('.holder');this.#paper=q('.paper');this.#dot=q('.dot');this.#face=q('.face');this.#status=q('output');
  this.#axisControl.addEventListener('change',()=>{if(this.#axis===this.#axisControl.value)return;this.axis=this.#axisControl.value;this.#emit('axis');});
  this.#landmarkControl.addEventListener('change',()=>{if(this.#selectedId===this.#landmarkControl.value)return;this.selectedId=this.#landmarkControl.value;this.#emit('landmark');});
  this.#button.addEventListener('click',()=>this.#flip());this.#options();this.#draw();
 }
 connectedCallback(){for(const key of ['landmarks','axis','side','selectedId'])if(Object.hasOwn(this,key)){const value=this[key];delete this[key];this[key]=value;}}
 disconnectedCallback(){this.#stop();}
 get landmarks(){return this.#landmarks.map(item=>({...item}));}
 set landmarks(value){this.#stop();this.#landmarks=normalizeProofLandmarks(value);this.#selectedId=(this.#landmarks.find(item=>item.id===this.#selectedId)??this.#landmarks[0])?.id??null;this.#options();this.#draw();}
 get axis(){return this.#axis;}
 set axis(value){this.#stop();this.#axis=value==='short'?'short':'long';this.#draw();}
 get side(){return this.#side;}
 set side(value){this.#stop();this.#side=value==='back'?'back':'front';this.#draw();}
 get selectedId(){return this.#selectedId;}
 set selectedId(id){this.#stop();this.#selectedId=(this.#landmarks.find(item=>item.id===id)??this.#landmarks[0])?.id??null;this.#draw();}
 get value(){
  const item=projectProofLandmark(this.#landmarks.find(record=>record.id===this.#selectedId),this.#axis,this.#side);
  return Object.freeze({axis:this.#axis,side:this.#side,landmark:item?Object.freeze(item):null});
 }
 #options(){
  const records=this.#landmarks.length?this.#landmarks:[{id:'',label:'No landmarks available'}];
  this.#landmarkControl.replaceChildren(...records.map(entry=>{
   const option=this.ownerDocument.createElement('option');option.value=entry.id;option.textContent=entry.label;return option;
  }));
  this.#landmarkControl.disabled=!this.#landmarks.length;
 }
 #draw(){
  const item=this.value.landmark,isBack=this.#side==='back';
  this.#axisControl.value=this.#axis;this.#landmarkControl.value=this.#selectedId??'';
  this.#paper.dataset.side=this.#side;this.#paper.dataset.axis=this.#axis;this.#face.textContent=isBack?'BACK':'FRONT';
  this.#dot.hidden=!item;
  if(item){this.#dot.style.left=pct(item.x);this.#dot.style.top=pct(item.y);this.#dot.textContent=String(this.#landmarks.findIndex(record=>record.id===item.id)+1);}
  this.#button.textContent=isBack?'Show front':'Show back';
  this.#status.textContent=`${isBack?'Back':'Front'} view · ${this.#axis==='short'?'Short edge, horizontal axis':'Long edge, vertical axis'}. ${item?`${item.label}: X ${pct(item.x)}, Y ${pct(item.y)}.`:'No landmark selected.'}`;
 }
 #stop(){
  for(const animation of this.#animations)animation.cancel();
  this.#animations=[];this.#ghost?.remove();this.#ghost=null;
 }
 #flip(){
  this.#stop();
  const motion=typeof this.#paper.animate==='function'&&!this.ownerDocument.defaultView?.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(motion){this.#ghost=this.#paper.cloneNode(true);this.#ghost.classList.add('ghost');this.#holder.append(this.#ghost);}
  this.#side=this.#side==='front'?'back':'front';this.#draw();
  if(motion){
   const property=this.#axis==='short'?'rotateX':'rotateY',angle=this.#side==='back'?85:-85;
   const exiting=this.#ghost.animate([{transform:property+'(0deg)'},{transform:`${property}(${angle}deg)`,opacity:.6}],{duration:125,easing:'ease-in',fill:'forwards'});
   const entering=this.#paper.animate([{transform:`${property}(${-angle}deg)`,opacity:.55},{transform:property+'(0deg)',opacity:1}],{duration:150,delay:118,easing:'ease-out',fill:'backwards'});
   this.#animations=[exiting,entering];
   exiting.onfinish=()=>{this.#ghost?.remove();this.#ghost=null;};
   entering.onfinish=()=>{this.#animations=[];};
  }
  this.#emit('flip');
 }
 #emit(action){
  this.dispatchEvent(new CustomEvent('proofflipchange',{detail:Object.freeze({...this.value,action}),bubbles:true,composed:true}));
 }
}
if(globalThis.customElements&&!customElements.get('pw-proof-flip'))customElements.define('pw-proof-flip',ProofFlip);
