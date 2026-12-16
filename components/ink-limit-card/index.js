const keys=['cyan','magenta','yellow','key'];
const initial={cyan:80,magenta:68,yellow:55,key:44};
const bounded=(value,max,fallback=0)=>Number.isFinite(value)?Math.max(0,Math.min(max,Math.round(value))):fallback;
export function normalizeInkChannels(channels){
 return Object.fromEntries(keys.map(key=>[key,bounded(channels?.[key],100)]));
}
export function normalizeInkCap(value){return bounded(value,400,280);}
export function summarizeInkCoverage(channels,limit=280){
 const cap=normalizeInkCap(limit), normalized=normalizeInkChannels(channels);
 const total=keys.reduce((sum,key)=>sum+normalized[key],0),delta=total-cap;
 return {total,cap,delta,status:delta<0?'below':delta>0?'above':'at'};
}
const same=(a,b)=>keys.every(key=>a[key]===b[key]);
const style=`
:host{display:block;color:#352d31;font:1rem/1.45 system-ui,sans-serif}
*{box-sizing:border-box}
section{background:#f1e7d6;border:1px solid #b5a28e;padding:clamp(.75rem,2.8vw,1.45rem)}
h3{font:500 1.3rem Georgia,serif;margin:0 0 .42rem;color:#3b302c}
.facts{display:flex;gap:.35rem 1rem;justify-content:space-between;align-items:baseline;flex-wrap:wrap;margin:0}
.total{font:500 clamp(1.55rem,5vw,2.35rem) Georgia,serif}
.cap-copy{margin:0;font:700 .78rem/1.4 monospace;color:#634b3e}
.meter{position:relative;padding:0 0 .15rem;margin:.6rem 0 0}
.track{display:flex;height:2.4rem;border:1px solid #6e5a4e;background:#faf3e4;overflow:hidden}
.ink{flex:none;width:var(--fill,0%);display:grid;place-items:center;overflow:hidden;border-inline-end:1px solid #f5ebd6;transition:width 170ms ease-out;font:700 .76rem monospace}
.ink[data-empty]{border:0}
.cyan{background:#4e8ca2;color:#102c3d}
.magenta{background:#a65e80;color:#261726}
.yellow{background:#ddb54b;color:#49370c}
.key{background:#41373c;color:#fff3e3}
.cap-tick{position:absolute;top:-.28rem;bottom:-.1rem;left:var(--cap,70%);width:2px;background:#2f2529;transform:translateX(-50%);box-shadow:1px 0 #fdf5df;pointer-events:none}
.scale{margin:0 0 .55rem;display:flex;justify-content:space-between;gap:.45rem;color:#685047;font:700 .72rem monospace}
.summary{min-height:1.35em;margin:.25rem 0 .8rem;color:#5d453d;font-size:.9rem}
fieldset{border:0;padding:0;margin:0;min-width:0}
legend{font-size:.88rem;font-weight:750;margin-bottom:.35rem;padding:0}
.grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:.5rem}
label{display:grid;gap:.22rem;font-size:.86rem;font-weight:650;min-width:0}
label::before{content:'';height:4px;margin-bottom:.1rem;background:var(--sample);width:100%}
label:nth-child(1){--sample:#4e8ca2}label:nth-child(2){--sample:#a65e80}label:nth-child(3){--sample:#ddb54b}label:nth-child(4){--sample:#41373c}
input,button{min-height:44px;padding:.42rem .54rem;font:inherit;color:inherit;background:#fffaed;border:1px solid #9b8172;border-radius:3px;min-width:0}
input{width:100%}input[aria-invalid=true]{border:2px solid #904b3c}
:focus-visible{outline:2px solid #5a4271;outline-offset:2px}
.actions{display:flex;flex-wrap:wrap;gap:.45rem;margin-top:.75rem}
button:not([aria-disabled=true]){cursor:pointer}button[aria-disabled=true]{opacity:.58}
.note{color:#635347;margin:.7rem 0 0;font-size:.8rem}
@media(max-width:440px){.grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(prefers-reduced-motion:reduce){.ink{transition:none}}
`;
const Base=globalThis.HTMLElement??class {};
export class InkLimitCard extends Base {
 #channels={...initial};#draft={...initial};#cap=280;#valid=true;#inputs;#inks;#meter;#total;#capText;#status;#apply;#cancelButton;
 constructor(){
  super();
  const root=this.attachShadow({mode:'open'});
  root.innerHTML=`<style>${style}</style><section aria-label="Ink Limit Card"><h3>Coverage proof</h3><div class="facts"><p class="total"></p><p class="cap-copy"></p></div><div class="meter" aria-hidden="true"><div class="track"><span class="ink cyan">C</span><span class="ink magenta">M</span><span class="ink yellow">Y</span><span class="ink key">K</span></div><div class="cap-tick"></div></div><p class="scale" aria-hidden="true"><span>0%</span><span>Total possible coverage</span><span>400%</span></p><output class="summary" aria-live="polite" aria-label="Ink limit status"></output><form><fieldset><legend>Channel coverage (%)</legend><div class="grid"><label>Cyan<input name="cyan" type="number" min="0" max="100" step="1" required></label><label>Magenta<input name="magenta" type="number" min="0" max="100" step="1" required></label><label>Yellow<input name="yellow" type="number" min="0" max="100" step="1" required></label><label>Key (black)<input name="key" type="number" min="0" max="100" step="1" required></label></div></fieldset><div class="actions"><button type="submit">Apply coverage</button><button type="button">Cancel preview</button></div></form><p class="note">Illustrates ink coverage only. It does not predict printed colour or recommend a press limit.</p></section>`;
  const q=s=>root.querySelector(s);
  this.#meter=q('.meter');this.#inks=[...root.querySelectorAll('.ink')];this.#total=q('.total');this.#capText=q('.cap-copy');this.#status=q('output');this.#inputs=[...root.querySelectorAll('input')];[this.#apply,this.#cancelButton]=root.querySelectorAll('button');
  for(const input of this.#inputs)input.addEventListener('input',()=>this.#edit());
  q('form').addEventListener('submit',e=>{e.preventDefault();this.#commit();});
  this.#cancelButton.addEventListener('click',()=>this.#cancel());
  root.addEventListener('keydown',e=>{if(e.key==='Escape'&&(!this.#valid||!same(this.#channels,this.#draft))){e.preventDefault();this.#cancel();}});
  this.#syncInputs();this.#draw();
 }
 connectedCallback(){for(const key of ['channels','cap'])if(Object.hasOwn(this,key)){const value=this[key];delete this[key];this[key]=value;}}
 get channels(){return this.value;}
 set channels(value){this.#channels=normalizeInkChannels(value);this.#draft={...this.#channels};this.#syncInputs();this.#draw();}
 get cap(){return this.#cap;}
 set cap(value){this.#cap=normalizeInkCap(value);this.#draw();}
 get value(){return Object.freeze({...this.#channels});}
 get preview(){return Object.freeze({...this.#draft});}
 get summary(){return Object.freeze(summarizeInkCoverage(this.#draft,this.#cap));}
 #syncInputs(){
  this.#valid=true;
  for(const input of this.#inputs){input.value=String(this.#draft[input.name]);input.removeAttribute('aria-invalid');}
 }
 #edit(){
  this.#valid=this.#inputs.every(input=>input.validity.valid);
  for(const input of this.#inputs)input.setAttribute('aria-invalid',String(!input.validity.valid));
  if(this.#valid)this.#draft=Object.fromEntries(this.#inputs.map(input=>[input.name,input.valueAsNumber]));
  this.#draw();
 }
 #draw(){
  const summary=this.summary,dirty=!same(this.#channels,this.#draft);
  this.#total.textContent=`${summary.total}% total`;
  this.#capText.textContent=`Cap: ${summary.cap}%`;
  this.#meter.style.setProperty('--cap',`${summary.cap/4}%`);
  for(const [i,key] of keys.entries()){
   this.#inks[i].style.setProperty('--fill',`${this.#draft[key]/4}%`);
   this.#inks[i].toggleAttribute('data-empty',!this.#draft[key]);
  }
  const detail=summary.status==='at'?'At cap.':`${Math.abs(summary.delta)} percentage points ${summary.status} cap.`;
  const applied=summarizeInkCoverage(this.#channels,this.#cap).total;
  const update=this.#valid?`Preview ${summary.total}%. ${detail} Applied ${applied}%.`:'Enter whole percentages from 0 to 100 for each channel. The last valid preview remains shown.';
  if(this.#status.textContent!==update)this.#status.textContent=update;
  this.#apply.setAttribute('aria-disabled',String(!this.#valid||!dirty));
  this.#cancelButton.setAttribute('aria-disabled',String(this.#valid&&!dirty));
 }
 #cancel(){if(this.#valid&&same(this.#channels,this.#draft))return;this.#draft={...this.#channels};this.#syncInputs();this.#draw();}
 #commit(){
  if(!this.#valid||same(this.#channels,this.#draft))return;
  this.#channels={...this.#draft};this.#draw();
  this.dispatchEvent(new CustomEvent('inklimitcardchange',{detail:Object.freeze({...this.value,...this.summary}),bubbles:true,composed:true}));
 }
}
if(globalThis.customElements&&!customElements.get('pw-ink-limit-card'))customElements.define('pw-ink-limit-card',InkLimitCard);
