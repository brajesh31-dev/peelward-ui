import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeTrimMargin as margin,normalizeTrimMarkers as normalize,classifyTrimMarkers as classify} from '../index.js';
const marker=(id,x,y,label=id)=>({id,label,x,y});
test('constrains exact numeric margin values and defaults malformed values',()=>{
 assert.deepEqual([margin(-1),margin(50),margin(11.7),margin('10'),margin(NaN)],[0,24,12,10,10]);
});
test('uses inclusive safe boundaries on all edges, including full sheet at 0',()=>{
 const marks=[marker('a',24,76),marker('b',76,24),marker('c',76.001,30),marker('d',40,23.999),marker('e',0,100)];
 assert.deepEqual(classify(marks,24).map(m=>m.status),['safe','safe','at-risk','at-risk','at-risk']);
 assert.equal(classify(marks,0).every(m=>m.status==='safe'),true);
});
test('skips invalid positions, preserves first valid ID and literal labels, bounds input',()=>{
 const marks=[marker('duplicate',-1,1),marker('duplicate',0,0,' <b>mark</b> '),marker('duplicate',30,30),marker('string','30',30),...Array.from({length:50},(_,i)=>marker(String(i),50,50))];
 const result=normalize(marks);
 assert.equal(result.length,29);
 assert.deepEqual(result[0],marker('duplicate',0,0,'<b>mark</b>'));
 assert.deepEqual(normalize(null),[]);
});
