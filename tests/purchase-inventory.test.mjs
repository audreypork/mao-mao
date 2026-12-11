import {cash} from '../dist/money-format.js';
import {bestShiftProfit} from '../dist/progression.js';
import {bindMachineAliases,migrateMachines} from '../dist/machines.js';
import {purchaseMachine} from '../dist/machine-shop.js';
import test from 'node:test';
import {nextRoundNumber} from '../dist/rounds.js';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {initialUpgrades,purchaseUpgrade} from '../dist/upgrades.js';
import {inventoryItems,kitchenReady} from '../dist/inventory.js';
import {initialLayout} from '../dist/layout.js';
import {initialStations,availableStationCounters,moveStation} from '../dist/stations.js';
import {createPlacementReturn} from '../dist/placement-return.js';

const source=fs.readFileSync(new URL('../dist/game.js',import.meta.url),'utf8');
function setup(){
 const layout=initialLayout(),countertops=initialStations(),upgrades=initialUpgrades();
 const model=()=>({userData:{},traverse(){}});
 const context=vm.createContext({
  layout,countertops,upgrades,customers:{money:500},round:{phase:'finished',number:3,result:'passed',earned:60},
  placementReturn:createPlacementReturn(),planning:{},purchaseSerial:0,displayedMoney:0,dashCooldown:0,inventoryOpen:false,
  cash,bestShiftProfit,bindMachineAliases,migrateMachines,purchaseMachine,ensureNetworkModels(){},purchaseUpgrade,nextRoundNumber,availableStationCounters,spareCounterTile:()=>({column:1,row:3}),
  art:{station:model},buildCounter:model,stationModels:new Map(),furniture:new Map(),
  counterPaint:{main:{color:{set(){}}},dark:{color:{set(){}}}},
  syncStations(){},syncFurniture(){},resetRoundCups(){},refreshCups(){},clearInput(){},
  cafeAudio:{purchase(){}},$:()=>({}),queueMicrotask:fn=>fn(),
  setSharedShop(open){context.shopOpen=open},
  updateInventory(){context.inventoryDisabled=inventoryItems(layout,countertops).length===0}
 });
 for(const [start,end] of [
  ['function applyUpgrade(','// Preview an inventory'],
  ['function openPurchasedInventory(','let inventorySignature'],
  ['function buyNow(','shop=createShop(']
 ])vm.runInContext(source.slice(source.indexOf(start),source.indexOf(end)),context);
 return context;
}
for(const id of ['matcha','counter']){
 test(id+' purchase enters placement without opening an inventory',()=>{
  const c=setup();
  if(id==='counter')Object.assign(c.upgrades,{matcha:true,fridge:true});
  assert.equal(kitchenReady(c.layout,c.countertops),true);
  assert.equal(vm.runInContext("buyNow('"+id+"')",c).ok,true);
  const itemId=id==='counter'?'counter-extra':id;
  assert.ok(inventoryItems(c.layout,c.countertops).some(item=>item.id===itemId));
  assert.equal(c.inventoryOpen,false);
  assert.equal(c.inventoryDisabled,false);
  assert.equal(c.shopOpen,false);
  assert.equal(c.placementReturn.pending,true,'Upgrades reopens once the purchase is placed');
  assert.equal(kitchenReady(c.layout,c.countertops),false);
  if(id==='matcha'){
   const target=availableStationCounters(c.countertops,c.layout)[0];
   assert.equal(moveStation(c.countertops,c.layout,id,target.id),true);
  }else c.layout.find(item=>item.id===itemId).stored=false;
  assert.equal(kitchenReady(c.layout,c.countertops),true);
 });
}
test('failed purchases do not add inventory or open it',()=>{
 const c=setup();c.customers.money=0;
 assert.equal(vm.runInContext("buyNow('matcha')",c).ok,false);
 assert.equal(inventoryItems(c.layout,c.countertops).length,0);
 assert.equal(c.inventoryOpen,false);
});
test('guest purchases enter placement when the guest receives the purchase',()=>{
 const c=setup();
 assert.equal(vm.runInContext("buyNow('matcha',null,'guest')",c).ok,true);
 assert.equal(c.inventoryOpen,false);
 assert.ok(inventoryItems(c.layout,c.countertops).some(item=>item.id==='matcha'));
 Object.assign(c,{catCustomisation:null,lastPlanningRevision:-1,lastPurchaseSerial:0,syncingPlanning:false,
  shop:{active:false,setTab(){},setVote(){}},voteLooks:()=>({})});
 vm.runInContext(source.slice(source.indexOf('function applyPlanning('),source.indexOf("$('openShop').onclick")),c);
 c.next={revision:1,open:false,purchase:c.planning.purchase};
 vm.runInContext('applyPlanning(next)',c);
 assert.equal(c.inventoryOpen,false);
 assert.equal(c.inventoryDisabled,false);
});
