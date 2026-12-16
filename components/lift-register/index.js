export function peelProgress(dx,dy,threshold=42) {
  if (![dx,dy,threshold].every(Number.isFinite)||threshold<=0) return 0;
  return Math.max(0,Math.min(1,(dy*.83-dx*.55)/threshold));
}
export function dockingHit(x,y,rect) {
  return !!rect && [x,y,rect.left,rect.top,rect.right,rect.bottom].every(Number.isFinite)
    && rect.right>rect.left && rect.bottom>rect.top && x>=rect.left && x<=rect.right && y>=rect.top && y<=rect.bottom;
}
const css=`
:host{display:block;color:#35283a;font:1rem/1.45 system-ui,sans-serif}
*,*::after{box-sizing:border-box}
section{--line:#b8a68f;--rust:#873b32;padding:clamp(.7rem,2.6vw,1.5rem);border:1px solid #ac968a;background:#eee2d3;border-radius:5px}
.stage{position:relative;isolation:isolate;display:grid;grid-template-columns:1fr 1fr;gap:clamp(.5rem,3vw,1.5rem);padding:clamp(.7rem,3vw,1.4rem);background:#f5edde;border:1px solid var(--line)}
.stage::before{content:'';pointer-events:none;position:absolute;inset:5px;border:1px solid #dac9b4}
.unit{min-width:0;position:relative;margin:0}
.label{margin:0 0 .55rem;font:700 .73rem/1.25 monospace;letter-spacing:.09em;text-transform:uppercase;color:#654c62}
.unit:last-of-type .label{color:var(--rust)}
.pad{position:relative;aspect-ratio:1.52;min-height:94px;border:1px solid #b5a087;background-color:#e8d9be;background-image:repeating-linear-gradient(94deg,transparent 0 9px,#ddc8ab 10px,transparent 11px);display:grid;place-items:center}
.pad::after{content:'';pointer-events:none;position:absolute;inset:-4px;border:1px solid #a48582;clip-path:polygon(0 0,12% 0,12% 1px,88% 1px,88% 0,100% 0,100% 100%,88% 100%,88% calc(100% - 1px),12% calc(100% - 1px),12% 100%,0 100%)}
.dock{background-color:#f1e4ce;background-image:radial-gradient(#bb9c87 .65px,transparent .65px);background-size:10px 10px}
.dock[data-hover]{outline:2px solid #873b32;outline-offset:3px}
.pad small{padding:.25rem;font:700 .64rem monospace;letter-spacing:.06em;text-align:center;color:#6d4e54}
.caption{margin:.63rem 0 0;color:#624d5b;font-size:.8rem;overflow-wrap:anywhere}
.seal{--dx:0px;--dy:0px;--tilt:0deg;z-index:2;position:absolute;left:0;top:0;width:100%;height:100%;display:block;cursor:grab;touch-action:none;user-select:none;transform:translate3d(var(--dx),var(--dy),0) rotate(var(--tilt));filter:drop-shadow(0 3px 2px #4b304c42)}
.seal svg{display:block;width:100%;height:100%;overflow:visible}
.seal .paper-face{clip-path:polygon(0 0,var(--cutx,100%) 0,100% var(--cuty,0%),100% 100%,0 100%)}
.seal .fold{display:none}
.seal[data-peeling] .fold{display:block}
.seal[data-captured]{cursor:grabbing}
.seal[data-captured],.stage[data-phase=lifted] .seal{filter:drop-shadow(0 10px 5px #4b304c55)}
.seal[data-parked]{cursor:default;touch-action:auto;pointer-events:none}
.seal[data-settle]{transition:transform 210ms cubic-bezier(.19,.78,.37,1),filter 200ms}
.dock .check{position:absolute;right:-.35rem;top:-.44rem;z-index:3;width:1.3rem;height:1.3rem;border:1px solid #8d6040;border-radius:100%;display:grid;place-items:center;background:#e7b862;color:#55362a;font:700 .88rem system-ui}
.tools{display:flex;flex-wrap:wrap;gap:.45rem;margin-top:.85rem}
button{min-height:44px;padding:.35rem .65rem;border:1px solid #9f7c77;background:#f9f0e4;color:#4b303c;font:inherit;border-radius:3px}
button[aria-disabled=true]{opacity:.52}button:not([aria-disabled=true]){cursor:pointer}button:focus-visible{outline:2px solid #724454;outline-offset:2px}
output{display:block;color:#6c3540;margin-top:.56rem;min-height:1.45em}
[hidden]{display:none!important}
@media(max-width:430px){.stage{padding:.65rem;gap:.65rem}.label{min-height:2.05em}.caption{font-size:.72rem}}
@media(prefers-reduced-motion:reduce){.seal[data-settle]{transition:none}.seal{filter:none}}
`;
const art=`<svg viewBox="0 0 238 158" preserveAspectRatio="none" aria-hidden="true">
 <g class="paper-face">
 <path d="M11 2h201l24 22v122l-13 11H11L2 147V13z" fill="#a891b4" stroke="#665273" stroke-width="2"/>
 <path d="M11 1h201l24 21v119l-13 12H11L2 143V12z" fill="#d1c2d8" stroke="#6c5778" stroke-width="2"/>
 <path d="M13 9h195l18 17v112l-8 7H16l-6-6V14z" fill="none" stroke="#957da0"/>
 <path d="M19 20h20v21H19z" fill="#e7b862" stroke="#957344"/>
 <path d="M22 30h14m-7-7v14" stroke="#734b38"/>
 <text class="stamp-id" x="49" y="34" fill="#5e4c6a" font-family="monospace" font-size="14"></text>
 <g fill="#322639" font-family="Georgia,serif" font-size="29"><text x="18" y="74">Inspection</text><text x="18" y="107">Seal</text></g>
 <path d="M149 123v-22m6 22v-29m6 29v-16m6 16v-32m7 32v-23m8 23v-31m5 31v-19m5 19v-32m6 32v-22m6 22v-16m6 16v-27m6 27v-34" stroke="#695375" stroke-width="2"/>
 <text x="19" y="134" fill="#873b32" font-family="monospace" font-size="13">VERIFY · TRANSFER</text>
 </g><g class="fold"><path class="fold-shadow" fill="#9b778d"/><path class="under" fill="#efe1d6" stroke="#806789" stroke-width="1.5"/><path class="facet" fill="#ba9dc1"/><path class="crease" stroke="#fbefdd" stroke-width="2" fill="none"/></g></svg>`;
