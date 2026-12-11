import {completeStaffDrink,syncStaffOrders} from '../dist/staff-orders.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {initialStations,tickCoffee} from '../dist/stations.js';
import {migrateMachines,createMachine,forMachines} from '../dist/machines.js';
import {initialLayout} from '../dist/layout.js';
import {hireBarista as hireBase,recruitCandidates,assignStaff,startStaffShift,tickStaff,staffMembers} from '../dist/staff.js';
import {tickAutoMatcha} from '../dist/matcha.js';
import {tickAutoMilk} from '../dist/milk.js';
function setup(orders=['coffee'],jobs=['coffee','coffee-2']){const k=initialStations();migrateMachines(k);k.stations.push(createMachine('coffee','coffee-2',{counter:'counter-2'}),createMachine('matcha','matcha',{counter:'counter-4'}));const layout=initialLayout();layout.push({id:'fridge',kind:'fridge',column:5,row:3,rotation:3});k.fridgePlaced=true;for(let i=0;i<jobs.length;i++){const r={phase:'finished',earned:105,shiftsCompleted:i};hireBarista(k,r,200);assignStaff(k,r,staffMembers(k)[i].id,jobs[i])}startStaffShift(k,{money:200},layout);return{k,layout,team:staffMembers(k),customers:{people:[{phase:'waiting',items:[...orders],order:orders[0]}]}}}
function step(s,n=1,{production=true}={}){for(let i=0;i<n;i++){if(production){forMachines(s.k,'coffee',v=>{tickCoffee(v,.1);tickAutoMilk(v,.1)});tickAutoMatcha(s.k,.1)}tickStaff(s.k,s.customers,.1,[],null,s.layout)}}
function until(s,fn,max=1000){for(let i=0;i<max;i++){if(fn())return;step(s)}assert.fail(JSON.stringify({staff:s.team,drinks:s.k.staff.drinks}))}
test('two competing baristas atomically claim one drink before either moves',()=>{const s=setup(),before=s.team.map(p=>({...p.motion}));step(s);assert.equal(s.k.staff.drinks.length,1);assert.equal(s.team.filter(p=>p.task).length,1);assert.equal(s.k.staff.drinks[0].owner,s.team.find(p=>p.task).id);assert.deepEqual(s.team.map(p=>p.motion),before);step(s,200);assert.equal(s.k.stations.find(m=>m.id==='cups').cups,2);assert.equal(s.k.stations.flatMap(m=>m.slots??[]).filter(slot=>slot.production).length,1)});
test('identical drinks have separate owners and prepare in parallel',()=>{const s=setup(['coffee','coffee']);step(s);assert.equal(new Set(s.team.map(p=>p.task?.drinkId)).size,2);assert.ok(s.team.every(p=>p.task));assert.equal(new Set(s.k.staff.drinks.map(d=>d.owner)).size,2);until(s,()=>s.k.stations.filter(m=>m.type==='coffee').every(m=>m.slots[0].production));assert.equal(s.k.stations.find(m=>m.id==='cups').cups,1);assert.equal(new Set(s.k.stations.filter(m=>m.type==='coffee').map(m=>m.slots[0].production.drinkId)).size,2)});
test('reassigning a machine swaps owners and preserves the partial cup and progress',()=>{const s=setup(['latte']);until(s,()=>s.k.brew?.remaining>0);const cup=s.k.brew,id=cup.drinkId,remaining=cup.remaining,old=s.team.find(p=>p.machineId==='coffee');assert.equal(assignStaff(s.k,{phase:'playing'},old.id,'coffee-2').ok,true);step(s,1,{production:false});assert.equal(s.k.brew,cup);assert.equal(s.k.brew.remaining,remaining);assert.equal(s.k.brew.drinkId,id);assert.equal(s.k.staff.drinks[0].owner,s.team.find(p=>p.machineId==='coffee').id);until(s,()=>s.k.brew?.drink==='latte');assert.equal(s.k.stations.find(m=>m.id==='cups').cups,2)});
test('a reassigned lone barista carries the existing partial cup to the new machine',()=>{const s=setup(['latte'],['coffee']);until(s,()=>s.k.brew?.remaining>0);const id=s.k.brew.drinkId;assignStaff(s.k,{phase:'playing'},s.team[0].id,'coffee-2');until(s,()=>s.k.stations.find(m=>m.id==='coffee-2').slots[0].production?.drink==='latte');assert.equal(s.k.brew,null);assert.equal(s.k.stations.find(m=>m.id==='coffee-2').slots[0].production.drinkId,id);assert.equal(s.k.stations.find(m=>m.id==='cups').cups,2)});
test('two dirty matchas use separate cups and retain IDs across station handoffs',()=>{const s=setup(['dirty-matcha-latte','dirty-matcha-latte'],['coffee','matcha']);step(s);const ids=s.k.staff.drinks.map(d=>d.id),served=[];for(let i=0;i<1400&&served.length<2;i++){step(s);const finished=s.k.stations.flatMap(m=>m.slots??[]).find(slot=>slot.production?.drink==='dirty-matcha-latte'&&(slot.production.poured||slot.production.remaining===0));if(finished){served.push(finished.production.drinkId);s.k.loose['order-counter']=finished.production.drink;finished.production=null;syncStaffOrders(s.k,s.customers,s.team,null);completeStaffDrink(s.k,s.customers.people[0]);delete s.k.loose['order-counter'];s.customers.people[0].items.shift()}}assert.deepEqual(new Set(served),new Set(ids));assert.equal(s.k.stations.find(m=>m.id==='cups').cups,1)});
test('path, cleaning and full-machine blockers clear when resolved',()=>{
 const path=setup();path.layout.push({id:'block',kind:'counter',column:4,row:1});step(path);assert.equal(path.team[0].blocked,"Can't reach cups!");path.layout.pop();step(path);assert.equal(path.team[0].blocked,null);
 const cleaning=setup();cleaning.k.stations.find(m=>m.id==='cups').cups=0;const sink=cleaning.k.stations.find(m=>m.type==='sink');sink.counter='counter-1';sink.slots[0].production='dirty';step(cleaning);assert.equal(cleaning.team[0].blocked,'Waiting for clean cups');sink.slots[0].production='clean';step(cleaning);assert.notEqual(cleaning.team[0].blocked,null,'a clean cup in the sink is not for staff');cleaning.k.stations.find(m=>m.id==='cups').cups=1;step(cleaning);assert.equal(cleaning.team[0].blocked,null);
 const full=setup(['latte']);full.k.brew={drink:'iced-coffee',remaining:0,manual:false};step(full);assert.equal(full.team[0].blocked,'Machine full');full.k.brew=null;step(full);assert.equal(full.team[0].blocked,null);
});

