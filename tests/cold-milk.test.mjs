import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {initialStations} from '../dist/stations.js';
import {migrateMachines,createMachine,machineView} from '../dist/machines.js';
import {useStation} from '../dist/station-actions.js';
import {takeFridgeMilk,tickAutoMilk} from '../dist/milk.js';
import {stationPatch,applyStationPatch} from '../dist/multiplayer-state.js';
const target={id:'counter-1',kind:'counter'};
function fresh(level=1){const s=initialStations();s.upgrades={coffee:level-1};migrateMachines(s);s.fridgePlaced=true;s.iceDispenserPlaced=true;return s}
for(const level of [1,2,4])test('fridge adds cold milk to a carried coffee without a menu at level '+level,()=>{
 const s=fresh(level);s.brew={manual:false,remaining:0,prep:5,drink:'coffee'};
 useStation(s,target);assert.equal(s.held,'coffee');
 assert.equal(useStation(s,{id:'fridge',kind:'fridge'}),null);assert.equal(s.held,'cold:latte');assert.equal(s.milk,null);
 useStation(s,{id:'ice-dispenser',kind:'ice-dispenser'});assert.equal(s.held,'iced-latte');
});
test('milk delivered to coffee always steams automatically without opening a menu',()=>{
 for(const drink of ['coffee','iced-coffee',null]){
  const s=fresh();s.brew=drink?{manual:false,remaining:0,prep:5,drink}:null;
  takeFridgeMilk(s);assert.equal(useStation(s,target),null);assert.equal(s.held,null);assert.equal(s.milk.remaining,3);
  tickAutoMilk(s,3);
  if(drink==='coffee'){assert.equal(s.brew.drink,'latte');assert.equal(s.milk,null)}
  else{assert.equal(s.milk.steamed,true);assert.equal(s.milk.temperature,65);if(drink)assert.equal(s.brew.drink,'iced-coffee')}
 }
 assert.equal(fs.existsSync(new URL('../dist/milk-choice.js',import.meta.url)),false);
});
test('automatic steaming affects its own machine and ready slot and syncs over co-op',()=>{
 const s=fresh(4);s.stations.push(createMachine('coffee','coffee-2',{level:2,counter:'counter-2'}));
 s.brew={manual:false,remaining:2,prep:4,drink:'coffee'};s.brew2={manual:false,remaining:0,prep:5,drink:'coffee'};
 const other=machineView(s,'coffee-2');other.brew={manual:false,remaining:0,prep:5,drink:'coffee'};
 takeFridgeMilk(s);assert.equal(useStation(s,target),null);tickAutoMilk(s,3);
 const guest=fresh(4);assert.equal(applyStationPatch(guest,'milk',stationPatch(s,'milk','coffee'),'coffee'),true);
 assert.equal(guest.brew2.drink,'latte');assert.equal(s.brew.remaining,2);assert.equal(other.brew.drink,'coffee');
});
test('fridge cold milk works for matcha and refuses duplicate milk',()=>{
 const s=fresh();s.held='matcha';useStation(s,{kind:'fridge'});assert.equal(s.held,'cold:matcha-latte');
 useStation(s,{kind:'fridge'});assert.equal(s.held,'cold:matcha-latte');assert.equal(s.milk,null);
});
