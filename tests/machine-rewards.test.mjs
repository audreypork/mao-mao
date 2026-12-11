import test from 'node:test';
import assert from 'node:assert/strict';
import {grantMachineRewards} from '../dist/machine-rewards.js';
import {purchaseMachine,machineCatalogue} from '../dist/machine-shop.js';
import {initialStations} from '../dist/stations.js';
import {migrateMachines} from '../dist/machines.js';
import {initialUpgrades} from '../dist/upgrades.js';
import {initialLayout} from '../dist/layout.js';
import {initialRound} from '../dist/rounds.js';
import {initialCustomers} from '../dist/customers.js';
import {createSaveStore} from '../dist/save-games.js';
function cafe(){const upgrades=initialUpgrades(),kitchen=initialStations();kitchen.upgrades=upgrades;migrateMachines(kitchen);return{upgrades,kitchen,layout:initialLayout(),round:{...initialRound(),number:1,phase:'finished',earned:120},customers:initialCustomers(),player:{x:0,z:0,angle:0},look:{}}}
const count=g=>g.kitchen.stations.length+g.layout.length;
function reload(g){const data=new Map(),storage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};createSaveStore(storage).save(0,g);const loaded=createSaveStore(storage).load(0);loaded.kitchen.upgrades=loaded.upgrades;return loaded}
test('fresh unlock grants one free matcha, fridge and ice unit for existing placement',()=>{
 const g=cafe(),money=g.customers.money;assert.equal(grantMachineRewards(g.kitchen,g.layout,g.round),true);
 assert.equal(g.kitchen.stations.find(m=>m.type==='matcha').counter,null);
 for(const kind of ['fridge','ice-dispenser'])assert.equal(g.layout.find(p=>p.kind===kind).stored,true);
 assert.equal(g.customers.money,money);const n=count(g);assert.equal(grantMachineRewards(g.kitchen,g.layout,g.round),false);assert.equal(count(g),n);
});
test('save and reload retains claimed rewards and never grants duplicates',()=>{
 let g=cafe();grantMachineRewards(g.kitchen,g.layout,g.round);const n=count(g);g=reload(g);assert.equal(grantMachineRewards(g.kitchen,g.layout,g.round),false);assert.equal(count(g),n);
});
test('older cafe with an existing machine does not receive a second free one',()=>{
 const g=cafe();grantMachineRewards(g.kitchen,g.layout,g.round);delete g.kitchen.machineUnlocks;delete g.round.fridgeGiftClaimed;delete g.round.iceGiftClaimed;
 const n=count(g);assert.equal(grantMachineRewards(g.kitchen,g.layout,g.round),false);assert.equal(count(g),n);
});
for(const type of ['coffee','sink','matcha','fridge','ice-dispenser'])test('free '+type+' cannot be sold, while paid units can be refunded',()=>{
 let g=cafe();grantMachineRewards(g.kitchen,g.layout,g.round);const id=['fridge','ice-dispenser'].includes(type)?g.layout.find(p=>p.kind===type).id:g.kitchen.stations.find(m=>m.type===type).id;
 const money=g.customers.money,before=JSON.stringify({kitchen:g.kitchen,layout:g.layout});assert.equal(purchaseMachine(g.kitchen,g.customers,'machine:sell:'+id,g.layout).ok,false);assert.equal(g.customers.money,money);assert.equal(JSON.stringify({kitchen:g.kitchen,layout:g.layout}),before);
 g=reload(g);const n=count(g);assert.equal(grantMachineRewards(g.kitchen,g.layout,g.round),false);assert.equal(count(g),n);
 assert.ok(machineCatalogue(g.kitchen,2,80,g.layout).some(m=>m.id==='machine:new:'+type));g.customers.money=100;
 const purchase=purchaseMachine(g.kitchen,g.customers,'machine:new:'+type,g.layout);assert.equal(purchase.ok,true);assert.equal(g.customers.money,70);
 assert.equal(purchaseMachine(g.kitchen,g.customers,'machine:sell:'+purchase.machineId,g.layout).ok,true);assert.equal(g.customers.money,100);
 assert.equal(purchaseMachine(g.kitchen,g.customers,'machine:sell:'+purchase.machineId,g.layout).ok,false);
});
test('paid machine upgrades are refunded without changing other owned units',()=>{
 const g=cafe();g.customers.money=200;const before=g.kitchen.stations.length;
 const bought=purchaseMachine(g.kitchen,g.customers,'machine:new:coffee',g.layout);purchaseMachine(g.kitchen,g.customers,'machine:upgrade:'+bought.machineId,g.layout);
 assert.equal(g.customers.money,145);purchaseMachine(g.kitchen,g.customers,'machine:sell:'+bought.machineId,g.layout);assert.equal(g.customers.money,200);assert.equal(g.kitchen.stations.length,before);
});
