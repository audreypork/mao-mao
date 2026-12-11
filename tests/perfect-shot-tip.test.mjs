import test from 'node:test';
import assert from 'node:assert/strict';
import {initialStations} from '../dist/stations.js';
import {initialCustomers,tickCustomers} from '../dist/customers.js';
test('a perfect shot pays its +$1 tip when the coffee reaches the Rat',()=>{
 const kitchen=initialStations(),customers=initialCustomers(kitchen);
 customers.people[0]={phase:'waiting',elapsed:0,order:'coffee',patience:60};customers.active=0;
 kitchen.perfectShots=1;
 const before=customers.money;tickCustomers(customers,kitchen,0);assert.equal(customers.money,before);
 kitchen.loose['order-counter']='coffee';tickCustomers(customers,kitchen,0);
 const plain={...initialCustomers(kitchen)};plain.people[0]={phase:'waiting',elapsed:0,order:'coffee',patience:60};plain.active=0;
 const k2=initialStations();k2.loose['order-counter']='coffee';tickCustomers(plain,k2,0);
 assert.equal(customers.money-before,plain.money+1);assert.equal(kitchen.perfectShots,0);assert.equal(customers.perfectShotTips,1);
});
