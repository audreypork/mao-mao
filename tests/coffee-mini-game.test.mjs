import test from 'node:test';
import assert from 'node:assert/strict';
import {BEATS,BEAT_LIMIT,beatLevel,inSweetSpot,beatResult,beatWord,shotQuality} from '../dist/coffee-gestures.js';

test('each beat hits its sweet spot when held for its sweet-spot time',()=>{
 for(const beat of Object.keys(BEATS)){const level=beatLevel(beat,BEATS[beat].seconds);assert.equal(level,1);assert.ok(inSweetSpot(beat,level));assert.equal(beatResult(beat,level),'perfect')}
});
test('holding too short or too long is light or heavy, and held forever stops at the limit',()=>{
 assert.equal(beatResult('grind',beatLevel('grind',.3)),'light');
 assert.equal(beatLevel('pull',99),BEAT_LIMIT);assert.equal(beatResult('pull',BEAT_LIMIT),'heavy');
 assert.equal(beatResult('tamp',1.25),'good');
});
test('only three perfect beats make a perfect shot, and no shot ever fails',()=>{
 assert.equal(shotQuality(['perfect','perfect','perfect']),'perfect');
 assert.equal(shotQuality(['perfect','good','perfect']),'good');
 assert.equal(shotQuality(['light','perfect','heavy']),'ok');
 assert.equal(shotQuality(['perfect','perfect']),'good');
});
test('beat words are friendly and never use bullet dots',()=>{
 for(const beat of Object.keys(BEATS))for(const r of ['perfect','good','light','heavy']){const w=beatWord(beat,r);assert.ok(w);assert.doesNotMatch(w,/[•·]/)}
});
