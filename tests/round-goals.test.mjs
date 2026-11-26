import test from 'node:test';
import assert from 'node:assert/strict';
import {initialRound,startRound,restartRound,tickRound,earningsTarget,nextRoundNumber,roundResultText} from '../dist/rounds.js';
import {initialCustomers,tickCustomers} from '../dist/customers.js';
import {initialStations} from '../dist/stations.js';

test('shifts use 90 seconds before the $100 target and 120 seconds from that target, and pass at the exact earnings target, with a fresh target after advancing',()=>{
 const round=initialRound();
 for(const [i,target] of [25,40,60,80,100,115,130,150,150].entries()){
  assert(startRound(round,10));assert.equal(round.number,i+1);assert.equal(round.remaining,target>=100?120:90);
  assert.equal(round.target,target);assert.equal(round.served,0);assert.equal(round.result,null);
  assert.equal(tickRound(round,(target>=100?120:90)-1,10+target,false,1),false);assert.equal(round.result,null);
  assert.equal(tickRound(round,1,10+target,false,1),true);assert.equal(round.result,'passed');assert.equal(round.earned,target);
  assert.equal(roundResultText(round),'Shift '+(i+1)+' complete · $'+target+' / $'+target+' earned · $'+target+' profit · 1 customers served');
 }
 assert.equal(earningsTarget(99),150);
});
test('missing the target fails and retries the same round without discarding money',()=>{
 const round=initialRound();startRound(round,20);
 tickRound(round,90,32,false,2);assert.equal(round.result,'failed');assert.equal(nextRoundNumber(round),1);
 assert.match(roundResultText(round),/Shift 1 complete/);
 assert(startRound(round,32));assert.equal(round.number,1);assert.equal(round.startingMoney,32);
 assert.equal(round.remaining,90);assert.equal(round.served,0);assert.equal(round.result,null);
 tickRound(round,90,60,false,5);assert.equal(round.result,'passed');assert.equal(nextRoundNumber(round),2);
});
test('onboarding pauses outcome checks and a finished result cannot change',()=>{
 const round=initialRound();startRound(round,0);
 assert.equal(tickRound(round,100,0,true,0),false);assert.equal(round.remaining,90);assert.equal(round.result,null);
 assert.equal(tickRound(round,90,25,false,5),true);
 assert.equal(tickRound(round,10,0,false,0),false);assert.equal(round.result,'passed');assert.equal(round.served,5);
 assert.equal(startRound(round,20),true);assert.equal(startRound(round,20),false);
});
test('a full multi-drink order counts once immediately, even on the last frame and with blocked returns',()=>{
 const kitchen=initialStations(),customers=initialCustomers(kitchen),round=initialRound();startRound(round,0);
 round.remaining=.02;customers.served=4;customers.money=2;
 const person={phase:'waiting',elapsed:0,order:'coffee',items:['coffee','latte','matcha'],totalItems:3,delivered:0,patience:45};
 customers.people=[person];kitchen.returns=['dirty','dirty','dirty'];
 for(const drink of ['latte','matcha']){kitchen.loose['order-counter']=drink;tickCustomers(customers,kitchen,0);assert.equal(customers.served,4)}
 kitchen.loose['order-counter']='coffee';tickCustomers(customers,kitchen,.02);
 assert.equal(customers.served,5);assert.equal(person.phase,'walking');
 tickRound(round,.02,customers.money,false,customers.served);assert.equal(round.result,'passed');
 tickCustomers(customers,kitchen,1.2);tickCustomers(customers,kitchen,3);tickCustomers(customers,kitchen,1.3);
 for(let i=0;i<3;i++){kitchen.returns.pop();tickCustomers(customers,kitchen,0)}
 assert.equal(customers.served,5);
 const snapshot=JSON.parse(JSON.stringify({round,customers}));assert.equal(snapshot.round.result,'passed');assert.equal(snapshot.round.target,25);assert.equal(snapshot.customers.served,5);
});

test('restart returns to setup for the same round and restores attempt resources',()=>{
 const round=initialRound(),wallet={money:30},kitchen=initialStations();
 startRound(round,wallet.money);kitchen.fridgePlaced=true;wallet.money=51;
 kitchen.held='latte';kitchen.loose['order-counter']='coffee';kitchen.returns=['dirty'];
 tickRound(round,40,wallet.money,false,2);
 assert.equal(restartRound(round,wallet,kitchen),true);
 assert.equal(round.phase,'ready');assert.equal(round.remaining,90);assert.equal(round.served,0);
 assert.equal(round.result,null);assert.equal(nextRoundNumber(round),1);
 assert.equal(wallet.money,30);assert.equal(kitchen.fridgePlaced,true);assert.equal(kitchen.held,null);assert.deepEqual(kitchen.loose,{});assert.deepEqual(kitchen.returns,[]);
 assert.equal(restartRound(round,wallet,kitchen),false);
 startRound(round,wallet.money);assert.equal(round.number,1);assert.equal(round.retrying,false);
 tickRound(round,90,55,false,5);assert.equal(nextRoundNumber(round),2);
});

test('starting cash and customer count do not satisfy the sales target; extra sales still count',()=>{
 const round=initialRound();startRound(round,500);
 tickRound(round,90,524,false,10);assert.equal(round.result,'failed');assert.equal(round.earned,24);
 startRound(round,400);assert.equal(round.earned,0);
 tickRound(round,40,425,false,2);assert.equal(round.phase,'playing');assert.equal(round.earned,25);
 tickRound(round,50,440,false,3);assert.equal(round.result,'passed');assert.equal(round.earned,40);
});

test('the $100-target shift and later retries retain two minutes regardless of days played',()=>{
 const round=initialRound(),wallet={money:500},kitchen=initialStations();
 round.number=4;round.result='passed';round.shiftsCompleted=10;startRound(round,wallet.money);
 assert.equal(round.target,100);assert.equal(round.remaining,120);
 tickRound(round,90,550);assert.equal(round.phase,'playing');assert.equal(round.remaining,30);
 restartRound(round,wallet,kitchen);assert.equal(round.remaining,120);startRound(round,wallet.money);assert.equal(round.target,100);assert.equal(round.remaining,120);
 tickRound(round,120,550);assert.equal(round.result,'failed');startRound(round,550);assert.equal(round.remaining,120);
});
