import test from 'node:test';
import assert from 'node:assert/strict';
import {buyMilk,canOrderGroceries} from '../dist/groceries.js';
import {initialCustomers,tickCustomers} from '../dist/customers.js';
import {initialStations} from '../dist/stations.js';
import {resetRoundCups} from '../dist/rounds.js';
test('milk is locked until after round 2 and insufficient funds never change stock or money',()=>{
 const kitchen=initialStations(),wallet={money:5};assert.equal(buyMilk(kitchen,wallet,{number:1,phase:'finished'}).ok,false);assert.equal(wallet.money,5);assert.equal(kitchen.groceryMilk,undefined);
 wallet.money=4;assert.equal(buyMilk(kitchen,wallet,{number:3,phase:'finished'}).ok,false);assert.equal(wallet.money,4);
 wallet.money=5;assert.equal(buyMilk(kitchen,wallet,{number:3,phase:'finished'}).ok,true);assert.equal(wallet.money,0);assert.equal(kitchen.groceryMilk,10);
 resetRoundCups(kitchen);assert.equal(kitchen.groceryMilk,10);
});
test('only prepared milk coffee earns the bonus; plain coffee does not use fridge stock',()=>{
 const kitchen=initialStations(),customers=initialCustomers();customers.money=5;buyMilk(kitchen,customers,{number:3,phase:'finished'});
 for(const drink of ['coffee','latte']){customers.people=[{phase:'waiting',elapsed:0,order:'coffee'}];customers.active=0;kitchen.loose['order-counter']=drink;tickCustomers(customers,kitchen,0)}
 assert.equal(customers.money,13);assert.equal(kitchen.groceryMilk,10);
});
test('matcha and unaccepted drinks do not consume milk; restocking adds servings',()=>{
 const kitchen=initialStations(),customers=initialCustomers();customers.money=20;buyMilk(kitchen,customers,{number:3,phase:'finished'});buyMilk(kitchen,customers,{number:4,phase:'finished'});assert.equal(kitchen.groceryMilk,20);
 customers.people=[{phase:'waiting',elapsed:0,order:'matcha'}];kitchen.loose['order-counter']='coffee';tickCustomers(customers,kitchen,0);assert.equal(kitchen.groceryMilk,20);
 kitchen.loose['order-counter']='matcha';tickCustomers(customers,kitchen,0);assert.equal(kitchen.groceryMilk,20);assert.equal(customers.money,16);
});
test('checkout buys the whole quantity atomically and rejects invalid quantities',()=>{
 const kitchen=initialStations(),wallet={money:15};
 assert.equal(buyMilk(kitchen,wallet,{number:3,phase:'finished'},2).ok,true);assert.equal(wallet.money,5);assert.equal(kitchen.groceryMilk,20);
 assert.equal(buyMilk(kitchen,wallet,{number:3,phase:'finished'},2).ok,false);assert.equal(wallet.money,5);assert.equal(kitchen.groceryMilk,20);
 for(const quantity of [0,-1,1.5,100,NaN,Infinity,'2'])assert.equal(buyMilk(kitchen,wallet,{number:3,phase:'finished'},quantity).ok,false);
 assert.equal(wallet.money,5);assert.equal(kitchen.groceryMilk,20);
});

 test('groceries unlock after round 2 and cannot be ordered during any round',()=>{
  assert.equal(canOrderGroceries({number:2,phase:'finished'}),true);
  for(const number of [0,1,2,3,10]){
   const kitchen=initialStations(),wallet={money:100};
   assert.equal(buyMilk(kitchen,wallet,{number,phase:'playing'},2).ok,false);
   assert.equal(wallet.money,100);assert.equal(kitchen.groceryMilk,undefined);
  }
  const kitchen=initialStations(),wallet={money:10};
  assert.equal(buyMilk(kitchen,wallet,{number:2,phase:'finished'},2).ok,true);
  assert.equal(wallet.money,0);assert.equal(kitchen.groceryMilk,20);
 });
