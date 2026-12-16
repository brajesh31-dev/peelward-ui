export type LiftRegisterState='available'|'placed';
export interface LiftRegisterValue { sealId:string; state:LiftRegisterState; }
export interface LiftRegisterChange extends Readonly<LiftRegisterValue> {
 readonly action:'place'|'undo'|'reset'; readonly source:'button'|'pointer';
}
export function peelProgress(dx:number,dy:number,threshold?:number):number;
export function dockingHit(x:number,y:number,rect:Pick<DOMRect,'left'|'top'|'right'|'bottom'> | null):boolean;
export class LiftRegister extends HTMLElement {
 sealId:string; readonly state:LiftRegisterState; readonly value:LiftRegisterValue;
}
declare global {
 interface HTMLElementTagNameMap {'pw-lift-register':LiftRegister;}
 interface HTMLElementEventMap {liftregisterchange:CustomEvent<LiftRegisterChange>;}
}
