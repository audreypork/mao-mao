import test from 'node:test';
import assert from 'node:assert/strict';
import {baristaWage,totalStaffWages,recruitCandidates,hireBarista,confirmStaff,startStaffShift,endStaffShift} from '../dist/staff.js';
import {initialStations} from '../dist/stations.js';
import {createMachine,migrateMachines} from '../dist/machines.js';
import {createPhone} from '../dist/phone.js';
import {phoneHarness} from './helpers/phone-dom.mjs';
const round={phase:'finished',earned:100,shiftsCompleted:5};
function setup(){const k=initialStations();migrateMachines(k);k.stations.push(createMachine('coffee','coffee-2',{counter:'counter-2'}),createMachine('matcha','matcha',{counter:'counter-4'}));return k}
test('area-based daily wages apply to existing and restored hires',()=>{
 assert.deepEqual([3,4,5].map(workAreaSize=>baristaWage({workAreaSize})),[15,20,25]);assert.equal(baristaWage({maxRadius:8}),15);
 const k=setup();k.staff={members:[3,4,5].map((workAreaSize,i)=>({id:'staff-'+i,workAreaSize,machineId:['coffee','coffee-2','matcha'][i]}))};
 assert.equal(totalStaffWages(k.staff.members),60);assert.equal(confirmStaff(k,round,59).ok,false);assert.equal(confirmStaff(k,round,60).ok,true);
 const wallet={money:60};assert.equal(startStaffShift(k,wallet),60);assert.equal(wallet.money,60);const restored=JSON.parse(JSON.stringify(k));endStaffShift(restored,wallet);assert.equal(wallet.money,0);endStaffShift(restored,wallet);assert.equal(wallet.money,0);
});
test('hiring and candidate buttons use the chosen candidate wage',()=>{
 const k=setup(),rolls=[.1,.97,.999],candidates=recruitCandidates(k,round,()=>rolls.shift());
 for(let i=0;i<3;i++){const copy=structuredClone(k),cost=[15,20,25][i];assert.equal(hireBarista(copy,round,cost-1,candidates[i].candidateId).ok,false);assert.equal(hireBarista(copy,round,cost,candidates[i].candidateId).ok,true)}
 const h=phoneHarness(createPhone);try{
 const ui=h.make({savedState:{staffCallComplete:true},getState:()=>({round,money:20,members:[],stations:[{id:'coffee',label:'Coffee'}],candidates}),onHire:()=>({ok:true})});
 ui.button.onclick();const cards=ui.nodes.get('.recruit-list').children;
 assert.deepEqual(cards.map(c=>{c.onclick();return ui.nodes.get('.profile-choose').disabled}),[false,false,true,true,true]);
 for(let i=0;i<3;i++)assert.ok(cards[i].innerHTML.includes('$'+[15,20,25][i]));
 }finally{h.restore()}
});
