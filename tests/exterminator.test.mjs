import test from 'node:test';
import assert from 'node:assert/strict';
import {exterminatorDue,forgiveDebt,settleDebt,debtSellables} from '../dist/exterminator-rules.js';
import {cash} from '../dist/money-format.js';


test('no visit unless the day ended below $0',()=>{
 assert.equal(exterminatorDue({phase:'finished'},0),null);
 assert.equal(exterminatorDue({phase:'finished'},12),null);
 assert.equal(exterminatorDue({phase:'playing'},-5),null);
});
test('first visit is free and resets cash to $0',()=>{
 const round={phase:'finished'},wallet={money:-40};
 assert.deepEqual(exterminatorDue(round,wallet.money),{first:true,owed:40});
 forgiveDebt(round,wallet);
 assert.equal(wallet.money,0);assert.equal(round.exterminatorVisits,1);
});
test('later visits ask you to sell to cover the debt',()=>{
 const round={phase:'ready',exterminatorVisits:1};
 assert.deepEqual(exterminatorDue(round,-60),{first:false,owed:60});
 {const w={money:25};settleDebt(round,w);assert.equal(w.money,0)}assert.equal(round.exterminatorVisits,2);
});
test('only things worth money can be sold to cover it',()=>{
 const items=[{ownedMachine:true,sellId:'coffee',sellPrice:0,title:'Coffee machine'},{ownedMachine:true,sellId:'coffee-2',sellPrice:55,title:'Coffee machine'},{ownedMachine:true,stack:true,sellId:'counter-7',sellPrice:100,title:'Counter'},{ownedMachine:true,stack:true,sellPrice:0,title:'Bin'},{id:'machine:new:sink',price:30}];
 assert.deepEqual(debtSellables(items).map(i=>i.id),['coffee-2','counter-7']);
});
test('cash reads −$40 in the red, never $-40',()=>{
 assert.equal(cash(-40),'−$40');assert.equal(cash(0),'$0');assert.equal(cash(1200),'$1,200');
});
