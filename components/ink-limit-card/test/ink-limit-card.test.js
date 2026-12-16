import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeInkChannels as channels,normalizeInkCap as cap,summarizeInkCoverage as coverage} from '../index.js';
test('uses four integer bounded channels, rejecting nonnumeric inputs',()=>{
 assert.deepEqual(channels({cyan:115,magenta:52.7,yellow:-1,key:'44'}),{cyan:100,magenta:53,yellow:0,key:0});
 assert.deepEqual(channels(null),{cyan:0,magenta:0,yellow:0,key:0});
});
test('normalizes configurable cap and retains exact endpoint semantics',()=>{
 assert.deepEqual([-2,0,400,900,28.8,undefined,'44'].map(cap),[0,0,400,400,29,280,280]);
 const full={cyan:100,magenta:100,yellow:100,key:100};
 assert.deepEqual(coverage(full,400),{cap:400,total:400,delta:0,status:'at'});
 assert.deepEqual(coverage({},0),{cap:0,total:0,delta:0,status:'at'});
});
test('reports signed difference and below/above classification without blocking values',()=>{
 const ink={cyan:80,magenta:68,yellow:55,key:44};
 assert.deepEqual(coverage(ink),{cap:280,total:247,delta:-33,status:'below'});
 assert.deepEqual(coverage(ink,240),{cap:240,total:247,delta:7,status:'above'});
});
