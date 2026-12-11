import test from 'node:test';
import assert from 'node:assert/strict';
import {initialStations,cupAction} from '../dist/stations.js';
import {initialUpgrades} from '../dist/upgrades.js';
import {tickAutoMatcha,prepareMatcha} from '../dist/matcha.js';
import {useStation} from '../dist/station-actions.js';
import {iceDrink} from '../dist/drinks.js';
import {migrateMachines,createMachine,machineView} from '../dist/machines.js';
import {resetRoundCups} from '../dist/rounds.js';
const target={id:'counter-2',kind:'counter'},coffee={id:'counter-1',kind:'counter'};
function kitchen(auto=false){
 const s=initialStations();s.upgrades={...initialUpgrades(),matcha:true,matchaAuto:auto};
 s.stations.push({id:'matcha',counter:target.id,rotation:0});s.fridgePlaced=true;s.iceDispenserPlaced=true;return s;
}
const whisk=s=>{prepareMatcha(s,'scoop');prepareMatcha(s,'water');for(let i=0;i<13;i++)prepareMatcha(s,'whisk',.08);prepareMatcha(s,'pour')};
test('milk can go on the manual matcha station before the cup',()=>{
 const s=kitchen();s.held='milk';assert.equal(cupAction(s,target.id),'Steam milk');
 useStation(s,target);assert.equal(s.held,null);assert.ok(s.matchaMilk);assert.equal(s.matcha,null);
 s.held='clean';useStation(s,target);assert.equal(s.matchaMilk,null);assert.equal(s.matcha.milkRemaining,3);
 whisk(s);tickAutoMatcha(s,3);useStation(s,target);assert.equal(s.held,'matcha-latte');
});
test('milk that finished steaming before the cup still makes a latte',()=>{
 const s=kitchen(true);s.held='milk';useStation(s,target);tickAutoMatcha(s,5);assert.equal(s.matchaMilk.remaining,0);
 s.held='clean';useStation(s,target);assert.equal(s.matchaMilk,null);assert.equal(s.matcha.drink,'matcha-latte');
 tickAutoMatcha(s,4);useStation(s,target);assert.equal(s.held,'matcha-latte');
});
test('iced matcha latte: milk first then ice still resolves',()=>{
 const s=kitchen(true);s.held='milk';useStation(s,target);s.held='clean';useStation(s,target);tickAutoMatcha(s,4);useStation(s,target);
 assert.equal(s.held,'matcha-latte');assert.equal(iceDrink(s),false);// hot milk drinks can't be iced
});
test('dirty matcha latte: coffee cup, milk first at matcha',()=>{
 const s=kitchen(true);s.held='milk';useStation(s,target);s.held='coffee';useStation(s,target);tickAutoMatcha(s,4);useStation(s,target);
 assert.equal(s.held,'dirty-matcha-latte');
});
test('a matcha drink put back on the station picks up waiting milk',()=>{
 const s=kitchen();s.held='milk';useStation(s,target);s.held='matcha';useStation(s,target);tickAutoMatcha(s,3);useStation(s,target);
 assert.equal(s.held,'matcha-latte');
});
test('parked milk can be taken back and only one jug fits',()=>{
 const s=kitchen();s.held='milk';useStation(s,target);s.held='milk';assert.equal(cupAction(s,target.id),'Milk jug occupied');useStation(s,target);assert.equal(s.held,'milk');
 s.held=null;assert.equal(cupAction(s,target.id),'Take back milk');useStation(s,target);assert.equal(s.held,'milk');assert.equal(s.matchaMilk,null);
});
test('machine matcha stations keep waiting milk per machine and reset between shifts',()=>{
 const s=kitchen(true);migrateMachines(s);const machine=s.stations.find(m=>m.type==='matcha');
 s.held='milk';useStation(s,target);assert.equal(s.held,null);assert.ok(machine.matchaMilk);
 tickAutoMatcha(s,1);assert.ok(machine.matchaMilk.remaining<3);
 s.held='clean';useStation(s,target);assert.equal(machine.matchaMilk,null);assert.ok(machine.slots[0].production.milkRemaining>0);
 tickAutoMatcha(s,4);useStation(s,target);assert.equal(s.held,'matcha-latte');
 s.held='milk';useStation(s,target);assert.ok(machine.matchaMilk);resetRoundCups(s);assert.equal(machine.matchaMilk,null);
});
