export interface ProofCheckpoint {id:string;label:string;required?:boolean;}
export interface ProofSignoffSnapshot {readonly checked:readonly string[];readonly missingRequired:readonly string[];readonly total:number;}
export interface ProofSignoffChange {readonly action:'signoff'|'reset';readonly value:ProofSignoffSnapshot|null;}
export function normalizeProofCheckpoints(items:unknown):Required<ProofCheckpoint>[];
export function summarizeProofSignoff(items:unknown,checked:unknown):{checked:string[];missingRequired:string[];total:number};
export class ProofSignoff extends HTMLElement {
 get checkpoints():Required<ProofCheckpoint>[];
 set checkpoints(items:ProofCheckpoint[]);
 checked:string[];
 readonly preview:ProofSignoffSnapshot;
 readonly value:ProofSignoffSnapshot|null;
}
declare global {
 interface HTMLElementTagNameMap {'pw-proof-signoff':ProofSignoff;}
 interface HTMLElementEventMap {proofsignoffchange:CustomEvent<ProofSignoffChange>;}
}
