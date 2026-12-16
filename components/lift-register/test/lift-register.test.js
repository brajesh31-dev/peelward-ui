import test from 'node:test';
import assert from 'node:assert/strict';
import {peelProgress,dockingHit} from '../index.js';
test('peel projection rewards down-left travel, is directional and clamps',()=>{
 assert.equal(peelProgress(30,-30),0);
 assert.equal(peelProgress(0,0),0);
 assert.ok(peelProgress(-15,14)>0&&peelProgress(-15,14)<1);
 assert.equal(peelProgress(-38,39),1);
 assert.equal(peelProgress(-38,39,0),0);
 assert.equal(peelProgress(NaN,5),0);
});
test('docking includes real edges and rejects malformed or collapsed rectangles',()=>{
 const rect={left:10,right:50,top:20,bottom:80};
 assert.equal(dockingHit(50,80,rect),true);
 assert.equal(dockingHit(30,15,rect),false);
 assert.equal(dockingHit(55,50,rect),false);
 assert.equal(dockingHit(30,50,{}),false);
 assert.equal(dockingHit(30,50,{...rect,left:50}),false);
});
