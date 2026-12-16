import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizePaperStocks as normalize,resolvePaperStock as resolve} from '../index.js';
const stock=(id,extra={})=>({id,label:id,weight:250,finish:'Matte',...extra});
test('validates weight, requires literal labels/finish and uses known tint presets',()=>{
 assert.deepEqual(normalize([stock('x',{weight:100.2}),stock('y',{weight:20,description:' <b>fiber</b> ',tint:'custom'}),stock('z',{finish:''})]),[
  stock('y',{weight:20,description:'<b>fiber</b>',tint:'natural'})]);
});
test('retains input order and first valid matching ID, bounds catalogue size',()=>{
 assert.deepEqual(normalize([stock('x',{weight:4}),stock(' x '),stock('x',{finish:'Gloss'})]).map(s=>s.finish),['Matte']);
 assert.equal(normalize(Array.from({length:20},(_,i)=>stock(String(i)))).length,16);
});
test('resolves exact ID, otherwise first valid option or no option',()=>{
 const options=[stock('cotton'),stock('vellum',{tint:'cool'})];
 assert.equal(resolve(options,'vellum').tint,'cool');assert.equal(resolve(options,'unknown').id,'cotton');assert.equal(resolve([],null),null);
});
