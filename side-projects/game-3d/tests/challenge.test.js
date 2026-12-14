import {test} from 'node:test';
import assert from 'node:assert/strict';
import {startChallenge,tickChallenge,solveChallenge,restoreChallenge} from '../src/challenge.js';
test('sprint only counts designated unique seals and finishes at six',()=>{let r=startChallenge([0,2,4,6,8,10]);assert.equal(solveChallenge(r,1),r);r=solveChallenge(r,0);assert.equal(solveChallenge(r,0),r);for(const i of [2,4,6,8,10])r=solveChallenge(r,i);assert.equal(r.status,'won');assert.equal(tickChallenge(r,999),r);});
test('expiry loses the sprint and cannot grant a late win',()=>{let r=tickChallenge(startChallenge([0,1,2,3,4,5]),301);assert.equal(r.remaining,0);assert.equal(r.status,'lost');assert.equal(solveChallenge(r,0),r);});
test('malformed sprint save cannot inject targets or invalid times',()=>{assert.equal(restoreChallenge('{'),null);assert.equal(restoreChallenge(JSON.stringify({targets:[0,1,2,3,4,80],completed:[],status:'active',remaining:10})),null);const r=startChallenge([0,1,2,3,4,5]);assert.deepEqual(restoreChallenge(JSON.stringify(r)),r);});
