import test from 'node:test';
import assert from 'node:assert/strict';
import {initialStations,tickCoffee} from '../dist/stations.js';
import {migrateMachines,createMachine,machineView} from '../dist/machines.js';
import {useStation} from '../dist/station-actions.js';
import {takeFridgeMilk,chooseMilkPreparation,tickAutoMilk,milkChoicePending} from '../dist/milk.js';
import {iceDrink} from '../dist/drinks.js';
import {stationPatch,applyStationPatch} from '../dist/multiplayer-state.js';
const target={id:'counter-1',kind:'counter'};
function fresh(level=1){const s=initialStations();s.upgrades={coffee:level-1};migrateMachines(s);s.fridgePlaced=true;s.iceDispenserPlaced=true;return s}
for(const level of [1,2,4])test('coffee, cold milk, then ice without heating at level '+level,()=>{
 const s=fresh(level);s.brew={manual:false,remaining:0,prep:5,drink:'coffee'};
 takeFridgeMilk(s);assert.equal(useStation(s,target),'milk');assert.equal(s.held,null);
 assert.equal(s.milk.temperature,20);assert.equal(s.milk.remaining,undefined);
 tickAutoMilk(s,30);assert.equal(s.brew.drink,'coffee');assert.equal(s.milk.temperature,20);
 assert.equal(chooseMilkPreparation(machineView(s,'coffee'),'cold'),true);
 assert.equal(s.brew.drink,'latte');assert.equal(s.brew.remaining,0);assert.equal(s.milk,null);
 useStation(s,target);assert.equal(s.held,'latte');assert.equal(iceDrink(s),true);assert.equal(s.held,'iced-latte');
});
test('choice can be closed and reopened; hot latte still steams when chosen',()=>{
 const s=fresh();s.brew={manual:false,remaining:0,prep:5,drink:'coffee'};takeFridgeMilk(s);useStation(s,target);
 assert.equal(milkChoicePending(s),true);assert.equal(useStation(s,target),'milk');
 assert.equal(chooseMilkPreparation(s,'steam'),true);assert.equal(s.milk.remaining,3);
 tickAutoMilk(s,3);assert.equal(s.brew.drink,'latte');assert.equal(s.milk,null);
});
test('cold pour changes a ready slot on its own machine and syncs over co-op',()=>{
 const s=fresh(4);s.stations.push(createMachine('coffee','coffee-2',{level:2,counter:'counter-2'}));
 s.brew={manual:false,remaining:2,prep:4,drink:'coffee'};s.brew2={manual:false,remaining:0,prep:5,drink:'coffee'};
 const other=machineView(s,'coffee-2');other.brew={manual:false,remaining:0,prep:5,drink:'coffee'};
 takeFridgeMilk(s);useStation(s,target);const guest=fresh(4);
 assert.equal(applyStationPatch(guest,'milk',stationPatch(s,'milk','coffee'),'coffee'),true);
 assert.equal(chooseMilkPreparation(guest,'cold'),true);
 assert.equal(applyStationPatch(s,'milk',stationPatch(guest,'milk','coffee'),'coffee'),true);
 assert.equal(s.brew2.drink,'latte');assert.equal(s.brew.remaining,2);assert.equal(other.brew.drink,'coffee');
});
test('ice-first cups accept cold milk but cannot select steam',()=>{
 const s=fresh();s.brew={manual:false,remaining:0,prep:5,drink:'iced-coffee'};
 takeFridgeMilk(s);useStation(s,target);assert.equal(chooseMilkPreparation(s,'steam'),false);
 assert.equal(chooseMilkPreparation(s,'cold'),true);assert.equal(s.brew.drink,'iced-latte');
});
