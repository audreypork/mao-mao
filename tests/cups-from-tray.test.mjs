import test from 'node:test';
import assert from 'node:assert/strict';
import {hireBarista,staffMembers,startStaffShift,tickStaff} from '../dist/staff.js';
import {initialStations,tickCoffee} from '../dist/stations.js';
import {migrateMachines,forMachines} from '../dist/machines.js';
import {initialLayout} from '../dist/layout.js';
const round={phase:'finished',earned:105};
// auds (Dec 11): staff only take cups from the cup station, never a clean cup waiting in the sink.
test('a barista never takes a clean cup from the sink, only from the cup station',()=>{
 const k=initialStations();migrateMachines(k);const layout=initialLayout();
 // Sink right beside the coffee machine so it is in reach; the cup station is empty.
 k.stations.find(m=>m.id==='sink').counter='counter-2';layout.push({id:'extra',kind:'counter',column:3,row:2,rotation:3});k.stations.find(m=>m.id==='cups').counter='extra';k.stations.find(m=>m.id==='cups').cups=0;
 const sink=k.stations.find(m=>m.id==='sink');sink.slots[0].production='clean';sink.slots[0].input='dirty';
 hireBarista(k,round,100);startStaffShift(k,{money:100},layout);const worker=staffMembers(k)[0],customers={people:[{phase:'waiting',order:'coffee'}]};
 for(let t=0;t<20;t+=.1){forMachines(k,'coffee',v=>tickCoffee(v,.1));tickStaff(k,customers,.1,[],null,layout,[])}
 assert.equal(sink.slots[0].production,'clean','the clean cup stays in the sink');assert.equal(k.stations.find(m=>m.id==='coffee').slots[0].production,null);
 k.stations.find(m=>m.id==='cups').cups=1;
 for(let t=0;t<20;t+=.1){forMachines(k,'coffee',v=>tickCoffee(v,.1));tickStaff(k,customers,.1,[],null,layout,[])}
assert.equal(k.stations.find(m=>m.id==='cups').cups,0,'takes the cup from the cup station');assert.equal(sink.slots[0].production,'clean');void worker;
});
