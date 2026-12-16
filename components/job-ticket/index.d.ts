export interface TicketFields {id:string;title:string;copies:number;stock:string;}
export interface JobTicketDownloadDetail {readonly ticket:Readonly<TicketFields>;readonly filename:string;readonly text:string;}
export function normalizeJobTicket(ticket:unknown):TicketFields|null;
export function formatJobTicket(ticket:unknown):string;
export function jobTicketFilename(ticket:unknown):string;
export class JobTicket extends HTMLElement {
 get ticket():Readonly<TicketFields>|null;
 set ticket(value:TicketFields);
 readonly value:Readonly<TicketFields>|null;
 readonly exportText:string;
}
declare global {interface HTMLElementTagNameMap {'pw-job-ticket':JobTicket;} interface HTMLElementEventMap {jobticketdownload:CustomEvent<JobTicketDownloadDetail>;} }
