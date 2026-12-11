import {sellMachine} from '../dist/machine-shop.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {initialStations} from '../dist/stations.js';
import {initialLayout} from '../dist/layout.js';
import {syncFridgeState,migrateFridgeSave} from '../dist/fridge.js';
import {deliverFriendFridge} from '../dist/friend-gift.js';
import {deliverIceDispenser,iceAvailable} from '../dist/ice-dispenser.js';
import {bestShiftProfit,unlockedByProfit} from '../dist/progression.js';
import {initialRound,startRound,tickRound} from '../dist/rounds.js';
import {useStation} from '../dist/station-actions.js';
import {availableRecipes} from '../dist/recipes.js';
import {initialUpgrades} from '../dist/upgrades.js';
import {initialCustomers} from '../dist/customers.js';
import {createSaveStore} from '../dist/save-games.js';
import {applyKitchenEdit} from '../dist/cooperation.js';
import {storeInventoryItem} from '../dist/inventory.js';
test('profit gates ignore wallet, current sales, shift number and subtract wages',()=>{
 const r=initialRound();startRound(r,1000,20);tickRound(r,89,1139);
 assert.equal(bestShiftProfit(r),0);assert.equal(unlockedByProfit(r,'ice'),false);
 tickRound(r,1,1139);assert.equal(bestShiftProfit(r),119);assert.equal(unlockedByProfit(r,'ice'),false);
 startRound(r,1000,20);tickRound(r,90,1140);assert.equal(bestShiftProfit(r),120);assert.equal(unlockedByProfit(r,'ice'),true);
 for(const [key,amount] of [['fridge',15],['matcha',50],['hiring',100],['ice',120]]){
  assert.equal(unlockedByProfit({phase:'finished',earned:amount-1},key),false);
  assert.equal(unlockedByProfit({phase:'finished',earned:amount},key),true);
 }
});
test('fridge gives milk only, ice needs an earned and placed dispenser',()=>{
 const k=initialStations(),layout=initialLayout();k.upgrades=initialUpgrades();
 assert.equal(deliverFriendFridge(layout,{phase:'finished',earned:25},k).delivered,true);
 layout.find(p=>p.kind==='fridge').stored=false;syncFridgeState(k,layout);
 k.held='coffee';useStation(k,{id:'fridge',kind:'fridge'});assert.equal(k.held,'cold:latte');
 useStation(k,{id:'fridge',kind:'fridge'});assert.equal(k.held,'cold:latte');
 assert.ok(!availableRecipes(k).some(x=>x.includes('iced')));
 assert.equal(deliverIceDispenser(layout,{phase:'finished',earned:119},k),false);
 assert.equal(deliverIceDispenser(layout,{phase:'finished',earned:120},k),true);
 assert.equal(deliverIceDispenser(layout,{phase:'finished',earned:120},k),false);
 useStation(k,{id:'ice-dispenser',kind:'ice-dispenser'});assert.equal(k.held,'cold:latte');
 assert.equal(applyKitchenEdit(layout,k,{type:'piece',id:'ice-dispenser',column:4,row:3,rotation:0}).ok,true);
 assert.equal(iceAvailable(k),true);assert.ok(availableRecipes(k).includes('iced-latte'));
 useStation(k,{id:'ice-dispenser',kind:'ice-dispenser'});assert.equal(k.held,'iced-latte');
 layout.find(p=>p.kind==='ice-dispenser').purchaseValue=30;
 sellMachine(k,{money:0},'ice-dispenser',layout);assert.equal(iceAvailable(k),false);
});
test('dispenser, profit and existing fridge survive saves and migration',()=>{
 const layout=initialLayout(),k=initialStations(),upgrades=initialUpgrades(),r={...initialRound(),bestProfit:130};k.upgrades=upgrades;
 deliverFriendFridge(layout,r,k);deliverIceDispenser(layout,r,k);
 const game={round:r,customers:{...initialCustomers(),money:123},layout,kitchen:k,upgrades,player:{x:0,z:0,angle:0},look:{}};
 const values=new Map(),store=createSaveStore({getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v)});store.save(0,game);
 const loaded=store.load(0);assert.equal(loaded.customers.money,123);assert.equal(loaded.round.bestProfit,130);assert.equal(loaded.layout.filter(p=>p.kind==='ice-dispenser').length,1);
 delete loaded.round.bestProfit;loaded.round.bestEarnings=80;migrateFridgeSave(loaded);
 assert.equal(bestShiftProfit(loaded.round),0);assert.equal(loaded.layout.filter(p=>p.kind==='fridge').length,1);
});

test('large wallets and unverified legacy earnings never grant an ice dispenser',()=>{
 const layout=initialLayout(),k=initialStations();
 for(const round of [{phase:'ready',number:20,bestEarnings:900},{phase:'finished',earned:119,startingMoney:900,shiftCosts:0}])assert.equal(deliverIceDispenser(layout,round,k),false);
 assert.equal(layout.some(p=>p.kind==='ice-dispenser'),false);
});

test('owned dispensers never receive another gift or repeat the gift announcement',()=>{
 for(const stored of [true,false]){
  const layout=[{id:'my-ice',kind:'ice-dispenser',stored}],round={phase:'finished',bestProfit:130,earned:130},kitchen={};
  assert.equal(deliverIceDispenser(layout,round,kitchen),false);assert.equal(layout.length,1);assert.equal(round.iceUnlockShown,true);
 }
});
