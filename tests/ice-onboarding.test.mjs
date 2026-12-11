import test from 'node:test';
import assert from 'node:assert/strict';
import {initialStations,tickCoffee} from '../dist/stations.js';
import {initialCustomers,tickCustomers} from '../dist/customers.js';
import {iceLessonHint,iceLessonPaused} from '../dist/ice-onboarding.js';
import {useStation} from '../dist/station-actions.js';
import {initialRound,startRound,tickRound} from '../dist/rounds.js';
import {nearbyDrinkFixture} from '../dist/fridge-interaction.js';
import {centerOf} from '../dist/layout.js';

test('freezer lesson only guides ice and pauses time until ice is added',()=>{
 const kitchen=initialStations();kitchen.iceDispenserPlaced=true;
 const customers=initialCustomers(kitchen,4),round=initialRound();startRound(round,0);
 assert.equal(customers.people[0].order,'iced-coffee');assert.equal(iceLessonHint(kitchen),null);
 tickCustomers(customers,kitchen,1.7);assert.equal(iceLessonPaused(kitchen,customers),true);
 // auds (Dec 11): the lesson starts at the cup station, not once the coffee is made.
 assert.equal(iceLessonHint(kitchen).target,'cups');
 useStation(kitchen,{id:'counter-3',kind:'counter'});assert.equal(kitchen.held,'clean');assert.equal(iceLessonHint(kitchen).target,'coffee');
 useStation(kitchen,{id:'counter-1',kind:'counter'});assert.equal(iceLessonHint(kitchen,{near:'coffee'}).text,'Press F to use');kitchen.brew.manual=false;tickCoffee(kitchen,3);
 assert.equal(iceLessonHint(kitchen).text,'Pick up your coffee');
 useStation(kitchen,{id:'counter-1',kind:'counter'});assert.equal(kitchen.held,'coffee');
 assert.match(iceLessonHint(kitchen,{near:'ice-dispenser'}).text,/Press F to add ice/);
 
 tickRound(round,300,0,iceLessonPaused(kitchen,customers));tickCustomers(customers,kitchen,300,null,true);
 assert.equal(round.remaining,90);assert.equal(customers.people[0].elapsed,0);
 useStation(kitchen,{id:'ice-dispenser',kind:'ice-dispenser'});assert.equal(kitchen.held,'iced-coffee');assert.equal(iceLessonPaused(kitchen,customers),false);
 useStation(kitchen,{id:'order-counter',kind:'order-counter'});tickCustomers(customers,kitchen,0);
 assert.equal(iceLessonPaused(kitchen,customers),false);assert.equal(iceLessonHint(kitchen),null);
 const saved=JSON.parse(JSON.stringify(kitchen));initialCustomers(saved,5);assert.equal(saved.iceLesson.complete,true);assert.equal(iceLessonHint(saved),null);
});
test('incomplete training retries from the cup station',()=>{
 const kitchen=initialStations();kitchen.iceDispenserPlaced=true;
 let customers=initialCustomers(kitchen,4);tickCustomers(customers,kitchen,1.7);iceLessonPaused(kitchen,customers);
 assert.equal(iceLessonHint(kitchen).target,'cups');
 kitchen.held='coffee';assert.equal(iceLessonHint(kitchen).text,'Go to ice machine');
 customers=initialCustomers(kitchen,4);assert.equal(customers.people[0].order,'iced-coffee');assert.equal(kitchen.iceLesson.started,false);
});
test('with a fridge the first iced order is an iced latte: milk at the fridge, then ice',()=>{
 const kitchen=initialStations();kitchen.iceDispenserPlaced=true;kitchen.fridgePlaced=true;
 const customers=initialCustomers(kitchen,4);assert.equal(customers.people[0].order,'iced-latte');
 tickCustomers(customers,kitchen,1.7);assert.equal(iceLessonPaused(kitchen,customers),true);
 kitchen.held='coffee';assert.deepEqual(iceLessonHint(kitchen),{target:'fridge',canInteract:true,text:'Go to fridge'});
 assert.equal(iceLessonHint(kitchen,{near:'fridge'}).text,'Press F to add milk');
 kitchen.held='cold:latte';assert.equal(iceLessonHint(kitchen).text,'Go to ice machine');
 assert.equal(iceLessonHint(kitchen,{near:'ice-dispenser'}).text,'Press F to add ice');
 kitchen.held='iced-latte';assert.equal(iceLessonHint(kitchen),null);
});
test('every dispenser side and corner accepts eligible drinks regardless of facing or rotation',()=>{
 const fridge={id:'ice-dispenser',kind:'ice-dispenser',column:2,row:2,rotation:0},c=centerOf(2,2);
 for(const held of ['coffee','cold:latte','matcha','cold:matcha-latte'])for(let rotation=0;rotation<4;rotation++)for(const [x,z] of [[1.2,0],[-1.2,0],[0,1.2],[0,-1.2],[1.1,1.1],[-1.1,-1.1]]){
  fridge.rotation=rotation;const kitchen=initialStations();kitchen.iceDispenserPlaced=true;kitchen.held=held;
  const target=nearbyDrinkFixture([fridge],{x:c.x+x,z:c.z+z,angle:rotation*Math.PI/2},kitchen);
  assert.equal(target,fridge);useStation(kitchen,target);assert.equal(kitchen.held,'iced-'+held.replace('cold:',''));
 }
 const kitchen={iceDispenserPlaced:true,held:'coffee'},player={...c,angle:0};
 assert.equal(nearbyDrinkFixture([{...fridge,stored:true}],player,kitchen),null);
 assert.equal(nearbyDrinkFixture([fridge],{x:c.x+3,z:c.z},kitchen),null);
 for(const held of [null,'clean','milk','iced-coffee'])assert.equal(nearbyDrinkFixture([fridge],player,{...kitchen,held}),null);
 assert.equal(nearbyDrinkFixture([fridge],player,{...kitchen,iceDispenserPlaced:false}),fridge);
});
