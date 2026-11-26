import test from 'node:test';
import assert from 'node:assert/strict';
import {startCoffeeLesson,coffeeLessonPaused,coffeeLessonHint} from '../dist/coffee-onboarding.js';
import {initialStations,interactCup,tickCoffee} from '../dist/stations.js';
import {initialCustomers,tickCustomers} from '../dist/customers.js';
import {initialRound,startRound,tickRound,resetRoundCups} from '../dist/rounds.js';
test('first Play pauses the clock and guides cup, machine, brewing, pickup and serving',()=>{
 const kitchen=initialStations(),customers=initialCustomers(kitchen),round=initialRound();
 assert.equal(coffeeLessonHint(kitchen),null);startRound(round,0);startCoffeeLesson(kitchen,round);
 assert.equal(kitchen.stations.find(s=>s.id==='cups').cups,2);
 assert.deepEqual(kitchen.returns,['coffee']);
 assert.equal(coffeeLessonPaused(kitchen,customers),true);tickRound(round,2,0,coffeeLessonPaused(kitchen,customers));assert.equal(round.remaining,120);
 assert.match(coffeeLessonHint(kitchen).text,/WASD/);assert.match(coffeeLessonHint(kitchen,{near:'cups'}).text,/Press F/);
 tickCustomers(customers,kitchen,1.7);interactCup(kitchen,'counter-3');assert.equal(coffeeLessonHint(kitchen).target,'coffee');
 interactCup(kitchen,'counter-1');assert.match(coffeeLessonHint(kitchen,{near:'coffee'}).text,/open the coffee machine/);
 kitchen.brew.manual=false;tickCoffee(kitchen,2.5);assert.match(coffeeLessonHint(kitchen).text,/ready/);
 interactCup(kitchen,'counter-1');assert.equal(coffeeLessonHint(kitchen).target,'order-counter');
 tickCustomers(customers,kitchen,0);assert.equal(customers.people[0].elapsed,0);
 interactCup(kitchen,'order-counter');tickCustomers(customers,kitchen,0);assert.equal(coffeeLessonPaused(kitchen,customers),true);assert.equal(coffeeLessonHint(kitchen).target,null);
 for(const dt of [1.2,3,1.3]){tickCustomers(customers,kitchen,dt,null,true);coffeeLessonPaused(kitchen,customers)}
 assert.deepEqual(kitchen.returns,['coffee']);
 assert.equal(customers.people[0].phase,'returning');
 assert.equal(coffeeLessonHint(kitchen).target,'return-counter');
 assert.match(coffeeLessonHint(kitchen).text,/Ew, someone left/);
 interactCup(kitchen,'return-counter');assert.equal(coffeeLessonHint(kitchen).target,'bin');
 tickCustomers(customers,kitchen,0,null,true);assert.deepEqual(kitchen.returns,['dirty']);
 assert.equal(customers.people[0].phase,'leaving');
 interactCup(kitchen,'bin');assert.equal(kitchen.held,'dirty');
 assert.equal(coffeeLessonHint(kitchen).target,'sink');
 interactCup(kitchen,'counter-6');assert.equal(coffeeLessonPaused(kitchen,customers),true);
 kitchen.sinkCup='clean';assert.equal(coffeeLessonPaused(kitchen,customers),false);assert.equal(coffeeLessonHint(kitchen),null);
 assert.equal(kitchen.stations.find(s=>s.id==='cups').cups+kitchen.returns.length+Number(!!kitchen.sinkCup),3);
 resetRoundCups(kitchen);startCoffeeLesson(kitchen,{number:2});assert.equal(coffeeLessonHint(kitchen),null);
 assert.equal(kitchen.stations.find(s=>s.id==='cups').cups,3);assert.deepEqual(kitchen.returns,[]);
});
test('putting a cup down and closing the machine preserve the next instruction',()=>{
 const kitchen=initialStations();startCoffeeLesson(kitchen,{number:1});kitchen.loose['counter-2']='clean';
 assert.equal(coffeeLessonHint(kitchen).target,'counter-2');assert.match(coffeeLessonHint(kitchen,{near:'counter-2'}).text,/Press F/);
 kitchen.loose={};kitchen.brew={manual:true,remaining:2.5};assert.match(coffeeLessonHint(kitchen).text,/prepare your coffee/);
});

test('tutorial F actions reject unrelated targets and unlock after washing',async()=>{
 const {useStation}=await import('../dist/station-actions.js');
 const kitchen=initialStations();kitchen.upgrades={sink:0};startCoffeeLesson(kitchen,{number:1});
 const cups={id:'counter-3',kind:'counter'},sink={id:'counter-6',kind:'counter'},coffee={id:'counter-1',kind:'counter'},returns={id:'return-counter',kind:'return-counter'};
 useStation(kitchen,{id:'fridge',kind:'fridge'});assert.equal(kitchen.held,null);
 useStation(kitchen,cups);assert.equal(kitchen.held,'clean');
 useStation(kitchen,cups);assert.equal(kitchen.held,'clean');
 useStation(kitchen,{id:'counter-2',kind:'counter'});assert.equal(kitchen.held,'clean');
 useStation(kitchen,coffee);assert.equal(kitchen.held,null);
 kitchen.brew=null;kitchen.coffeeLesson.washing=true;kitchen.coffeeLesson.trash='ready';
 useStation(kitchen,cups);assert.equal(kitchen.held,null);
 useStation(kitchen,returns);assert.equal(kitchen.held,'coffee');
 useStation(kitchen,coffee);assert.equal(kitchen.held,'coffee');
 useStation(kitchen,sink);assert.equal(kitchen.held,'coffee');
 assert.equal(coffeeLessonHint(kitchen,{extraHeld:null}).target,'bin');
 assert.equal(coffeeLessonHint({...kitchen,held:null},{extraHeld:'coffee'}).canInteract,false);
 useStation(kitchen,{id:'bin',kind:'bin'});assert.equal(kitchen.held,'dirty');
 useStation(kitchen,sink);assert.equal(kitchen.sinkCup,'dirty');assert.equal(kitchen.held,null);
 assert.equal(useStation(kitchen,sink),'sink');
 coffeeLessonPaused(kitchen,{served:1,people:[]});kitchen.sinkCup='clean';coffeeLessonPaused(kitchen,{served:1,people:[]});
 useStation(kitchen,sink);assert.equal(kitchen.held,'clean');
});
test('waiting for the first dirty mug advances its return without draining another customer’s patience',()=>{
 const kitchen=initialStations(),customers=initialCustomers(kitchen);customers.people[0]={phase:'walking',elapsed:0,delivered:1};customers.people[1]={phase:'waiting',elapsed:5,order:'coffee'};customers.active=1;
 for(const dt of [1.2,3,1.3])tickCustomers(customers,kitchen,dt,null,true);
 assert.deepEqual(kitchen.returns,['dirty']);assert.equal(customers.people[1].elapsed,5);
});

test('restarting an unfinished lesson restores one mystery cup; completed lessons do not repeat',()=>{
 const kitchen=initialStations();startCoffeeLesson(kitchen,{number:1});
 kitchen.coffeeLesson.trash='picked';resetRoundCups(kitchen);
 startCoffeeLesson(kitchen,{number:1});assert.deepEqual(kitchen.returns,['coffee']);assert.equal(kitchen.coffeeLesson.trash,'waiting');
 assert.equal(kitchen.stations.find(s=>s.id==='cups').cups+kitchen.returns.length,3);
 kitchen.coffeeLesson.complete=true;kitchen.returns=[];
 startCoffeeLesson(kitchen,{number:1});assert.deepEqual(kitchen.returns,[]);
});
