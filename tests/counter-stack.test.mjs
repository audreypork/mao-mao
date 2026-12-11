import test from 'node:test';
import assert from 'node:assert/strict';
import {machineCatalogue,purchaseMachine} from '../dist/machine-shop.js';
import {initialRound,startRound,tickRound,nextRoundNumber} from '../dist/rounds.js';
test('owned counters share a card and sell one eligible counter at a time',()=>{
 const kitchen={stations:[],loose:{},upgrades:{}},wallet={money:0};
 const layout=Array.from({length:4},(_,i)=>({id:'counter-'+i,kind:'counter',purchaseValue:i?100:0}));
 kitchen.loose['counter-1']='clean';
 const cards=()=>machineCatalogue(kitchen,null,0,layout).filter(i=>i.ownedMachine&&i.art==='counter');
 assert.equal(cards().length,1);assert.equal(cards()[0].title,'Counter');assert.equal(cards()[0].id,'machine:new:counter');assert.equal(cards()[0].count,4);
 assert.equal(cards()[0].sellId,'counter-2');
 assert.equal(purchaseMachine(kitchen,wallet,'machine:sell:'+cards()[0].sellId,layout).ok,true);
 assert.equal(cards()[0].count,3);assert.equal(wallet.money,100);
});
test('profit of $146 misses $150 despite higher sales; exactly $150 passes',()=>{
 for(const profit of [146,150]){
  const round={...initialRound(),number:6,result:'passed'};
  startRound(round,500,20);tickRound(round,120,500+profit+20);
  assert.equal(round.result,profit===150?'passed':'failed');
  assert.equal(nextRoundNumber(round),profit===150?8:7);
 }
});
