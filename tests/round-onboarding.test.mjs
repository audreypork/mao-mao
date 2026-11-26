import test from 'node:test';
import assert from 'node:assert/strict';
import {initialRound,startRound,tickRound} from '../dist/rounds.js';
import {needsGuidance,finishGuidance} from '../dist/station-guidance.js';

test('a long first station onboarding preserves the remaining round time',()=>{
 const round=initialRound();startRound(round,0);tickRound(round,30,0);
 assert.equal(tickRound(round,600,0,true),false);
 assert.equal(round.remaining,90);assert.equal(round.phase,'playing');
 tickRound(round,1,0,false);assert.equal(round.remaining,89);
});

test('completion resumes the clock and each station has independent onboarding',()=>{
 const round=initialRound();startRound(round,0);
 const coffee='context-v1-coffee',sink='context-v1-sink';
 tickRound(round,120,0,needsGuidance(coffee));assert.equal(round.remaining,120);
 finishGuidance(coffee);
 tickRound(round,10,0,needsGuidance(coffee));assert.equal(round.remaining,110);
 tickRound(round,120,0,needsGuidance(sink));assert.equal(round.remaining,110);
 // Leaving an incomplete visit resumes play, but does not mark it learned.
 tickRound(round,10,0,false);assert.equal(round.remaining,100);
 assert.equal(needsGuidance(sink),true);
});

test('pausing at the end of a round prevents premature completion',()=>{
 const round=initialRound();startRound(round,5);round.remaining=.1;
 assert.equal(tickRound(round,5,20,true),false);assert.equal(round.remaining,.1);
 assert.equal(tickRound(round,.1,20,false),true);
 assert.equal(round.phase,'finished');assert.equal(round.earned,15);
});
