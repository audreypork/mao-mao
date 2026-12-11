import test from 'node:test';
import assert from 'node:assert/strict';
import {initialCustomers,tickCustomers} from '../dist/customers.js';
import {milkLessonHint,milkLessonPaused} from '../dist/milk-onboarding.js';
import {takeFridgeMilk,startAutoMilk} from '../dist/milk.js';
test('milk training starts at arrival, persists through preparation, and ends on serving',()=>{
 const kitchen={fridgePlaced:true,iceLesson:{complete:true},held:null,loose:{},stations:[{id:'coffee',counter:'counter-1'}],returns:[]},customers=initialCustomers(kitchen);
 // auds (Dec 11): the lesson starts as soon as the new order pops up, while the Rat is still walking in.
 assert.equal(customers.people[0].phase,'arriving');assert.equal(milkLessonPaused(kitchen,customers),true);assert.equal(milkLessonHint(kitchen).target,'cups');
 tickCustomers(customers,kitchen,1.7);assert.equal(milkLessonPaused(kitchen,customers),true);
 // auds (Dec 11): from the start: cup, coffee machine, milk from the fridge, then make the coffee.
 assert.equal(milkLessonHint(kitchen).target,'cups');assert.equal(milkLessonHint(kitchen).text,'Go to the cup station');
 kitchen.held='clean';assert.equal(milkLessonHint(kitchen).target,'coffee');
 kitchen.held=null;kitchen.brew={inputCup:'clean',remaining:2.5,manual:true,waiting:true,prep:0,drink:'coffee'};
 assert.match(milkLessonHint(kitchen).text,/^Walk to fridge$/);
 assert.match(milkLessonHint(kitchen,{near:'fridge'}).text,/^Press F to open$/);
 assert.equal(milkLessonHint(kitchen,{fridgeOpen:true}).text,'');
 takeFridgeMilk(kitchen);assert.equal(milkLessonHint(kitchen).target,'coffee');
 startAutoMilk(kitchen);assert.equal(milkLessonHint(kitchen).target,'coffee');assert.equal(milkLessonHint(kitchen,{near:'coffee'}).text,'Press F to use');assert.equal(milkLessonPaused(kitchen,customers),true);
 tickCustomers(customers,kitchen,0);assert.equal(customers.people[0].elapsed,0);
 kitchen.milk=null;kitchen.brew.drink='latte';assert.equal(milkLessonHint(kitchen).target,'coffee','milk already poured in: no second fridge trip');
 kitchen.held=null;kitchen.brew={remaining:0,drink:'latte'};assert.match(milkLessonHint(kitchen).text,/^Pick up your coffee$/);
 kitchen.held='latte';assert.equal(milkLessonHint(kitchen).target,'order-counter');
 kitchen.held=null;kitchen.loose['order-counter']='latte';tickCustomers(customers,kitchen,0);
 assert.equal(milkLessonPaused(kitchen,customers),false);assert.equal(milkLessonHint(kitchen),null);assert.equal(kitchen.milkLesson.complete,true);
});
test('unplaced fridge skips training and an interrupted lesson can resume',()=>{
 const kitchen={fridgePlaced:false,iceLesson:{complete:true},held:null,loose:{}};
 assert.equal(initialCustomers(kitchen).people[0].order,'coffee');assert.equal(kitchen.milkLesson,undefined);
 kitchen.fridgePlaced=true;const customers=initialCustomers(kitchen);customers.people[0].phase='waiting';milkLessonPaused(kitchen,customers);
 kitchen.held='coffee';assert.match(milkLessonHint(kitchen).text,/^Walk to coffee machine$/);
 kitchen.held=null;assert.equal(milkLessonHint(kitchen).target,'cups');
 assert.equal(initialCustomers(kitchen).people[0].order,'latte');
});
