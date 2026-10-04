import test from 'node:test';
import assert from 'node:assert/strict';
import {startCoffeeLesson,coffeeLessonPaused,coffeeLessonHint} from '../dist/coffee-onboarding.js';
import {initialStations,interactCup,tickCoffee} from '../dist/stations.js';
import {initialCustomers,tickCustomers} from '../dist/customers.js';
import {initialRound,startRound,tickRound} from '../dist/rounds.js';
test('first Play pauses the clock and guides cup, machine, brewing, pickup and serving',()=>{
 const kitchen=initialStations(),customers=initialCustomers(kitchen),round=initialRound();
 assert.equal(coffeeLessonHint(kitchen),null);startRound(round,0);startCoffeeLesson(kitchen,round);
 assert.equal(coffeeLessonPaused(kitchen,customers),true);tickRound(round,2,0,coffeeLessonPaused(kitchen,customers));assert.equal(round.remaining,90);
 assert.match(coffeeLessonHint(kitchen).text,/WASD/);assert.match(coffeeLessonHint(kitchen,{near:'cups'}).text,/Press F/);
 tickCustomers(customers,kitchen,1.7);interactCup(kitchen,'counter-3');assert.equal(coffeeLessonHint(kitchen).target,'coffee');
 interactCup(kitchen,'counter-1');assert.match(coffeeLessonHint(kitchen,{near:'coffee'}).text,/open the coffee machine/);
 kitchen.brew.manual=false;tickCoffee(kitchen,2.5);assert.match(coffeeLessonHint(kitchen).text,/ready/);
 interactCup(kitchen,'counter-1');assert.equal(coffeeLessonHint(kitchen).target,'order-counter');
 tickCustomers(customers,kitchen,0);assert.equal(customers.people[0].elapsed,0);
 interactCup(kitchen,'order-counter');tickCustomers(customers,kitchen,0);assert.equal(coffeeLessonPaused(kitchen,customers),false);assert.equal(coffeeLessonHint(kitchen),null);
 startCoffeeLesson(kitchen,{number:2});assert.equal(coffeeLessonHint(kitchen),null);
});
test('putting a cup down and closing the machine preserve the next instruction',()=>{
 const kitchen=initialStations();startCoffeeLesson(kitchen,{number:1});kitchen.loose['counter-2']='clean';
 assert.equal(coffeeLessonHint(kitchen).target,'counter-2');assert.match(coffeeLessonHint(kitchen,{near:'counter-2'}).text,/Press F/);
 kitchen.loose={};kitchen.brew={manual:true,remaining:2.5};assert.match(coffeeLessonHint(kitchen).text,/prepare your coffee/);
});
