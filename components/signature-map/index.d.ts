export type BindingDirection='left'|'right';
export type SheetSide='front'|'back';
export interface SignatureSettings {pageCount:number;direction:BindingDirection;}
export function normalizeSignatureSettings(settings?:unknown):SignatureSettings;
export function getSignatureSheetCount(settings?:unknown):number;
export function getSignaturePanels(settings?:unknown,sheet?:number,side?:SheetSide):[number|null,number|null];
export class SignatureMap extends HTMLElement {
 get settings():Readonly<SignatureSettings>;
 set settings(value:SignatureSettings);
 readonly value:Readonly<SignatureSettings>;
 readonly preview:Readonly<SignatureSettings>;
 readonly sheet:number;
 readonly side:SheetSide;
 readonly panels:readonly [number|null,number|null];
}
declare global {interface HTMLElementTagNameMap {'pw-signature-map':SignatureMap;} interface HTMLElementEventMap {signaturemapchange:CustomEvent<Readonly<SignatureSettings>>;} }
