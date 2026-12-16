export type ProofFlipAxis='long'|'short';
export type ProofFlipSide='front'|'back';
export interface ProofLandmark {id:string;label:string;x:number;y:number;}
export interface ProofFlipValue {readonly axis:ProofFlipAxis;readonly side:ProofFlipSide;readonly landmark:Readonly<ProofLandmark>|null;}
export interface ProofFlipChange extends ProofFlipValue {readonly action:'flip'|'axis'|'landmark';}
export function normalizeProofLandmarks(records:unknown):ProofLandmark[];
export function projectProofLandmark(landmark:unknown,axis?:ProofFlipAxis,side?:ProofFlipSide):ProofLandmark|null;
export class ProofFlip extends HTMLElement {
 landmarks:ProofLandmark[];axis:ProofFlipAxis;side:ProofFlipSide;selectedId:string|null;
 readonly value:ProofFlipValue;
}
declare global {interface HTMLElementTagNameMap {'pw-proof-flip':ProofFlip;} interface HTMLElementEventMap {proofflipchange:CustomEvent<ProofFlipChange>;} }
