const range=Object.freeze({min:0,max:24,step:1});
export const normalizeTrimMargin=value=>Number.isFinite(value)?Math.max(0,Math.min(24,Math.round(value))):10;
export function normalizeTrimMarkers(markers) {
 const ids=new Set(),text=(value,limit)=>typeof value==='string'?value.trim().slice(0,limit):'';
 return (Array.isArray(markers)?markers.slice(0,32):[]).flatMap(item=>{
  const id=text(item?.id,96),label=text(item?.label,160),x=item?.x,y=item?.y;
  if(!id||!label||ids.has(id)||![x,y].every(n=>Number.isFinite(n)&&n>=0&&n<=100))return [];
  ids.add(id);
  return [{id,label,x,y}];
 });
}
export function classifyTrimMarkers(markers,margin=10) {
 const low=normalizeTrimMargin(margin),high=100-low;
 return normalizeTrimMarkers(markers).map(marker=>({...marker,status:marker.x>=low&&marker.x<=high&&marker.y>=low&&marker.y<=high?'safe':'at-risk'}));
}
const style=`
:host{display:block;color:#233c4d;font:1rem/1.45 system-ui,sans-serif}
*{box-sizing:border-box}
section{padding:clamp(.7rem,2.5vw,1.5rem);background:#edf0e8;border:1px solid #9faca5}
.proof{position:relative;aspect-ratio:1.42;border:1px solid #8c9c9d;background:#f8f3e4}
.proof svg{display:block;width:100%;height:100%}
.guides{--inset:10%;position:absolute;inset:var(--inset);border:1.5px dashed #32647a;pointer-events:none}
.proof[data-settle] .guides{transition:inset 170ms ease-out}
.guides i{position:absolute;width:clamp(.55rem,2.45vw,1.35rem);height:clamp(.55rem,2.45vw,1.35rem);border:3px solid #9b630e}
.guides i:nth-child(1){top:-2px;left:-2px;border-right:0;border-bottom:0}
.guides i:nth-child(2){top:-2px;right:-2px;border-left:0;border-bottom:0}
.guides i:nth-child(3){bottom:-2px;left:-2px;border-right:0;border-top:0}
.guides i:nth-child(4){bottom:-2px;right:-2px;border-left:0;border-top:0}
.marks{position:absolute;inset:0;pointer-events:none}
.mark{position:absolute;display:grid;place-items:center;transform:translate(-50%,-50%);background:#fdf5de;color:#254759;border:1.5px solid #32647a;width:1.35em;height:1.35em;border-radius:100%;font:700 .8rem monospace}
.mark[data-risk]{background:#f6dfa6;color:#52300e;border-color:#8d5b13;border-radius:2px}
.control{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:.35rem .7rem;margin:.8rem 0 .1rem}
label{font-weight:700}
input{grid-column:1/-1;width:100%;margin:0;min-height:44px;accent-color:#33667d}
input:focus-visible,button:focus-visible{outline:2px solid #205d77;outline-offset:2px}
.actions{display:flex;flex-wrap:wrap;gap:.45rem}
button{min-height:44px;padding:.35rem .6rem;color:#263c4b;background:#fff8e6;border:1px solid #849697;border-radius:3px;font:inherit}
button[aria-disabled=true]{opacity:.56}button:not([aria-disabled=true]){cursor:pointer}
output{display:block;margin:.7rem 0;color:#384c55;font-size:.9rem}
h3{margin:.7rem 0 .35rem;font-size:.95rem}
ol{margin:0;padding:0;list-style:none;display:grid;gap:.35rem}
li{display:grid;grid-template-columns:2.1em minmax(0,1fr) auto;gap:.35em;align-items:baseline;border-bottom:1px solid #c6cec6;padding:.25rem;overflow-wrap:anywhere}
li .key{font:700 .8rem monospace;color:#42677b}
li strong{font-size:.8rem;color:#28586a}li[data-risk] strong{color:#6d470b}
.empty{margin:.25rem 0}
[hidden]{display:none!important}
@media(prefers-reduced-motion:reduce){.proof[data-settle] .guides{transition:none}}
`;
const paper=`<svg viewBox="0 0 450 317" preserveAspectRatio="none" aria-hidden="true"><defs><pattern id="grid" width="18" height="18" patternUnits="userSpaceOnUse"><path d="M18 0H0v18" stroke="#b1c2bf" opacity=".55" stroke-width=".7" fill="none"/></pattern></defs>
<path d="M0 0h450v317H0z" fill="url(#grid)"/>
<path d="M18 21h415M18 293h415" stroke="#b6b59f"/>
<text x="29" y="46" font-family="monospace" letter-spacing="3.5" font-size="13" fill="#477287">COASTAL FIELD STUDIES</text>
<path d="M57 62h336" stroke="#87a5ad" stroke-width="1.3"/>
<text x="225" y="101" text-anchor="middle" font-family="Georgia,serif" font-size="32" fill="#365e74">Headland trails</text>
<g fill="none" stroke="#467285" stroke-width="1.6">
<path d="M72 237c19-15 27-28 41-38s26-8 37-22c10-12 32 3 46-12 12-12 23-33 38-36 12-2 24 12 31 12 16 1 28-14 39-9s23 19 33 13 21-14 40-3"/>
<path d="M74 245c41-16 39-27 69-34s35-26 52-22 38-13 49-15c16-3 28 7 47 2 9-3 17-15 31-12 10 2 23 17 47-1"/>
<path d="M77 253c33-8 45-20 70-23 16-2 29-15 48-15 15 0 32-11 48-12 24-2 36 9 58 4s41-19 68-14m-287 69c21-2 42-13 64-13 20 0 34-11 53-11 30 0 35-15 60-15 17 1 27 11 51 5 17-4 32-11 52-9"/>
</g><path d="M272 152c0-15 11-26 26-26s25 10 25 22" stroke="#a77323" stroke-width="1.2" fill="none"/>
<text x="30" y="284" font-family="monospace" font-size="11" fill="#416479">FOLIO 04</text><path d="M409 142h19m-9-9v18" stroke="#a16c1a"/>
</svg>`;
const Base=globalThis.HTMLElement??class {};
export class TrimGauge extends Base {
 #markers=[];#margin=10;#preview=10;#input;#guides;#proof;#marks;#list;#empty;#status;#readout;#buttons;
 constructor(){
  super();
  const root=this.attachShadow({mode:'open'});
  root.innerHTML=`<style>${style}</style><section aria-label="Trim Gauge"><div class="proof">${paper}<div class="guides"><i></i><i></i><i></i><i></i></div><div class="marks" aria-hidden="true"></div></div><div class="control"><label for="margin">Safe margin</label><span class="readout" aria-hidden="true"></span><input id="margin" type="range" min="0" max="24" step="1" value="10"></div><div class="actions"><button type="button">Apply margin</button><button type="button">Cancel preview</button></div><output aria-live="polite" aria-label="Trim gauge status"></output><div role="region" aria-label="Artwork marker review"><h3>Artwork markers</h3><ol></ol><p class="empty">No artwork markers supplied.</p></div></section>`;
  const q=s=>root.querySelector(s);
  this.#input=q('input');this.#guides=q('.guides');this.#proof=q('.proof');this.#marks=q('.marks');this.#list=q('ol');this.#empty=q('.empty');this.#status=q('output');this.#readout=q('.readout');this.#buttons=[...root.querySelectorAll('button')];
  this.#input.addEventListener('input',()=>{this.#preview=normalizeTrimMargin(this.#input.valueAsNumber);this.#draw(false);});
  this.#buttons[0].addEventListener('click',()=>this.#apply());
  this.#buttons[1].addEventListener('click',()=>this.#cancel());
  root.addEventListener('keydown',event=>{if(event.key==='Escape'&&this.#preview!==this.#margin){event.preventDefault();this.#cancel();}});
  this.#draw(true,true);
 }
 connectedCallback(){for(const key of ['markers','margin'])if(Object.hasOwn(this,key)){const value=this[key];delete this[key];this[key]=value;}}
 get range(){return range;}
 get value(){return Object.freeze({margin:this.#margin});}
 get margin(){return this.#margin;}
 set margin(value){this.#margin=normalizeTrimMargin(value);this.#preview=this.#margin;this.#draw(true);}
 get previewMargin(){return this.#preview;}
 get markers(){return this.#markers.map(marker=>({...marker}));}
 set markers(value){this.#markers=normalizeTrimMarkers(value);this.#draw(true,true);}
 #apply(){
  if(this.#preview===this.#margin)return;
  this.#margin=this.#preview;this.#draw(true);
  this.dispatchEvent(new CustomEvent('trimgaugechange',{detail:this.value,bubbles:true,composed:true}));
 }
 #cancel(){
  if(this.#preview===this.#margin)return;
  this.#preview=this.#margin;this.#draw(true);
 }
 #draw(settle,rebuild=false){
  const inspected=classifyTrimMarkers(this.#markers,this.#preview);
  if(rebuild){
   const dots=[],rows=[],doc=this.ownerDocument;
   inspected.forEach((marker,i)=>{
    const dot=doc.createElement('span');dot.className='mark';dot.textContent=String(i+1);
    dot.style.left=`${marker.x}%`;dot.style.top=`${marker.y}%`;dots.push(dot);
    const row=doc.createElement('li');row.dataset.markerId=marker.id;
    const key=doc.createElement('span');key.className='key';key.textContent=String(i+1).padStart(2,'0');
    const label=doc.createElement('span');label.textContent=marker.label;
    const status=doc.createElement('strong');row.append(key,label,status);rows.push(row);
   });
   this.#marks.replaceChildren(...dots);this.#list.replaceChildren(...rows);
  }
  let atRisk=0;
  inspected.forEach((marker,i)=>{
   const risk=marker.status==='at-risk';
   if(risk)atRisk++;
   const row=this.#list.children[i];row.toggleAttribute('data-risk',risk);
   row.lastElementChild.textContent=risk?'At risk':'Safe';
   this.#marks.children[i].toggleAttribute('data-risk',risk);
  });
  this.#empty.hidden=inspected.length>0;
  this.#proof.toggleAttribute('data-settle',settle);
  this.#guides.style.setProperty('--inset',`${this.#preview}%`);
  this.#input.value=String(this.#preview);this.#input.setAttribute('aria-valuetext',`${this.#preview} percent`);
  this.#readout.textContent=`${this.#preview}%`;
  this.#buttons.forEach(button=>button.setAttribute('aria-disabled',String(this.#preview===this.#margin)));
  const message=`Applied ${this.#margin}%. Preview ${this.#preview}%. ${atRisk} of ${inspected.length} markers at risk.`;
  if(message!==this.#status.textContent)this.#status.textContent=message;
 }
}
if(globalThis.customElements&&!customElements.get('pw-trim-gauge'))customElements.define('pw-trim-gauge',TrimGauge);
