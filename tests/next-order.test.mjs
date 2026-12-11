import test from 'node:test';
import assert from 'node:assert/strict';
import {initialCustomers,tickCustomers} from '../dist/customers.js';
import {initialStations,tickCoffee} from '../dist/stations.js';
import {migrateMachines,createMachine,forMachines} from '../dist/machines.js';
import {initialLayout} from '../dist/layout.js';
import {recruitCandidates,hireBarista,assignStaff,staffMembers,startStaffShift,tickStaff} from '../dist/staff.js';
import {syncStaffOrders} from '../dist/staff-orders.js';
function scene(){const kitchen=initialStations();migrateMachines(kitchen);return {kitchen,customers:initialCustomers(kitchen),layout:initialLayout()}}
test('preview remains stable and begins patience only after promotion and arrival',()=>{
 const {kitchen,customers}=scene();tickCustomers(customers,kitchen,1.7);const next=customers.upcoming;assert.ok(next.order);
 tickCustomers(customers,kitchen,10);assert.equal(customers.upcoming,next);assert.equal(next.elapsed,0);
 kitchen.loose['order-counter']='coffee';tickCustomers(customers,kitchen,0);
 assert.equal(customers.people[customers.active],next);assert.equal(next.phase,'arriving');assert.equal(next.elapsed,0);
 assert.notEqual(customers.upcoming,next);tickCustomers(customers,kitchen,1.7);assert.equal(next.phase,'waiting');assert.equal(next.elapsed,0);
});
test('staff prepare the next coffee while the current order waits; tickets survive promotion',()=>{
 const {kitchen:k,customers:c,layout}=scene();k.stations.push(createMachine('matcha','matcha',{counter:'counter-2'}));
 const round={phase:'finished',earned:105};recruitCandidates(k,round,()=>.999);hireBarista(k,round,200);const worker=staffMembers(k)[0];assignStaff(k,round,worker.id,'coffee');startStaffShift(k,{money:200},layout);
 c.people[0]={phase:'waiting',elapsed:0,order:'matcha',totalItems:1};c.upcoming={phase:'queued',elapsed:0,order:'coffee',totalItems:1};
 for(let i=0;i<400&&!k.brew?.drink;i++){tickStaff(k,c,.1,[],null,layout);forMachines(k,'coffee',v=>tickCoffee(v,.1))}
 for(let i=0;i<40;i++){tickStaff(k,c,.1,[],null,layout);forMachines(k,'coffee',v=>tickCoffee(v,.1))}
 assert.equal(k.brew?.drink,'coffee');assert.equal(k.brew.remaining,0);assert.equal(c.people[0].order,'matcha');
 const id=c.upcoming.staffDrinkIds[0].id;k.loose['order-counter']='matcha';tickCustomers(c,k,0);
 syncStaffOrders(k,c,staffMembers(k),null);assert.equal(c.people[c.active].staffDrinkIds[0].id,id);assert.equal(k.brew.drinkId,id);
});
test('preview and prepared ticket survive serialized co-op state',()=>{
 const {kitchen,customers}=scene();tickCustomers(customers,kitchen,1.7);syncStaffOrders(kitchen,customers,[],null);
 const copy=JSON.parse(JSON.stringify(customers));assert.deepEqual(copy.upcoming,customers.upcoming);
});
