import {sellMachine} from '../dist/machine-shop.js';
import {tickAutoMatcha} from '../dist/matcha.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {fridgeAvailable,syncFridgeState} from '../dist/fridge.js';
import {deliverFriendFridge,fridgeGiftEligible} from '../dist/friend-gift.js';
import {takeFridgeMilk,returnFridgeMilk,tickAutoMilk} from '../dist/milk.js';
import {iceDrink} from '../dist/drinks.js';
import {initialStations,tickCoffee} from '../dist/stations.js';
import {initialLayout} from '../dist/layout.js';
import {initialUpgrades} from '../dist/upgrades.js';
import {initialRound} from '../dist/rounds.js';
import {initialCustomers,chooseCustomerOrder} from '../dist/customers.js';
import {createSaveStore} from '../dist/save-games.js';
import {createMachine,migrateMachines,machineView} from '../dist/machines.js';
import {useStation} from '../dist/station-actions.js';
import {applyKitchenEdit} from '../dist/cooperation.js';
import {storeInventoryItem} from '../dist/inventory.js';
import {stationPatch,applyStationPatch,acceptsLease,makeLease} from '../dist/multiplayer-state.js';

test('fridge eligibility depends on completed shift profit',()=>{
 assert.equal(fridgeGiftEligible({number:1,phase:'finished',served:20}),false);
 assert.equal(fridgeGiftEligible({number:2,phase:'playing',served:20}),false);
 assert.equal(fridgeGiftEligible({number:2,phase:'finished',earned:25,served:0}),true);
});
test('fridge placement enables unlimited milk but never ice; selling removes access',()=>{
 const layout=initialLayout(),kitchen=initialStations();kitchen.upgrades=initialUpgrades();
 deliverFriendFridge(layout,{number:2,phase:'finished',earned:25},kitchen);
 assert.equal(takeFridgeMilk(kitchen),false);kitchen.held='coffee';assert.equal(iceDrink(kitchen),false);kitchen.held=null;
 assert.equal(applyKitchenEdit(layout,kitchen,{type:'piece',id:'fridge',column:1,row:0,rotation:0}).ok,true);
 assert.equal(fridgeAvailable(kitchen),true);assert.equal(kitchen.upgrades.fridge,true);
 for(let i=0;i<100;i++){
  assert.equal(takeFridgeMilk(kitchen),true);assert.equal(takeFridgeMilk(kitchen),false);assert.equal(returnFridgeMilk(kitchen),true);
  kitchen.held=['coffee','latte','matcha','matcha-latte'][i%4];assert.equal(iceDrink(kitchen),false);kitchen.held=null;
 }
 assert.equal(kitchen.groceryMilk,undefined);assert.equal(chooseCustomerOrder(kitchen,null,()=>.99),'latte');
 layout.find(p=>p.kind==='fridge').purchaseValue=30;
 assert.equal(sellMachine(kitchen,{money:0},'fridge',layout).ok,true);assert.equal(fridgeAvailable(kitchen),false);assert.equal(takeFridgeMilk(kitchen),false);
});
test('unlimited milk prepares drinks independently on additional coffee and matcha machines',()=>{
 const k=initialStations();k.upgrades=initialUpgrades();migrateMachines(k);k.fridgePlaced=true;
 k.stations.push(createMachine('coffee','coffee-2',{level:5,counter:'counter-2'}),createMachine('matcha','matcha-2',{level:2,counter:'counter-4'}));
 for(let i=0;i<3;i++){k.held='clean';useStation(k,{kind:'counter',id:'counter-2'})}tickCoffee(k,3);
 for(let i=0;i<3;i++){assert.equal(takeFridgeMilk(k),true);useStation(k,{kind:'counter',id:'counter-2'});tickAutoMilk(k,3)}
 assert.ok(k.stations.find(m=>m.id==='coffee-2').slots.every(s=>s.production.drink==='latte'));assert.equal(k.brew,null);
 k.held='clean';useStation(k,{kind:'counter',id:'counter-4'});takeFridgeMilk(k);useStation(k,{kind:'counter',id:'counter-4'});tickAutoMatcha(k,3);assert.equal(machineView(k,'matcha-2').matcha.drink,'matcha-latte');
 assert.equal(k.groceryMilk,undefined);
});
test('legacy saves migrate stock, freezer and Clover stages without changing money or machines',()=>{
 for(const [stage,expected] of [['shop','complete'],['ingredients','welcome'],['celebration','placement'],['gift','gift']])for(const stored of [false,true]){
  const kitchen=initialStations(),upgrades={...initialUpgrades(),coffee:3,freezer:true};kitchen.groceryMilk=17;
  kitchen.brew={remaining:1,manual:false,prep:4};
  const game={round:{...initialRound(),number:5,startingMilk:30},customers:{...initialCustomers(),money:137},layout:[...initialLayout(),{id:'fridge',kind:'fridge',column:3,row:0,rotation:2,stored}],kitchen,upgrades,player:{x:0,z:0,angle:0},look:{fur:'black'},phone:{stage,answered:true,introPrompted:true}};
  const data=new Map([['purr-game-v1-0',JSON.stringify({version:1,game})]]),store=createSaveStore({getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)});
  const loaded=store.load(0);assert.equal(loaded.customers.money,137);assert.equal(loaded.round.number,5);assert.equal(loaded.kitchen.fridgePlaced,!stored);assert.equal(loaded.phone.stage,expected);assert.equal(loaded.upgrades.freezer,undefined);assert.equal(loaded.kitchen.groceryMilk,undefined);assert.equal(loaded.round.startingMilk,undefined);
  assert.equal(loaded.kitchen.stations[0].level,5);assert.equal(loaded.kitchen.stations[0].slots[0].production.remaining,1);
  store.save(1,loaded);assert.deepEqual(store.load(1),loaded);
 }
});
test('host accepts repeated guest fridge visits without stock bookkeeping or duplicate held items',()=>{
 const source=fs.readFileSync(new URL('../dist/game.js',import.meta.url),'utf8');
 const k=initialStations();k.fridgePlaced=true;const remotePlayer={held:null};
 const context=vm.createContext({round:{phase:'playing',number:3},countertops:k,remotePlayer,remoteLease:makeLease('fridge',3),stationCloseups:{onboarding:false},acceptsLease,applyStationPatch,takeFridgeMilk,cupVisualKey:()=>'',refreshCups(){},sharedSnapshot:()=>({}),multiplayer:{send(){}},machineView});
 vm.runInContext(source.slice(source.indexOf('function acceptRemoteStation('),source.indexOf('function ensureNetworkModels(')),context);
 for(let i=0;i<20;i++){
  context.remoteLease=makeLease('fridge',3);context.data={token:context.remoteLease.token,round:3,held:'milk',patch:stationPatch(k,'fridge')};
  vm.runInContext('acceptRemoteStation(data);acceptRemoteStation(data)',context);assert.equal(remotePlayer.held,'milk');remotePlayer.held=null;
 }
 assert.equal(k.groceryMilk,undefined);
 k.fridgePlaced=false;vm.runInContext('acceptRemoteStation(data)',context);assert.equal(remotePlayer.held,null);
});
