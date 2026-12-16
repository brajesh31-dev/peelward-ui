import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeJobTicket as normalize,formatJobTicket as format,jobTicketFilename as filename} from '../index.js';
const ticket={id:'pw-042',title:'Headland trail cards',copies:120,stock:'Cotton Rag'};
test('deterministic UTF-8 text fields in stable order with one ending LF',()=>{
 assert.equal(format(ticket),'PEELWARD JOB TICKET\nJob ID: PW-042\nTitle: Headland trail cards\nCopies: 120\nPaper stock: Cotton Rag\n');
 assert.equal(filename(ticket),'peelward-job-pw-042.txt');
});
test('rejects path-like IDs, missing required fields and out-of-range copies',()=>{
 for(const x of [{id:'../evil'},{id:'x.txt'},{id:'x y'},{copies:0},{copies:10000},{copies:'120'},{copies:2.5},{title:'   '},{stock:''}]){
  assert.equal(normalize({...ticket,...x}),null);assert.equal(format({...ticket,...x}),'');assert.equal(filename({...ticket,...x}),'');
 }
 assert.equal(normalize({...ticket,copies:1}).copies,1);assert.equal(normalize({...ticket,copies:9999}).copies,9999);
});
test('strips control characters and line injection while keeping text literal',()=>{
 assert.deepEqual(normalize({...ticket,title:'  Café\nCopies: 0\u2028 <b>Proof</b> ',stock:' Rag\u202e\tboard '}),{
  id:'PW-042',title:'Café Copies: 0 <b>Proof</b>',copies:120,stock:'Rag board'
 });
});
