import test from 'node:test';import assert from 'node:assert/strict';
import {TRACKER_STOPS,trackerFill,trackerStates} from '../dist/unlock-tracker.js';
test('tracker stops follow the profit unlocks and goal-only shifts',()=>{
 assert.deepEqual(TRACKER_STOPS.map(s=>s.at),[15,30,50,75,100,120,150,200]);
 assert.deepEqual(TRACKER_STOPS.filter(s=>s.unlock&&s.unlock!=='mystery').map(s=>s.unlock),['fridge','matcha','hiring','ice']);
});
test('the bar fills only to the last target reached and marks done, next and locked stops',()=>{
 assert.equal(trackerFill(0),0);assert.equal(trackerFill(15),0);assert.equal(trackerFill(40),1);assert.equal(trackerFill(64),2);assert.equal(trackerFill(999),7);
 assert.deepEqual(trackerStates(32),['done','done','next','locked','locked','locked','locked','locked']);
 assert.deepEqual(trackerStates(64),['done','done','done','locked','next','locked','locked','locked']);
});
