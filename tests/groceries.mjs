import test from 'node:test';
import assert from 'node:assert/strict';
import {buyMilk} from '../dist/groceries.js';
import {initialCustomers,tickCustomers} from '../dist/customers.js';
import {initialStations} from '../dist/stations.js';
import {resetRoundCups} from '../dist/rounds.js';
test('milk is locked until round 3 and insufficient funds never change stock or money',()=>{
 const kitchen=initialStations(),wallet={money:5};assert.equal(buyMilk(kitchen,wallet,2).ok,false);assert.equal(wallet.money,5);assert.equal(kitchen.groceryMilk,undefined);
 wallet.money=4;assert.equal(buyMilk(kitchen,wallet,3).ok,false);assert.equal(wallet.money,4);
 wallet.money=5;assert.equal(buyMilk(kitchen,wallet,3).ok,true);assert.equal(wallet.money,0);assert.equal(kitchen.groceryMilk,10);
 resetRoundCups(kitchen);assert.equal(kitchen.groceryMilk,10);
});
test('exactly ten coffee sales receive a $1 milk bonus, then the usual price returns',()=>{
 const kitchen=initialStations(),customers=initialCustomers();customers.money=5;buyMilk(kitchen,customers,3);
 for(let n=0;n<11;n++){customers.people=[{phase:'waiting',elapsed:0,order:'coffee'}];customers.active=0;kitchen.loose['order-counter']='coffee';tickCustomers(customers,kitchen,0)}
 assert.equal(customers.money,11*6+10);assert.equal(kitchen.groceryMilk,0);
});
test('matcha and unaccepted drinks do not consume milk; restocking adds servings',()=>{
 const kitchen=initialStations(),customers=initialCustomers();customers.money=20;buyMilk(kitchen,customers,3);buyMilk(kitchen,customers,4);assert.equal(kitchen.groceryMilk,20);
 customers.people=[{phase:'waiting',elapsed:0,order:'matcha'}];kitchen.loose['order-counter']='coffee';tickCustomers(customers,kitchen,0);assert.equal(kitchen.groceryMilk,20);
 kitchen.loose['order-counter']='matcha';tickCustomers(customers,kitchen,0);assert.equal(kitchen.groceryMilk,20);assert.equal(customers.money,16);
});
