export interface InkChannels {cyan:number;magenta:number;yellow:number;key:number;}
export interface InkSummary {total:number;cap:number;delta:number;status:'below'|'at'|'above';}
export type InkLimitCardChange=Readonly<InkChannels & InkSummary>;
export function normalizeInkChannels(channels:unknown):InkChannels;
export function normalizeInkCap(value:unknown):number;
export function summarizeInkCoverage(channels:unknown,limit?:number):InkSummary;
export class InkLimitCard extends HTMLElement {
 get channels():Readonly<InkChannels>;
 set channels(value:InkChannels);
 cap:number;
 readonly value:Readonly<InkChannels>;
 readonly preview:Readonly<InkChannels>;
 readonly summary:Readonly<InkSummary>;
}
declare global {
 interface HTMLElementTagNameMap {'pw-ink-limit-card':InkLimitCard;}
 interface HTMLElementEventMap {inklimitcardchange:CustomEvent<InkLimitCardChange>;}
}
