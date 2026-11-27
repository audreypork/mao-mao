import test from 'node:test';
import assert from 'node:assert/strict';
import {hireBarista,assignStaff,removeStaff,confirmStaff,staffMembers,staffStations,startStaffShift,endStaffShift,tickStaff,staffPosition} from '../dist/staff.js';
import {initialStations,tickCoffee} from '../dist/stations.js';
import {migrateMachines,createMachine,machineView} from '../dist/machines.js';
import {tickAutoMatcha} from '../dist/matcha.js';
import {initialLayout,occupied,tileAt} from '../dist/layout.js';
import {createPhone,HIRING_LINE} from '../dist/phone.js';
import {phoneHarness} from './helpers/phone-dom.mjs';
const round={phase:'finished',earned:100};
function kitchen(){const k=initialStations();migrateMachines(k);k.stations.push(createMachine('coffee','coffee-2',{counter:'counter-2'}),createMachine('matcha','matcha',{counter:'counter-4'}));return k}
test('multiple hires require unlocked hiring, separate stations and affordable total wages',()=>{
 const k=kitchen();assert.equal(hireBarista(k,{phase:'finished',earned:99},100).ok,false);assert.equal(hireBarista(k,{...round,phase:'playing'},100).ok,false);
 assert.equal(hireBarista(k,round,20).ok,true);assert.equal(hireBarista(k,round,39).ok,false);assert.equal(hireBarista(k,round,60).ok,true);assert.equal(hireBarista(k,round,60).ok,true);assert.equal(hireBarista(k,round,100).ok,false);
 const team=staffMembers(k);assert.equal(new Set(team.map(p=>p.id)).size,3);assert.equal(team[0].present,false);
 assert.equal(confirmStaff(k,round,59).ok,false);assert.equal(confirmStaff(k,round,60).ok,true);assert.ok(team.every(p=>p.present));
 const wallet={money:60};startStaffShift(k,wallet);assert.equal(wallet.money,0);assert.ok(team.every(p=>p.onDuty));endStaffShift(k);assert.ok(team.every(p=>!p.onDuty));
});
test('assignments swap exact machines, persist through save and do not fall back to other machines',()=>{
 const k=kitchen();hireBarista(k,round,100);hireBarista(k,round,100);const [a,b]=staffMembers(k);
 assert.equal(assignStaff(k,round,a.id,'coffee-2').ok,true);assert.equal(b.machineId,'coffee');assert.equal(assignStaff(k,{phase:'playing'},a.id,'matcha').ok,false);
 assert.equal(assignStaff(k,round,a.id,'missing').ok,false);const copy=JSON.parse(JSON.stringify(k));startStaffShift(copy,{money:100});
 assert.equal(staffMembers(copy)[0].machineId,'coffee-2');removeStaff(copy,round,b.id);
 const customers={people:[{phase:'waiting',order:'coffee'}]};assert.equal(tickStaff(copy,customers,0,['coffee-2']),false);assert.equal(tickStaff(copy,customers,0),true);
 assert.equal(copy.stations.find(m=>m.id==='coffee').slots[0].production,null);assert.equal(copy.stations.find(m=>m.id==='coffee-2').slots[0].production.remaining,2.5);
 assert.equal(tickStaff(copy,customers,0),false);tickCoffee(copy,2.5);assert.equal(copy.loose['order-counter'],undefined);
});
test('matcha and coffee workers use real cups and normal production, without duplicate demand',()=>{
 const k=kitchen();hireBarista(k,round,100);hireBarista(k,round,100);const team=staffMembers(k);assignStaff(k,round,team[1].id,'matcha');startStaffShift(k,{money:100});
 const customers={people:[{phase:'waiting',items:['coffee','matcha-latte']}]};assert.equal(tickStaff(k,customers,0),true);assert.equal(k.stations.find(m=>m.id==='cups').cups,1);
 assert.equal(tickStaff(k,customers,10),false);tickAutoMatcha(k,4);assert.equal(machineView(k,'matcha').matcha.poured,true);
 k.returns=['dirty'];customers.people=[];assert.equal(tickStaff(k,customers,10),false);assert.equal(k.returns.length,1);
});
test('legacy hire migrates; stored machines never charge wages or silently reassign',()=>{
 const k=kitchen();k.staff={hired:true,job:'matcha',onDuty:false};const p=staffMembers(k)[0];assert.equal(p.machineId,'matcha');assert.equal(p.present,true);
 k.stations.find(m=>m.id==='matcha').counter=null;const wallet={money:100};startStaffShift(k,wallet);assert.equal(wallet.money,100);assert.equal(p.onDuty,false);
 assert.equal(confirmStaff(k,round,100).ok,false);assert.equal(removeStaff(k,round,p.id).ok,true);assert.equal(staffMembers(k).length,0);
});
test('staff stand at the operating side and use distinct clear floor tiles',()=>{
 const k=kitchen(),layout=initialLayout();hireBarista(k,round,100);hireBarista(k,round,100);const team=staffMembers(k),first=staffPosition(k,layout,team[0]);assert.deepEqual(tileAt(first.x,first.z),{column:2,row:1});
 const second=staffPosition(k,layout,team[1],[first]);assert.notDeepEqual(tileAt(first.x,first.z),tileAt(second.x,second.z));assert.equal(occupied(layout,second.column,second.row),undefined);
});
test('station labels distinguish individual machines and remain stable when one is stored',()=>{
 const k=kitchen();assert.deepEqual(staffStations(k).map(m=>m.label),['Coffee 1','Coffee 2','Matcha 1']);k.stations[0].counter=null;assert.equal(staffStations(k)[0].label,'Coffee 2');
});
test('Clover types approved dialogue with speech sounds, then Start opens the minimal timesheet',()=>{
 const h=phoneHarness(createPhone),k=kitchen();let voices=0;const state={round,money:100,members:[],stations:staffStations(k),busy:false};
 try{const ui=h.make({getState:()=>state,onSpeak:()=>voices++,onHire:()=>({ok:true})});assert.equal(ui.phone.active,true);ui.nodes.get('.phone-answer').onclick();assert.equal(ui.nodes.get('.friend-message').textContent,'H');h.advance(12000);assert.equal(ui.nodes.get('.friend-message').textContent,HIRING_LINE);assert.ok(voices>0);
 ui.nodes.get('.phone-next').onclick();assert.equal(ui.phone.snapshot.staffCallComplete,true);assert.equal(ui.nodes.get('.staff-sheet').hidden,false);assert.match(ui.dialog.innerHTML,/clover-mouth/);assert.doesNotMatch(ui.dialog.innerHTML,/Hire & assign|normal brewing|Give barista|Start shift/);
 }finally{h.restore()}
});
test('timesheet hires, assigns, totals and removes rows; Done confirms presence',()=>{
 const h=phoneHarness(createPhone),k=kitchen();let confirmed=0;
 try{const ui=h.make({savedState:{staffCallComplete:true},getState:()=>({round,money:100,members:staffMembers(k),stations:staffStations(k),busy:false}),onHire:()=>hireBarista(k,round,100),onJob:(id,m)=>assignStaff(k,round,id,m),onRemove:id=>removeStaff(k,round,id),onDone:()=>{confirmed++;return confirmStaff(k,round,100)}});
 ui.button.onclick();ui.nodes.get('.staff-hire').onclick();ui.nodes.get('.staff-hire').onclick();assert.equal(ui.nodes.get('.staff-total').textContent,'$40');assert.equal(ui.nodes.get('tbody').children.length,2);
 const select=ui.nodes.get('tbody').children[0].children[1].children[0];select.value='matcha';select.onchange();assert.equal(staffMembers(k)[0].machineId,'matcha');
 ui.nodes.get('tbody').children[1].children[3].children[0].onclick();assert.equal(ui.nodes.get('.staff-total').textContent,'$20');ui.nodes.get('.staff-done').onclick();assert.equal(confirmed,1);assert.equal(staffMembers(k)[0].present,true);assert.equal(ui.phone.active,false);
 }finally{h.restore()}
});
