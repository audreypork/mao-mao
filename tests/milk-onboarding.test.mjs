import test from 'node:test';
import assert from 'node:assert/strict';
import {initialCustomers,tickCustomers} from '../dist/customers.js';
import {milkLessonHint,milkLessonPaused} from '../dist/milk-onboarding.js';
import {takeFridgeMilk,startAutoMilk} from '../dist/milk.js';
test('milk training starts at arrival, persists through preparation, and ends on serving',()=>{
 const kitchen={groceryMilk:3,held:null,loose:{},stations:[],returns:[]},customers=initialCustomers(kitchen);
 assert.equal(milkLessonPaused(kitchen,customers),false);assert.equal(milkLessonHint(kitchen),null);
 tickCustomers(customers,kitchen,1.7);assert.equal(milkLessonPaused(kitchen,customers),true);
 assert.match(milkLessonHint(kitchen).text,/This customer wants a milk coffee/);
 assert.match(milkLessonHint(kitchen,{near:'fridge'}).text,/Press F/);
 assert.match(milkLessonHint(kitchen,{fridgeOpen:true}).text,/Click the milk/);
 takeFridgeMilk(kitchen);assert.equal(milkLessonHint(kitchen).target,'coffee');
 startAutoMilk(kitchen);assert.equal(milkLessonHint(kitchen).target,'cups');assert.equal(milkLessonPaused(kitchen,customers),true);
 tickCustomers(customers,kitchen,0);assert.equal(customers.people[0].elapsed,0);
 kitchen.held='clean';assert.equal(milkLessonHint(kitchen).target,'coffee');
 kitchen.held=null;kitchen.brew={remaining:0,drink:'latte'};assert.match(milkLessonHint(kitchen).text,/ready/);
 kitchen.held='latte';assert.equal(milkLessonHint(kitchen).target,'order-counter');
 kitchen.held=null;kitchen.loose['order-counter']='latte';tickCustomers(customers,kitchen,0);
 assert.equal(milkLessonPaused(kitchen,customers),false);assert.equal(milkLessonHint(kitchen),null);assert.equal(kitchen.milkLesson.complete,true);
});
test('empty fridge skips training and an interrupted lesson can resume',()=>{
 const kitchen={groceryMilk:0,held:null,loose:{}};
 assert.equal(initialCustomers(kitchen).people[0].order,'coffee');assert.equal(kitchen.milkLesson,undefined);
 kitchen.groceryMilk=1;const customers=initialCustomers(kitchen);customers.people[0].phase='waiting';milkLessonPaused(kitchen,customers);
 kitchen.held='coffee';assert.match(milkLessonHint(kitchen).text,/Put the coffee back/);
 kitchen.held=null;assert.equal(milkLessonHint(kitchen).target,'fridge');
 assert.equal(initialCustomers(kitchen).people[0].order,'latte');
});
