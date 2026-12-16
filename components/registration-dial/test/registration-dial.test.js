import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeRegistrationOffset as normalize,registrationOffsetAt as project} from '../index.js';
test('clamps signed integer units, removes negative zero and ignores invalid axes',()=>{
 assert.deepEqual(normalize({x:-30,y:7.8}),{x:-12,y:8});
 assert.deepEqual(normalize({x:'4',y:Infinity}),{x:0,y:0});
 assert.deepEqual(normalize({x:-.2,y:12.7}),{x:0,y:12});
 assert.deepEqual(normalize(null),{x:0,y:0});
});
test('projects relative drag at its display scale and preserves origin on invalid input',()=>{
 assert.deepEqual(project(8,-10,2,{x:-3,y:4}),{x:1,y:-1});
 assert.deepEqual(project(1000,-1000,2),{x:12,y:-12});
 assert.deepEqual(project(8,9,0,{x:-3,y:4}),{x:-3,y:4});
});
