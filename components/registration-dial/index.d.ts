export interface RegistrationOffset {x:number;y:number;}
export interface RegistrationRange {readonly min:-12;readonly max:12;readonly step:1;}
export interface RegistrationDialChange extends Readonly<RegistrationOffset> {readonly action:'apply'|'reset';}
export function normalizeRegistrationOffset(value:unknown):RegistrationOffset;
export function registrationOffsetAt(dx:number,dy:number,scale:number,start?:RegistrationOffset):RegistrationOffset;
export class RegistrationDial extends HTMLElement {
 readonly range:RegistrationRange;
 readonly value:Readonly<RegistrationOffset>;
 readonly preview:Readonly<RegistrationOffset>;
 get offset():Readonly<RegistrationOffset>;
 set offset(value:RegistrationOffset);
}
declare global {
 interface HTMLElementTagNameMap {'pw-registration-dial':RegistrationDial;}
 interface HTMLElementEventMap {registrationdialchange:CustomEvent<RegistrationDialChange>;}
}
