import test from 'node:test';
import assert from 'node:assert/strict';
import {addIngredient,addColdMilk,recipeForCup} from '../dist/recipes.js';
import {iceDrink} from '../dist/drinks.js';
import {initialStations} from '../dist/stations.js';
import {useStation} from '../dist/station-actions.js';
import {takeFridgeMilk,tickAutoMilk} from '../dist/milk.js';
import {createSaveStore} from '../dist/save-games.js';
import {initialRound} from '../dist/rounds.js';
import {initialCustomers,tickCustomers} from '../dist/customers.js';
import {initialLayout} from '../dist/layout.js';
import {initialUpgrades} from '../dist/upgrades.js';
import {migrateMachines,machineView} from '../dist/machines.js';
import {stationPatch,applyStationPatch} from '../dist/multiplayer-state.js';
for(const drink of ['latte','matcha-latte','dirty-matcha-latte'])test('ice is rejected for hot '+drink,()=>{
 const s={held:drink,iceDispenserPlaced:true};assert.equal(addIngredient(drink,'ice'),null);assert.equal(iceDrink(s),false);assert.equal(s.held,drink);
});
for(const base of ['coffee','matcha','coffee+matcha'])test('cold milk can become an iced drink but cannot serve as a hot latte: '+base,()=>{
 const cup=addColdMilk(base);assert.ok(cup.startsWith('cold:'));assert.equal(recipeForCup(cup),null);
 const s={held:cup,iceDispenserPlaced:true};assert.equal(iceDrink(s),true);assert.ok(recipeForCup(s.held).includes('iced'));
 const kitchen=initialStations(),customers=initialCustomers();customers.people=[{phase:'waiting',elapsed:0,order:cup.slice(5)}];kitchen.loose['order-counter']=cup;tickCustomers(customers,kitchen,0);assert.equal(customers.served,0);
});
test('real steaming produces a latte that the ice dispenser refuses',()=>{
 const k=initialStations();k.fridgePlaced=true;k.iceDispenserPlaced=true;k.brew={manual:false,remaining:0,prep:5,drink:'coffee'};
 takeFridgeMilk(k);useStation(k,{id:'counter-1',kind:'counter'});tickAutoMilk(k,3);useStation(k,{id:'counter-1',kind:'counter'});
 assert.equal(k.held,'latte');useStation(k,{kind:'ice-dispenser'});assert.equal(k.held,'latte');
});
test('cold milk survives machine transfers, multiplayer patches and save/load',()=>{
 const k=initialStations();k.upgrades=initialUpgrades();migrateMachines(k);k.held=addColdMilk('matcha');
 useStation(k,{id:'counter-1',kind:'counter'});assert.equal(k.brew.drink,'cold:dirty-matcha-latte');
 const other=initialStations();other.upgrades=initialUpgrades();migrateMachines(other);assert.equal(applyStationPatch(other,'coffee',stationPatch(k,'coffee')),true);assert.equal(other.brew.drink,k.brew.drink);
 const values=new Map(),store=createSaveStore({getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v)});
 store.save(0,{round:initialRound(),customers:initialCustomers(),layout:initialLayout(),kitchen:k,upgrades:k.upgrades,player:{x:0,z:0,angle:0},look:{}});
 const loaded=store.load(0);assert.equal(loaded.kitchen.stations.find(m=>m.type==='coffee').slots[0].production.drink,'cold:dirty-matcha-latte');
 assert.equal(addIngredient(loaded.kitchen.stations[0].slots[0].production.drink,'ice'),'dirty-iced-matcha-latte');
});
