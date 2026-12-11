import test from 'node:test';
import assert from 'node:assert/strict';
import {binTipHint,createBinTipClock} from '../dist/bin-tip.js';
import {lessonCardModel} from '../dist/lesson-card.js';
const customers={people:[{phase:'waiting',order:'latte'}],upcoming:null};
test('carrying a drink nobody ordered shows the bin tip after a few seconds, until the bin is used',()=>{
 const kitchen={held:'coffee',loose:{}},clock=createBinTipClock();
 assert.equal(binTipHint(kitchen,customers,clock.tick(kitchen,customers,0)),null);
 const step=binTipHint(kitchen,customers,clock.tick(kitchen,customers,4500));
 assert.equal(step.target,'bin');assert.equal(step.text,'Go to bin');
 assert.equal(binTipHint(kitchen,customers,{near:'bin',heldFor:5}).text,'Press F to empty');
 const card=lessonCardModel({},{step});assert.equal(card.title,'Throw it in the bin');
 kitchen.held='latte';assert.equal(binTipHint(kitchen,customers,clock.tick(kitchen,customers,9000)),null);
 kitchen.held='coffee';kitchen.binLearned=true;assert.equal(binTipHint(kitchen,customers,{heldFor:60}),null);
});
test('a wrong drink left on the window asks you to pick it up first',()=>{
 const kitchen={held:null,loose:{'order-counter':'coffee'}};
 assert.equal(binTipHint(kitchen,customers,{windowFor:5}).target,'order-counter');
 assert.equal(binTipHint(kitchen,customers,{windowFor:1}),null);
});
