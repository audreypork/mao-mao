import test from 'node:test';
import assert from 'node:assert/strict';
import {initialStations} from '../dist/stations.js';
import {initialCustomers,tickCustomers} from '../dist/customers.js';
import {useStation} from '../dist/station-actions.js';
import {takeFridgeMilk,tickAutoMilk} from '../dist/milk.js';
import {stationPatch,applyStationPatch,clone,recoverHeldItem} from '../dist/multiplayer-state.js';
test('guest coffee preparation and host milk steaming survive snapshot serialization and earn one bonus',()=>{
 const host=initialStations();host.fridgePlaced=true;takeFridgeMilk(host);useStation(host,{kind:'counter',id:'counter-1'});tickAutoMilk(host,3);
 const guest=clone(host);guest.brew={manual:false,prep:5,remaining:0,drink:'coffee'};
 assert.equal(applyStationPatch(host,'coffee',stationPatch(guest,'coffee')),true);tickAutoMilk(host,0);
 assert.equal(host.brew.drink,'latte');assert.equal(host.milk,null);assert.equal(clone(host).brew.drink,'latte');
 useStation(host,{kind:'counter',id:'counter-1'});assert.equal(host.held,'latte');useStation(host,{kind:'order-counter',id:'order-counter'});
 const customers=initialCustomers();customers.people[0].order='latte';tickCustomers(customers,host,1.8);assert.equal(customers.money,7);tickCustomers(customers,host,.1);assert.equal(customers.money,7);assert.equal(host.fridgePlaced,true);
});
test('disconnect discards unlimited milk and preserves cup recovery separately',()=>{
 const k={fridgePlaced:true},p={held:'milk'},queue=[];recoverHeldItem(k,p,queue);recoverHeldItem(k,p,queue);assert.equal(k.groceryMilk,undefined);assert.deepEqual(queue,[]);p.held='dirty';recoverHeldItem(k,p,queue);assert.deepEqual(queue,['dirty']);
});
