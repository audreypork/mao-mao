import test from 'node:test';
import assert from 'node:assert/strict';
import {initialRound,startRound,restartRound,tickRound,customerTarget,nextRoundNumber,roundResultText} from '../dist/rounds.js';
import {initialCustomers,tickCustomers} from '../dist/customers.js';
import {initialStations} from '../dist/stations.js';

test('90-second rounds pass at the exact customer target, with a fresh target after advancing',()=>{
 const round=initialRound();
 for(const [i,target] of [5,8,10,12,12].entries()){
  assert(startRound(round,10));assert.equal(round.number,i+1);assert.equal(round.remaining,90);
  assert.equal(round.target,target);assert.equal(round.served,0);assert.equal(round.result,null);
  assert.equal(tickRound(round,89,20,false,target),false);assert.equal(round.result,null);
  assert.equal(tickRound(round,1,22,false,target),true);assert.equal(round.result,'passed');assert.equal(round.earned,12);
  assert.match(roundResultText(round),new RegExp(target+' / '+target+' customers served'));
 }
 assert.equal(customerTarget(6),12);
});
test('missing the target fails and retries the same round without discarding money',()=>{
 const round=initialRound();startRound(round,20);
 tickRound(round,90,32,false,2);assert.equal(round.result,'failed');assert.equal(nextRoundNumber(round),1);
 assert.match(roundResultText(round),/Round 1 failed/);
 assert(startRound(round,32));assert.equal(round.number,1);assert.equal(round.startingMoney,32);
 assert.equal(round.remaining,90);assert.equal(round.served,0);assert.equal(round.result,null);
 tickRound(round,90,60,false,5);assert.equal(round.result,'passed');assert.equal(nextRoundNumber(round),2);
});
test('onboarding pauses outcome checks and a finished result cannot change',()=>{
 const round=initialRound();startRound(round,0);
 assert.equal(tickRound(round,100,0,true,0),false);assert.equal(round.remaining,90);assert.equal(round.result,null);
 assert.equal(tickRound(round,90,20,false,5),true);
 assert.equal(tickRound(round,10,0,false,0),false);assert.equal(round.result,'passed');assert.equal(round.served,5);
 assert.equal(startRound(round,20),true);assert.equal(startRound(round,20),false);
});
test('a full multi-drink order counts once immediately, even on the last frame and with blocked returns',()=>{
 const kitchen=initialStations(),customers=initialCustomers(kitchen),round=initialRound();startRound(round,0);
 round.remaining=.02;customers.served=4;
 const person={phase:'waiting',elapsed:0,order:'coffee',items:['coffee','latte','matcha'],totalItems:3,delivered:0,patience:45};
 customers.people=[person];kitchen.returns=['dirty','dirty','dirty'];
 for(const drink of ['latte','matcha']){kitchen.loose['order-counter']=drink;tickCustomers(customers,kitchen,0);assert.equal(customers.served,4)}
 kitchen.loose['order-counter']='coffee';tickCustomers(customers,kitchen,.02);
 assert.equal(customers.served,5);assert.equal(person.phase,'walking');
 tickRound(round,.02,customers.money,false,customers.served);assert.equal(round.result,'passed');
 tickCustomers(customers,kitchen,1.2);tickCustomers(customers,kitchen,3);tickCustomers(customers,kitchen,1.3);
 for(let i=0;i<3;i++){kitchen.returns.pop();tickCustomers(customers,kitchen,0)}
 assert.equal(customers.served,5);
 const snapshot=JSON.parse(JSON.stringify({round,customers}));assert.equal(snapshot.round.result,'passed');assert.equal(snapshot.round.target,5);assert.equal(snapshot.customers.served,5);
});

test('restart returns to setup for the same round and restores attempt resources',()=>{
 const round=initialRound(),wallet={money:30},kitchen=initialStations();
 startRound(round,wallet.money);round.startingMilk=10;kitchen.groceryMilk=7;wallet.money=51;
 kitchen.held='latte';kitchen.loose['order-counter']='coffee';kitchen.returns=['dirty'];
 tickRound(round,40,wallet.money,false,2);
 assert.equal(restartRound(round,wallet,kitchen),true);
 assert.equal(round.phase,'ready');assert.equal(round.remaining,90);assert.equal(round.served,0);
 assert.equal(round.result,null);assert.equal(nextRoundNumber(round),1);
 assert.equal(wallet.money,30);assert.equal(kitchen.groceryMilk,10);assert.equal(kitchen.held,null);assert.deepEqual(kitchen.loose,{});assert.deepEqual(kitchen.returns,[]);
 assert.equal(restartRound(round,wallet,kitchen),false);
 startRound(round,wallet.money);assert.equal(round.number,1);assert.equal(round.retrying,false);
 tickRound(round,90,48,false,5);assert.equal(nextRoundNumber(round),2);
});
