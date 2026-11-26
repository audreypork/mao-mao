import test from 'node:test';
import assert from 'node:assert/strict';
import {completedShifts,shiftHistoryLabel} from '../dist/shifts.js';
import {initialRound,startRound,tickRound,restartRound} from '../dist/rounds.js';
import {initialStations} from '../dist/stations.js';
test('completed shifts count days even when the earnings target is missed',()=>{
 const r=initialRound();startRound(r,0);tickRound(r,120,0);
 assert.equal(completedShifts(r),1);assert.equal(r.result,'failed');
 startRound(r,0);assert.equal(r.number,1);assert.equal(completedShifts(r),1);
 tickRound(r,120,25);assert.equal(completedShifts(r),2);
 assert.equal(tickRound(r,120,25),false);assert.equal(completedShifts(r),2);
 assert.equal(shiftHistoryLabel(r),'2 shifts played');
});
test('restarting a shift does not add a completed day',()=>{
 const r=initialRound();startRound(r,0);restartRound(r,{money:0},initialStations());
 assert.equal(completedShifts(r),0);startRound(r,0);tickRound(r,120,25);
 assert.equal(completedShifts(r),1);
});
test('old saves infer completed days without counting an unfinished shift',()=>{
 assert.equal(completedShifts({number:4,phase:'finished'}),4);
 assert.equal(completedShifts({number:4,phase:'playing'}),3);
 assert.equal(completedShifts({number:4,phase:'ready',retrying:true}),3);
 assert.equal(completedShifts(JSON.parse(JSON.stringify({number:2,phase:'finished',shiftsCompleted:7}))),7);
});
