import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {initialCustomers} from '../dist/customers.js';
import {preparationCustomers} from '../dist/order-queue.js';
// auds (Dec 10): recipe lessons (milk, ice, matcha) can come after hiring, so hired staff keep working
// during them, but leave the lesson rat's drink for the player to make.
test('the lesson rat is marked and hidden from staff prep',()=>{
 const kitchen={fridgePlaced:true,iceLesson:{complete:true},held:null,loose:{},stations:[{id:'coffee',counter:'counter-1'}],returns:[]};
 const customers=initialCustomers(kitchen);
 assert.equal(customers.people[0].order,'latte');assert.equal(customers.people[0].lesson,true);
 assert.equal(preparationCustomers(customers).some(p=>p.customer===customers.people[0]),false);
 customers.people[0].phase='waiting';
 assert.equal(preparationCustomers(customers).some(p=>p.customer===customers.people[0]),false);
});
test('ordinary rats are still prepared by staff',()=>{
 const kitchen={milkLesson:{complete:true},held:null,loose:{},stations:[{id:'coffee',counter:'counter-1'}],returns:[]};
 const customers=initialCustomers(kitchen);
 assert.equal(customers.people[0].lesson,undefined);
 assert.equal(preparationCustomers(customers)[0].customer,customers.people[0]);
});
test('staff keep ticking while a recipe lesson pauses the clock',()=>{
 const source=fs.readFileSync(new URL('../dist/game.js',import.meta.url),'utf8');
 assert.doesNotMatch(source,/recipeTrainingPaused\(\)&&tickStaff\(/);
});
