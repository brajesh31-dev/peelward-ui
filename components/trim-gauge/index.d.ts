export interface TrimMarker {id:string;label:string;x:number;y:number;}
export interface ClassifiedTrimMarker extends TrimMarker {status:'safe'|'at-risk';}
export interface TrimValue {readonly margin:number;}
export function normalizeTrimMargin(value:unknown):number;
export function normalizeTrimMarkers(markers:unknown):TrimMarker[];
export function classifyTrimMarkers(markers:unknown,margin?:number):ClassifiedTrimMarker[];
export class TrimGauge extends HTMLElement {
 readonly range:Readonly<{min:0;max:24;step:1}>;
 readonly value:TrimValue;
 readonly previewMargin:number;
 margin:number;
 markers:TrimMarker[];
}
declare global {
 interface HTMLElementTagNameMap {'pw-trim-gauge':TrimGauge;}
 interface HTMLElementEventMap {trimgaugechange:CustomEvent<TrimValue>;}
}
