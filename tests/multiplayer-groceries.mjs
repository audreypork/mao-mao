import test from 'node:test';
import assert from 'node:assert/strict';
import {buySharedGroceries} from '../dist/shared-groceries.js';
import {initialStations} from '../dist/stations.js';
import {initialCustomers,tickCustomers} from '../dist/customers.js';
import {useStation} from '../dist/station-actions.js';
import {takeFridgeMilk,tickAutoMilk} from '../dist/milk.js';
import {stationPatch,applyStationPatch,clone,recoverHeldItem} from '../dist/multiplayer-state.js';
const round={number:2,phase:'finished'};
test('either player buys with shared cash and duplicate network packets never charge twice',()=>{
 const orders={},k=initialStations(),w={money:20};
 for(const role of ['host','guest']){const request={id:1,round:2,quantity:2};assert.equal(buySharedGroceries(orders,k,w,round,request,role).ok,true);const money=w.money,stock=k.groceryMilk;assert.equal(buySharedGroceries(orders,k,w,round,request,role).ok,false);assert.equal(w.money,money);assert.equal(k.groceryMilk,stock)}
 assert.equal(w.money,0);assert.equal(k.groceryMilk,40);
});
test('simultaneous orders are serialized and stale or invalid requests never spend cash',()=>{
 const orders={},k=initialStations(),w={money:5};assert.equal(buySharedGroceries(orders,k,w,round,{id:1,round:2,quantity:1},'guest').ok,true);
 assert.equal(buySharedGroceries(orders,k,w,round,{id:1,round:2,quantity:1},'host').ok,false);assert.equal(k.groceryMilk,10);assert.equal(w.money,0);
 w.money=20;for(const req of [{id:2,round:1,quantity:1},{id:2,round:2,quantity:-1},{id:3,round:2,quantity:1.5}])assert.equal(buySharedGroceries(orders,k,w,round,req,'guest').ok,false);assert.equal(w.money,20);
 assert.equal(buySharedGroceries(orders,k,w,{number:3,phase:'playing'},{id:4,round:3,quantity:1},'guest').ok,false);
});
test('guest coffee preparation and host milk steaming survive snapshot serialization and earn one bonus',()=>{
 const host=initialStations();host.groceryMilk=1;takeFridgeMilk(host);useStation(host,{kind:'counter',id:'counter-1'});tickAutoMilk(host,3);
 const guest=clone(host);guest.brew={manual:false,prep:5,remaining:0,drink:'coffee'};
 assert.equal(applyStationPatch(host,'coffee',stationPatch(guest,'coffee')),true);tickAutoMilk(host,0);
 assert.equal(host.brew.drink,'latte');assert.equal(host.milk,null);assert.equal(clone(host).brew.drink,'latte');
 useStation(host,{kind:'counter',id:'counter-1'});assert.equal(host.held,'latte');useStation(host,{kind:'order-counter',id:'order-counter'});
 const customers=initialCustomers();customers.people[0].order='latte';tickCustomers(customers,host,1.8);assert.equal(customers.money,7);tickCustomers(customers,host,.1);assert.equal(customers.money,7);assert.equal(host.groceryMilk,0);
});
test('disconnect restores held milk once and preserves LIFO cup recovery separately',()=>{
 const k={groceryMilk:9},p={held:'milk'},queue=[];recoverHeldItem(k,p,queue);recoverHeldItem(k,p,queue);assert.equal(k.groceryMilk,10);assert.deepEqual(queue,[]);p.held='dirty';recoverHeldItem(k,p,queue);assert.deepEqual(queue,['dirty']);
});
