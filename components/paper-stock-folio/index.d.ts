export type PaperTint='warm'|'cool'|'natural';
export interface PaperStock {id:string;label:string;weight:number;finish:string;tint?:PaperTint;description?:string;}
export type NormalizedPaperStock=Required<PaperStock>;
export interface PaperStockFolioChange {readonly id:string;readonly stock:Readonly<NormalizedPaperStock>;}
export function normalizePaperStocks(value:unknown):NormalizedPaperStock[];
export function resolvePaperStock(stocks:unknown,id:unknown):NormalizedPaperStock|null;
export class PaperStockFolio extends HTMLElement {
 get stocks():NormalizedPaperStock[];
 set stocks(value:PaperStock[]);
 selectedId:string|null;
 readonly previewId:string|null;
 readonly value:Readonly<NormalizedPaperStock>|null;
 readonly preview:Readonly<NormalizedPaperStock>|null;
}
declare global { interface HTMLElementTagNameMap {'pw-paper-stock-folio':PaperStockFolio;} interface HTMLElementEventMap {paperstockfoliochange:CustomEvent<PaperStockFolioChange>;} }
