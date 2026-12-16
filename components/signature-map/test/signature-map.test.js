import test from 'node:test';
import assert from 'node:assert/strict';
import {getSignaturePanels as panels,getSignatureSheetCount as count,normalizeSignatureSettings as norm} from '../index.js';
test('outer-to-inner front/back reading order with blanks for ten pages',()=>{
 const s={pageCount:10,direction:'left'};
 assert.equal(count(s),3);
 assert.deepEqual([1,2,3].flatMap(i=>['front','back'].map(side=>panels(s,i,side))),[[null,1],[2,null],[10,3],[4,9],[8,5],[6,7]]);
});
test('right binding swaps columns on both sides of every sheet',()=>{
 for(let i=1;i<=3;i++)for(const side of ['front','back']){
  assert.deepEqual(panels({pageCount:9,direction:'right'},i,side),panels({pageCount:9,direction:'left'},i,side).reverse());
 }
});
test('for every supported count each page occurs once and padding fills remaining positions',()=>{
 for(let n=1;n<=64;n++){
  const s={pageCount:n},all=Array.from({length:count(s)},(_,i)=>[...panels(s,i+1),...panels(s,i+1,'back')]).flat();
  assert.deepEqual(all.filter(x=>x!==null).sort((a,b)=>a-b),Array.from({length:n},(_,i)=>i+1));
  assert.equal(all.filter(x=>x===null).length,count(s)*4-n);
 }
});
test('normalizes settings and clamps an invalid or overflowing sheet index safely',()=>{
 assert.deepEqual(norm({pageCount:100,direction:'unknown'}),{pageCount:64,direction:'left'});
 assert.deepEqual(panels({pageCount:1},99),[null,1]);
 assert.deepEqual(panels({pageCount:4},NaN,'back'),[2,3]);
});
