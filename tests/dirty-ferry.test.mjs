import test from 'node:test';
import assert from 'node:assert/strict';
import {hireBarista,recruitCandidates,staffMembers,startStaffShift,tickStaff} from '../dist/staff.js';
import {initialStations,tickCoffee,interactCup} from '../dist/stations.js';
import {migrateMachines,createMachine,forMachines} from '../dist/machines.js';
import {tickAutoMilk} from '../dist/milk.js';
import {tickAutoMatcha} from '../dist/matcha.js';
import {initialLayout} from '../dist/layout.js';
const round={phase:'finished',earned:100};
function hire(k,shifts,role){let n=0;const c=recruitCandidates(k,{...round,shiftsCompleted:shifts},()=>n++<3?.1:.99).find(c=>(c.role??'barista')===role);assert.ok(hireBarista(k,{...round,shiftsCompleted:shifts},100,c.candidateId).ok)}
function run(withServer){
 const k=initialStations();migrateMachines(k);
 // Matcha sits far from the coffee machine, out of the matcha barista's 3×3 reach.
 k.stations.find(m=>m.id==='sink').counter='counter-4';k.stations.push(createMachine('matcha','matcha',{counter:'counter-6'}));
 const layout=initialLayout();layout.push({id:'fridge',kind:'fridge',column:3,row:1,rotation:3},{id:'spare',kind:'counter',column:4,row:3,rotation:2});k.fridgePlaced=true;
 hire(k,5,'barista');hire(k,6,'barista');if(withServer)hire(k,7,'server');
 startStaffShift(k,{money:300},layout);const c={people:[{phase:'waiting',order:'dirty-matcha-latte'}]};
 k.held='clean';interactCup(k,'counter-1');
 for(let t=0;t<120&&!k.loose['order-counter'];t+=.1){forMachines(k,'coffee',v=>{tickCoffee(v,.1);tickAutoMilk(v,.1)});forMachines(k,'matcha',v=>tickAutoMatcha(v,.1));tickStaff(k,c,.1,[],null,layout,[])}
 return k;
}
test('a server carries a dirty matcha coffee base to a counter the matcha barista can reach, then serves it',()=>{
 const k=run(true);assert.equal(k.loose['order-counter'],'dirty-matcha-latte');
});
test('with no server, the matcha barista says it cannot reach the coffee shot, not the cups',()=>{
 const k=run(false);assert.equal(k.loose['order-counter'],undefined);
 assert.equal(staffMembers(k).find(p=>p.machineId==='matcha').blocked,"Can't reach the coffee shot!");
});
