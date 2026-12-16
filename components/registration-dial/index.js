const range=Object.freeze({min:-12,max:12,step:1});
const axis=value=>Number.isFinite(value)?Math.min(range.max,Math.max(range.min,Math.round(value)))||0:0;
export function normalizeRegistrationOffset(value){return {x:axis(value?.x),y:axis(value?.y)};}
export function registrationOffsetAt(dx,dy,scale,start={x:0,y:0}){
  const initial=normalizeRegistrationOffset(start);
  if(![dx,dy,scale].every(Number.isFinite)||scale<=0)return initial;
  return normalizeRegistrationOffset({x:initial.x+dx/scale,y:initial.y+dy/scale});
}
const equal=(a,b)=>a.x===b.x&&a.y===b.y;
const signed=n=>n>0?'+'+n:String(n);
const Base=globalThis.HTMLElement??class {};
const style=`
:host{color:#233e59;display:block;font:1rem/1.45 system-ui,sans-serif}
*{box-sizing:border-box}
section{border:1px solid #a79f8c;background:#eee6d4;padding:clamp(.72rem,2.6vw,1.4rem)}
.plate{position:relative;width:100%;aspect-ratio:1.68;min-height:170px;background-color:#f7efd9;background-image:radial-gradient(#bdac88 .6px,transparent .6px);background-size:13px 13px;border:1px solid #b6a788;overflow:hidden}
svg{display:block;width:100%;height:100%}
.drag-area{position:absolute;width:44%;height:76%;top:12%;left:28%;touch-action:none;cursor:grab}
.drag-area[data-active]{cursor:grabbing}
.layer{transform:translate(var(--x,0px),var(--y,0px))}
.plate[data-settle] .layer{transition:transform 160ms ease-out}
.caption{font-size:.78rem;color:#5f5363;margin:.5rem 0 .75rem}
.grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:.7rem}
label{display:grid;gap:.3rem;font-size:.9rem;font-weight:650}
input,button{min-height:44px;min-width:0;font:inherit;color:inherit;border:1px solid #8b7b73;border-radius:3px;background:#fbf2df;padding:.4rem .55rem}
:focus-visible{outline:2px solid #224f78;outline-offset:2px}
input[aria-invalid=true]{border:2px solid #8e453b}
.actions{display:flex;flex-wrap:wrap;gap:.44rem;margin-top:.9rem}
button:not([aria-disabled=true]){cursor:pointer}
button[aria-disabled=true]{opacity:.58}
.readout{font:700 .8rem/1.4 monospace;margin:.8rem 0 .3rem}
output{display:block;color:#783f37;font-size:.88rem;min-height:1.4em}
@media(prefers-reduced-motion:reduce){.plate[data-settle] .layer{transition:none}}
`;
const plate=`<svg viewBox="0 0 480 286" aria-hidden="true">
<rect x="20" y="17" width="440" height="252" fill="none" stroke="#aa9774"/>
<path d="M31 145h418M240 28v230" fill="none" stroke="#c4b294" stroke-dasharray="3 5"/>
<g stroke="#294b78" fill="none" stroke-width="1.3"><path d="M43 40h26m-13-13v26m354-13h26m-13-13v26M43 246h26m-13-13v26m354-13h26m-13-13v26"/><circle cx="56" cy="40" r="6"/><circle cx="423" cy="40" r="6"/><circle cx="56" cy="246" r="6"/><circle cx="423" cy="246" r="6"/></g>
<g fill="#294b78" font-family="monospace" font-size="11" letter-spacing="1.3"><text x="80" y="43">BASE / COBALT</text><text x="80" y="250">PLATE R-07</text></g>
<text x="400" y="250" text-anchor="end" font-family="monospace" font-size="11" letter-spacing="1.3" fill="#8b473e">OVERPRINT / CORAL</text>
<g fill="none" stroke="#284e81" stroke-width="2"><rect x="163" y="78" width="154" height="130"/><circle cx="240" cy="143" r="38"/><path d="M224 143h32m-16-16v32m-59-46V95h19m80 0h19v18m-118 60v18h19m80 0h19v-18"/></g>
<g class="layer" fill="none" stroke="#a65443" stroke-width="2"><rect x="163" y="78" width="154" height="130"/><circle cx="240" cy="143" r="38"/><path d="M228 143h24m-12-12v24m-59-42V95h19m80 0h19v18m-118 60v18h19m80 0h19v-18"/><circle cx="240" cy="143" r="7" fill="#c17a59" fill-opacity=".24"/></g>
</svg>`;
export class RegistrationDial extends Base {
 #value={x:0,y:0};#draft={x:0,y:0};#valid=true;#drag=null;
 #plate;#layer;#surface;#inputs;#apply;#cancelButton;#reset;#readout;#status;
 constructor(){
  super();
  const root=this.attachShadow({mode:'open'});
  root.innerHTML=`<style>${style}</style><section aria-label="Registration Dial"><div class="plate">${plate}<div class="drag-area" aria-hidden="true"></div></div><p class="caption">Drag the center of the coral plate, or enter signed offsets. All values are local to this proof.</p><form><div class="grid"><label>Horizontal offset<input type="number" min="-12" max="12" step="1" required></label><label>Vertical offset<input type="number" min="-12" max="12" step="1" required></label></div><div class="actions"><button type="submit">Apply alignment</button><button type="button">Cancel preview</button><button type="button">Reset to zero</button></div></form><p class="readout"></p><output aria-label="Registration status" aria-live="polite"></output></section>`;
  const q=s=>root.querySelector(s);
  this.#plate=q('.plate');this.#layer=q('.layer');this.#surface=q('.drag-area');this.#inputs=[...root.querySelectorAll('input')];[this.#apply,this.#cancelButton,this.#reset]=root.querySelectorAll('button');
  this.#readout=q('.readout');this.#status=q('output');
  for(const input of this.#inputs)input.addEventListener('input',()=>this.#edit());
  q('form').addEventListener('submit',event=>{event.preventDefault();if(this.#valid&&!this.#drag)this.#commit(this.#draft,'apply');});
  this.#cancelButton.addEventListener('click',()=>this.#cancel());
  this.#reset.addEventListener('click',()=>this.#commit({x:0,y:0},'reset'));
  this.#surface.addEventListener('pointerdown',e=>this.#start(e));
  this.#surface.addEventListener('pointermove',e=>this.#move(e));
  this.#surface.addEventListener('pointerup',e=>{if(this.#drag?.id===e.pointerId){this.#move(e);this.#release();this.#draw(true,'Preview adjusted. Apply alignment to keep it.');}});
  for(const name of ['pointercancel','lostpointercapture'])this.#surface.addEventListener(name,e=>{if(this.#drag?.id===e.pointerId)this.#cancelGesture();});
  root.addEventListener('keydown',e=>{if(e.key==='Escape'&&(this.#drag||!equal(this.#draft,this.#value)||!this.#valid)){e.preventDefault();this.#drag?this.#cancelGesture():this.#cancel();}});
  this.#draw(true,'Offsets ready.');this.#syncInputs();
 }
 connectedCallback(){
  if(Object.hasOwn(this,'offset')){const value=this.offset;delete this.offset;this.offset=value;}
  this.ownerDocument.defaultView?.addEventListener('keydown',this.#escape);
  this.ownerDocument.defaultView?.addEventListener('blur',this.#blur);
 }
 disconnectedCallback(){
  this.ownerDocument.defaultView?.removeEventListener('keydown',this.#escape);
  this.ownerDocument.defaultView?.removeEventListener('blur',this.#blur);
  if(this.#drag)this.#cancelGesture();
 }
 #escape=e=>{if(e.key==='Escape'&&this.#drag){e.preventDefault();this.#cancelGesture();}};
 #blur=()=>{if(this.#drag)this.#cancelGesture();};
 get range(){return range;}
 get value(){return Object.freeze({...this.#value});}
 get preview(){return Object.freeze({...this.#draft});}
 get offset(){return this.value;}
 set offset(value){this.#release();this.#value=normalizeRegistrationOffset(value);this.#draft={...this.#value};this.#syncInputs();this.#draw(true,'Offsets ready.');}
 #syncInputs(){
  this.#inputs[0].value=String(this.#draft.x);this.#inputs[1].value=String(this.#draft.y);
  this.#valid=true;for(const i of this.#inputs)i.removeAttribute('aria-invalid');
 }
 #edit(){
  if(this.#drag)this.#release();
  this.#valid=this.#inputs.every(i=>i.validity.valid);
  for(const i of this.#inputs)i.setAttribute('aria-invalid',String(!i.validity.valid));
  if(this.#valid)this.#draft={x:this.#inputs[0].valueAsNumber,y:this.#inputs[1].valueAsNumber};
  this.#draw(true,this.#valid?'Preview adjusted. Apply alignment to keep it.':'Enter whole offsets from -12 to +12 on both axes.');
 }
 #draw(settle,message){
  this.#plate.toggleAttribute('data-settle',settle);
  this.#layer.style.setProperty('--x',`${this.#draft.x*3.4}px`);this.#layer.style.setProperty('--y',`${this.#draft.y*3.4}px`);
  const dirty=!equal(this.#draft,this.#value);
  this.#apply.setAttribute('aria-disabled',String(!this.#valid||!dirty||!!this.#drag));
  this.#cancelButton.setAttribute('aria-disabled',String(this.#valid&&!dirty&&!this.#drag));
  this.#reset.setAttribute('aria-disabled',String(this.#valid&&!dirty&&equal(this.#value,{x:0,y:0})));
  this.#readout.textContent=`Applied X ${signed(this.#value.x)} · Y ${signed(this.#value.y)} / Preview X ${signed(this.#draft.x)} · Y ${signed(this.#draft.y)}`;
  if(message!==undefined)this.#status.textContent=message;
 }
 #start(e){
  if(!e.isPrimary||e.button!==0||this.#drag)return;
  e.preventDefault();
  try{this.#surface.setPointerCapture(e.pointerId);}catch{return;}
  const svg=this.#plate.querySelector('svg').getBoundingClientRect();
  this.#drag={id:e.pointerId,x:e.clientX,y:e.clientY,initial:{...this.#draft},scale:Math.min(svg.width/480,svg.height/286)*3.4};
  this.#surface.setAttribute('data-active','');this.#syncInputs();this.#draw(false);
 }
 #move(e){
  const g=this.#drag;if(!g||e.pointerId!==g.id)return;
  const next=registrationOffsetAt(e.clientX-g.x,e.clientY-g.y,g.scale,g.initial);
  if(equal(next,this.#draft))return;
  this.#draft=next;this.#syncInputs();this.#draw(false);
 }
 #release(){
  const id=this.#drag?.id;this.#drag=null;this.#surface.removeAttribute('data-active');
  if(id!==undefined&&this.#surface.hasPointerCapture(id))this.#surface.releasePointerCapture(id);
 }
 #cancelGesture(){
  const initial=this.#drag?.initial;this.#release();
  if(initial)this.#draft=initial;
  this.#syncInputs();this.#draw(true,'Drag canceled. Starting preview restored.');
 }
 #cancel(){
  if(!this.#drag&&this.#valid&&equal(this.#draft,this.#value))return;
  this.#release();this.#draft={...this.#value};this.#syncInputs();this.#draw(true,'Preview canceled. Applied alignment unchanged.');
 }
 #commit(next,action){
  const changed=!equal(this.#value,next);
  if(!changed&&action==='apply')return;
  this.#release();this.#value={...next};this.#draft={...next};
  this.#syncInputs();this.#draw(true,action==='reset'?'Alignment reset to zero.':'Alignment applied.');
  if(changed)this.dispatchEvent(new CustomEvent('registrationdialchange',{bubbles:true,composed:true,detail:Object.freeze({...this.#value,action})}));
 }
}
if(globalThis.customElements&&!customElements.get('pw-registration-dial'))customElements.define('pw-registration-dial',RegistrationDial);
