import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeProofCheckpoints as normalize,summarizeProofSignoff as summarize} from '../index.js';
const items=[{id:'r',label:'Registration',required:true},{id:'t',label:'Trim',required:true},{id:'i',label:'Ink'}];
test('returns deterministic checkpoint order, accepts optional marks and reports missing required IDs',()=>{
 assert.deepEqual(summarize(items,['i','r','unknown','i']),{checked:['r','i'],missingRequired:['t'],total:3});
 assert.deepEqual(summarize(items,['t','r']),{checked:['r','t'],missingRequired:[],total:3});
});
test('first valid stable ID wins, literal labels survive and only true is required',()=>{
 assert.deepEqual(normalize([{}, {id:'a',label:' <b>A</b> ',required:'true'}, {id:'a',label:'Other',required:true}]),[{id:'a',label:'<b>A</b>',required:false}]);
});
test('bounds accepted input and tolerates missing datasets',()=>{
 assert.deepEqual(summarize(null,null),{checked:[],missingRequired:[],total:0});
 assert.equal(normalize(Array.from({length:20},(_,i)=>({id:String(i),label:'Check'}))).length,12);
});
