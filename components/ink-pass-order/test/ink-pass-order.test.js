import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeInkPasses as normalize,resolveInkPassOrder as resolve,moveInkPass as move} from '../index.js';
const p=(id,label=id,ink)=>({id,label,ink});
test('retains first valid ID, uses controlled inks and preserves literal text',()=>{
 assert.deepEqual(normalize([p('a',''),p('a',' <b>ink</b> ','custom'),p('a','again','teal'),p('b','second','rust')]),[p('a','<b>ink</b>','charcoal'),p('b','second','rust')]);
 assert.equal(normalize(Array.from({length:20},(_,i)=>p(String(i)))).length,16);
});
test('filters stale and duplicate IDs, appends every unlisted pass in host order',()=>{
 assert.deepEqual(resolve([p('a'),p('b'),p('c'),p('d')],['b','b','unknown','d']),['b','d','a','c']);
 assert.deepEqual(resolve([],['b']),[]);
});
test('moves one position, does not wrap, and never mutates source arrays',()=>{
 const original=Object.freeze(['a','b','c']);
 assert.deepEqual(move(original,'b','down'),['a','c','b']);
 assert.deepEqual(move(original,'b','up'),['b','a','c']);
 assert.deepEqual(move(original,'c','down'),original);
 assert.deepEqual(move(original,'a','up'),original);
 assert.deepEqual(move(original,'x','up'),original);
});
