import test from 'node:test';
import assert from 'node:assert/strict';
import {chooseCustomerOrder,initialCustomers,tickCustomers} from '../dist/customers.js';
import {initialStations} from '../dist/stations.js';

test('milk orders require available servings, including prepared and either player’s held supply',()=>{
 const kitchen=initialStations();
 for(const roll of [0,.5,.99])assert.equal(chooseCustomerOrder(kitchen,null,()=>roll),'coffee');
 for(const supply of [{groceryMilk:1},{milk:{amount:1}},{brew:{drink:'latte'}},{held:'milk'},{held:'latte'},{loose:{a:'milk'}},{loose:{a:'latte'}}]){
  const stocked={...kitchen,...supply};
  assert.equal(chooseCustomerOrder(stocked,null,()=>0),'coffee');
  assert.equal(chooseCustomerOrder(stocked,null,()=>.99),'latte');
 }
 assert.equal(chooseCustomerOrder(kitchen,'milk',()=>.99),'latte');
 assert.equal(chooseCustomerOrder(kitchen,'latte',()=>.99),'latte');
});
test('customers accept only their requested drink and milk coffee earns the extra dollar',()=>{
 for(const order of ['coffee','latte']){
  const kitchen=initialStations(),customers=initialCustomers();
  customers.people=[{phase:'waiting',elapsed:0,order}];
  kitchen.loose['order-counter']=order==='coffee'?'latte':'coffee';
  tickCustomers(customers,kitchen,0);assert.equal(customers.money,0);assert.equal(customers.people[0].phase,'waiting');
  kitchen.loose['order-counter']=order;tickCustomers(customers,kitchen,0);
  assert.equal(customers.money,order==='latte'?7:6);assert.equal(kitchen.loose['order-counter'],undefined);
 }
});
test('new customers stop requesting milk after the supply runs out; existing orders stay fixed',()=>{
 const kitchen=initialStations(),customers=initialCustomers();
 customers.people=[{phase:'waiting',elapsed:0,order:'latte'},{phase:'queued',elapsed:0,order:'coffee'}];
 tickCustomers(customers,kitchen,0);assert.equal(customers.people[0].order,'latte');
 kitchen.loose['order-counter']='latte';tickCustomers(customers,kitchen,0);
 assert.equal(customers.people[1].phase,'arriving');assert.equal(customers.people[1].order,'coffee');
});
