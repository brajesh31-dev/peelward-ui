export type InkPassColor='teal'|'plum'|'ochre'|'charcoal'|'rust';
export interface InkPass {id:string;label:string;ink?:InkPassColor;}
export interface InkPassOrderChange {readonly order:readonly string[];}
export function normalizeInkPasses(passes:unknown):Required<InkPass>[];
export function resolveInkPassOrder(passes:unknown,order:unknown):string[];
export function moveInkPass(order:readonly string[],id:string,direction:'up'|'down'):string[];
export class InkPassOrder extends HTMLElement {
 get passes():Required<InkPass>[];set passes(value:InkPass[]);
 get order():readonly string[];set order(value:readonly string[]);
 readonly value:readonly string[];
 readonly preview:readonly string[];
}
declare global {interface HTMLElementTagNameMap {'pw-ink-pass-order':InkPassOrder;} interface HTMLElementEventMap {inkpassorderchange:CustomEvent<InkPassOrderChange>;} }