const Base=globalThis.HTMLElement??class {};
export class LiftRegister extends Base {
  #sealId='P-042';#state='available';#phase='available';#drag=null;
  #stage;#seal;#dock;#liner;#announce;#check;#targetText;#buttons;#lastRect;
  constructor(){
    super();
    const root=this.attachShadow({mode:'open'});
    root.innerHTML=`<style>${css}</style><section aria-label="Lift Register"><p>Peel the corner diagonally, then carry the seal to the register.</p><div class="stage" data-phase="available"><div class="unit"><p class="label">01 / Liner</p><div class="pad liner"><small>RELEASE LINER</small><div class="seal" aria-hidden="true">${art}</div></div><p class="caption">Matte inspection seal</p></div><div class="unit"><p class="label">02 / Proof checked</p><div class="pad dock" aria-label="Proof checked"><small class="target-copy">PLACE SEAL HERE</small><span class="check" aria-hidden="true" hidden>✓</span></div><p class="caption">Local proof register</p></div></div><div class="tools"><button type="button">Lift seal</button><button type="button">Place seal</button><button type="button">Undo placement</button><button type="button">Reset</button></div><output aria-live="polite" aria-label="Lift register status"></output></section>`;
    const q=s=>root.querySelector(s);
    this.#stage=q('.stage');this.#seal=q('.seal');this.#dock=q('.dock');this.#liner=q('.liner');this.#announce=q('output');this.#check=q('.check');this.#targetText=q('.target-copy');this.#buttons=[...root.querySelectorAll('button')];
    for(const [i,fn] of [
      [0,()=>this.#buttonLift()],[1,()=>this.#commit('place','button')],[2,()=>this.#commit('undo','button')],[3,()=>this.#commit('reset','button')]
    ]) this.#buttons[i].addEventListener('click',()=>{if(this.#buttons[i].getAttribute('aria-disabled')!=='true')fn();});
    this.#seal.addEventListener('pointerdown',e=>this.#start(e));
    this.#seal.addEventListener('pointermove',e=>this.#move(e));
    this.#seal.addEventListener('pointerup',e=>this.#up(e));
    this.#seal.addEventListener('pointercancel',e=>{if(this.#drag?.id===e.pointerId)this.#cancel();});
    this.#seal.addEventListener('lostpointercapture',e=>{if(this.#drag?.id===e.pointerId)this.#cancel();});
    root.addEventListener('keydown',e=>{if(e.key==='Escape'&&this.#phase!=='placed'&&this.#phase!=='available'){e.preventDefault();this.#cancel();}});
    this.#sync('Seal ready on liner.');
  }
  connectedCallback(){
    if(Object.hasOwn(this,'sealId')){const value=this.sealId;delete this.sealId;this.sealId=value;}
    this.ownerDocument.defaultView?.addEventListener('keydown',this.#escape);
    this.ownerDocument.defaultView?.addEventListener('blur',this.#blur);
  }
  disconnectedCallback(){
    this.ownerDocument.defaultView?.removeEventListener('keydown',this.#escape);
    this.ownerDocument.defaultView?.removeEventListener('blur',this.#blur);
    if(this.#drag)this.#cancel();
  }
  #escape=e=>{if(e.key==='Escape'&&this.#drag){e.preventDefault();this.#cancel();}};
  #blur=()=>{if(this.#drag)this.#cancel();};
  get sealId(){return this.#sealId;}
  set sealId(value){const id=typeof value==='string'?value.trim().slice(0,12):'';this.#sealId=id||'P-042';this.#sync();}
  get state(){return this.#state;}
  get value(){return {sealId:this.#sealId,state:this.#state};}
  #sync(message){
    this.#stage.dataset.phase=this.#phase;
    this.#seal.querySelector('.stamp-id').textContent=this.#sealId+' / PASS';
    const placed=this.#state==='placed', lifted=this.#phase==='lifted';
    const flags=[this.#phase!=='available',!lifted||!!this.#drag,!placed,!placed&&this.#phase==='available'];
    flags.forEach((flag,i)=>this.#buttons[i].setAttribute('aria-disabled',String(flag)));
    this.#targetText.hidden=placed;
    this.#check.hidden=!placed;
    if(message!==undefined) this.#announce.textContent=message;
  }
  #start(e){
    if(!e.isPrimary||e.button!==0||this.#drag||this.#state==='placed')return;
    const rect=this.#liner.getBoundingClientRect();
    if(this.#phase==='available'&&(e.clientX<rect.left+rect.width*.54||e.clientY>rect.top+rect.height*.55)){
      this.#announce.textContent='Start at the notched upper-right corner, or use Lift seal.';return;
    }
    e.preventDefault();
    try{this.#seal.setPointerCapture(e.pointerId);}catch{return;}
    this.#lastRect=this.#dock.getBoundingClientRect();
    const fromLift=this.#phase==='lifted';
    this.#drag={id:e.pointerId,x:e.clientX,y:e.clientY,lifted:fromLift,offsetX:fromLift?3:0,offsetY:fromLift?-9:0,originX:e.clientX,originY:e.clientY};
    this.#seal.removeAttribute('data-settle');this.#seal.setAttribute('data-captured','');
    if(!fromLift){this.#phase='peeling';this.#fold(0);}
    this.#sync(fromLift?'Seal lifted. Move to Proof checked.':'Peeling seal. Pull down and left to lift.');
  }
  #move(e){
    const drag=this.#drag;
    if(!drag||drag.id!==e.pointerId)return;
    const x=e.clientX,y=e.clientY;
    if(!drag.lifted){
      const p=peelProgress(x-drag.x,y-drag.y);
      this.#fold(p);
      if(p<1)return;
      drag.lifted=true;drag.originX=x;drag.originY=y;drag.offsetX=-6;drag.offsetY=-9;
      this.#phase='lifted';this.#clearFold();this.#sync('Seal lifted. Move to Proof checked.');
    }
    const dx=x-drag.originX+drag.offsetX,dy=y-drag.originY+drag.offsetY;
    const reduce=this.ownerDocument.defaultView?.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.#moveSeal(dx,dy,reduce?0:Math.max(-8,Math.min(11,dx/20)));
    this.#dock.toggleAttribute('data-hover',dockingHit(x,y,this.#lastRect));
  }
  #up(e){
    if(this.#drag?.id!==e.pointerId)return;
    const valid=this.#drag.lifted&&dockingHit(e.clientX,e.clientY,this.#dock.getBoundingClientRect());
    this.#release();
    if(valid)this.#commit('place','pointer');
    else this.#cancel('Placement canceled. Seal returned to liner.');
  }
  #release(){
    const id=this.#drag?.id;this.#drag=null;
    this.#seal.removeAttribute('data-captured');this.#dock.removeAttribute('data-hover');
    if(id!==undefined&&this.#seal.hasPointerCapture(id))this.#seal.releasePointerCapture(id);
  }
  #buttonLift(){
    this.#phase='lifted';this.#seal.setAttribute('data-settle','');
    this.#moveSeal(3,-9,0);
    this.#sync('Seal lifted. Choose Place seal or Reset.');
  }
  #cancel(message='Lift canceled. Seal returned to liner.'){
    this.#release();this.#clearFold();this.#phase='available';
    this.#seal.setAttribute('data-settle','');
    this.#moveSeal(0,0,0);this.#sync(message);
  }
  #commit(action,source){
    if(action==='place'&&(this.#phase!=='lifted'||this.#state==='placed'))return;
    const old=this.#state;
    if(action==='place'){
      const start=this.#seal.getBoundingClientRect();
      this.#release();this.#clearFold();this.#phase='placed';this.#state='placed';
      this.#seal.removeAttribute('data-settle');this.#seal.setAttribute('data-parked','');
      this.#dock.append(this.#seal);this.#moveSeal(0,0,0);
      const end=this.#seal.getBoundingClientRect();
      const reduced=this.ownerDocument.defaultView?.matchMedia('(prefers-reduced-motion: reduce)').matches;
      this.#seal.getAnimations().forEach(animation=>animation.cancel());
      if(!reduced&&typeof this.#seal.animate==='function')this.#seal.animate([
        {transform:`translate(${start.left-end.left}px,${start.top-end.top}px) rotate(5deg)`},
        {transform:'translate(0,0) rotate(0deg)'}
      ],{duration:255,easing:'cubic-bezier(.18,.7,.35,1)'});
      this.#sync('Proof checked. Seal placed in the local register.');
    }else{
      this.#state='available';this.#seal.getAnimations().forEach(animation=>animation.cancel());
      this.#seal.removeAttribute('data-parked');if(this.#seal.parentElement!==this.#liner)this.#liner.append(this.#seal);
      this.#cancel(action==='undo'?'Placement undone. Seal ready on liner.':'Reset. Seal ready on liner.');
    }
    if(old!==this.#state)this.dispatchEvent(new CustomEvent('liftregisterchange',{bubbles:true,composed:true,detail:Object.freeze({...this.value,action,source})}));
  }
  #moveSeal(x,y,tilt){
    this.#seal.style.setProperty('--dx',`${x}px`);this.#seal.style.setProperty('--dy',`${y}px`);this.#seal.style.setProperty('--tilt',`${tilt}deg`);
  }
  #clearFold(){
    this.#seal.removeAttribute('data-peeling');this.#seal.style.removeProperty('--cutx');this.#seal.style.removeProperty('--cuty');
  }
  #fold(progress){
    const p=Math.max(.025,progress);
    const left=231-p*151, rightY=13+p*115, tipX=left-5-p*29,tipY=13+p*65;
    this.#seal.setAttribute('data-peeling','');
    this.#seal.style.setProperty('--cutx',`${left/2.38}%`);
    this.#seal.style.setProperty('--cuty',`${rightY/1.58}%`);
    const path=(cls,value)=>this.#seal.querySelector('.'+cls).setAttribute('d',value);
    path('fold-shadow',`M${left} 0 L${tipX+7} ${tipY+10} L237 ${rightY+12} V${rightY}z`);
    path('under',`M${left} 0 Q${left+31*p} ${11*p} 237 ${rightY} L${tipX} ${tipY}z`);
    path('facet',`M${left} 0 Q${left+31*p} ${11*p} 237 ${rightY} L${tipX+(237-tipX)*.42} ${tipY+(rightY-tipY)*.42}z`);
    path('crease',`M${left} 0 L${tipX} ${tipY} L237 ${rightY}`);
  }
}
if(globalThis.customElements&&!customElements.get('pw-lift-register'))customElements.define('pw-lift-register',LiftRegister);
