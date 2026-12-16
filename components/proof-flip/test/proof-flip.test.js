import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeProofLandmarks as normalize,projectProofLandmark as project} from '../index.js';
const p={id:'caption',label:'Caption edge',x:24,y:72};
test('keeps front fixed and mirrors exactly the correct coordinate on back',()=>{
 assert.deepEqual(project(p,'long','front'),p);assert.deepEqual(project(p,'short','front'),p);
 assert.deepEqual(project(p,'long','back'),{...p,x:76});assert.deepEqual(project(p,'short','back'),{...p,y:28});
});
test('mirrors edges and a decimal deterministically with no input mutation',()=>{
 const point=Object.freeze({...p,x:0,y:88.3});
 assert.deepEqual(project(point,'long','back'),{...point,x:100});assert.deepEqual(project(point,'short','back'),{...point,y:11.7});
 assert.equal(project(null,'short','back'),null);
});
test('bounds records, requires valid percentages and labels, retains literal text',()=>{
 assert.deepEqual(normalize([{...p,x:NaN},{...p,label:' <b>mark</b> '},p]),[{...p,label:'<b>mark</b>'}]);
 assert.equal(normalize(Array.from({length:30},(_,i)=>({...p,id:String(i)}))).length,24);
});