test('a manual partial cup resumes after being moved to the reassigned machine',()=>{const s=setup(['latte'],['coffee']);s.k.brew={drink:'coffee',manual:true,waiting:false,prep:2,remaining:1.2};step(s,1,{production:false});const id=s.k.brew.drinkId;assignStaff(s.k,{phase:'playing'},s.team[0].id,'coffee-2');until(s,()=>s.k.stations.find(m=>m.id==='coffee-2').slots[0].production?.drink==='latte');assert.equal(s.k.stations.find(m=>m.id==='coffee-2').slots[0].production.drinkId,id);assert.equal(s.k.stations.find(m=>m.id==='cups').cups,3)});

// Production scenarios use the rare broad area; ordinary 3×3 limits have dedicated coverage.
function hireBarista(k,round,money,id){recruitCandidates(k,round,()=>.999);return hireBase(k,round,money,id)}

for(const first of ['coffee','matcha'])test(first+' can start dirty latte; one owner and one physical cup survive each handoff',()=>{
 const second=first==='coffee'?'matcha':'coffee',s=setup(['dirty-matcha-latte'],[first,second]);
 let previousOwner=null,handoffs=0,sawLatte=false,finished=false;const owners=new Set(),milkWorkers=new Set();
 for(let i=0;i<1200;i++){
  step(s);const d=s.k.staff.drinks[0],tasks=s.team.filter(p=>p.task?.drinkId===d.id);
  assert.ok(tasks.length<=1,'two baristas claimed the same drink');
  if(tasks.length){assert.equal(d.owner,tasks[0].id);owners.add(tasks[0].job);if(previousOwner&&previousOwner!==d.owner)handoffs++;previousOwner=d.owner}
  for(const person of s.team)if(person.held==='milk'||person.task?.phase==='steam')milkWorkers.add(person.job);
  const productions=s.k.stations.flatMap(m=>m.slots??[]).map(slot=>slot.production).filter(Boolean);
  const carried=s.team.filter(p=>p.held&&p.held!=='milk');assert.ok(productions.length+carried.length<=1,'a second cup was started for one order');
  if(first==='coffee'&&productions.some(p=>p.drink==='latte'))sawLatte=true;
  const result=s.k.stations.find(m=>m.type===second)?.slots.find(slot=>slot.production?.drink==='dirty-matcha-latte'&&(slot.production.poured||slot.production.remaining===0));
  if(result){assert.equal(result.production.drinkId,d.id);finished=true;break}
 }
 assert.equal(finished,true);assert.equal(handoffs,1);assert.deepEqual(owners,new Set([first,second]));assert.deepEqual(milkWorkers,new Set(['coffee']));
 if(first==='coffee')assert.equal(sawLatte,true);
 assert.equal(s.k.stations.find(m=>m.id==='cups').cups,2);
});
