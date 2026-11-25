import test from 'node:test';
import assert from 'node:assert/strict';
import {chooseCustomerOrder,initialCustomers,tickCustomers} from '../dist/customers.js';
import {initialStations} from '../dist/stations.js';

test('milk and iced orders unlock with the placed fridge regardless of held ingredients',()=>{
 const kitchen=initialStations();
 for(const roll of [0,.5,.99])assert.equal(chooseCustomerOrder(kitchen,null,()=>roll),'coffee');
 kitchen.fridgePlaced=true;kitchen.iceDispenserPlaced=true;assert.equal(chooseCustomerOrder(kitchen,null,()=>.99),'latte');assert.equal(chooseCustomerOrder(kitchen,null,()=>0),'iced-coffee');
 assert.equal(chooseCustomerOrder({...kitchen,fridgePlaced:false},'milk',()=>.99),'coffee');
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
test('locked fridge limits new orders without changing existing tickets',()=>{
 const kitchen=initialStations(),customers=initialCustomers();
 customers.people=[{phase:'waiting',elapsed:0,order:'latte'},{phase:'queued',elapsed:0,order:'coffee'}];
 tickCustomers(customers,kitchen,0);assert.equal(customers.people[0].order,'latte');
 kitchen.loose['order-counter']='latte';tickCustomers(customers,kitchen,0);
 assert.equal(customers.people[1].phase,'arriving');assert.equal(customers.people[1].order,'coffee');
});
