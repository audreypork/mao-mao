import test from 'node:test';
import assert from 'node:assert/strict';
import {initialCustomers} from '../dist/customers.js';
import {milkLessonHint} from '../dist/milk-onboarding.js';
import {takeFridgeMilk,startAutoMilk} from '../dist/milk.js';
test('first stocked round starts with milk coffee and guides coffee, fridge, then machine',()=>{
 const kitchen={groceryMilk:10,held:null,loose:{}};
 assert.equal(initialCustomers(kitchen).people[0].order,'latte');
 assert.equal(milkLessonHint(kitchen),null);
 kitchen.brew={remaining:3,manual:false};assert.equal(milkLessonHint(kitchen),null);
 kitchen.brew.remaining=0;assert.equal(milkLessonHint(kitchen).target,'fridge');
 assert.equal(takeFridgeMilk(kitchen),true);assert.equal(milkLessonHint(kitchen).target,'coffee');
 assert.equal(startAutoMilk(kitchen),true);assert.equal(milkLessonHint(kitchen),null);assert.equal(kitchen.milkLesson.complete,true);
 kitchen.milk=null;kitchen.brew=null;assert.equal(milkLessonHint(kitchen),null);
});
test('empty fridge does not start lesson and interrupted lesson resumes next round',()=>{
 const kitchen={groceryMilk:0,held:null,loose:{}};
 assert.equal(initialCustomers(kitchen).people[0].order,'coffee');assert.equal(kitchen.milkLesson,undefined);
 kitchen.groceryMilk=1;assert.equal(initialCustomers(kitchen).people[0].order,'latte');
 assert.equal(initialCustomers(kitchen).people[0].order,'latte');
 kitchen.held='coffee';assert.match(milkLessonHint(kitchen).text,/Put the coffee back/);
 kitchen.held=null;assert.equal(milkLessonHint(kitchen).target,'fridge');
});
