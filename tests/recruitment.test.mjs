import test from 'node:test';
import assert from 'node:assert/strict';
import {recruitCandidates,hireBarista,staffMembers,setStaffRadius,assignStaff,startStaffShift,tickStaff,staffPath,specialtyTip,removeStaff} from '../dist/staff.js';
import {initialStations} from '../dist/stations.js';
import {migrateMachines,createMachine} from '../dist/machines.js';
import {initialLayout,centerOf} from '../dist/layout.js';
import {tickCustomers} from '../dist/customers.js';
import {deliverFriendFridge} from '../dist/friend-gift.js';
const round={phase:'finished',earned:100,shiftsCompleted:5,number:5};
function setup(){const k=initialStations();migrateMachines(k);k.stations.push(createMachine('matcha','matcha',{counter:'counter-2'}));return k}
test('three distinct candidates stay stable across reopening, hiring, removal and save restoration',()=>{
 const k=setup(),list=structuredClone(recruitCandidates(k,round));assert.equal(list.length,3);assert.equal(new Set(list.map(c=>c.speed)).size,3);assert.equal(new Set(list.map(c=>c.maxRadius)).size,3);assert.equal(new Set(list.map(c=>c.specialty)).size,2);
 assert.equal(hireBarista(k,round,100,list[1].candidateId).ok,true);assert.equal(hireBarista(k,round,100,list[1].candidateId).ok,false);assert.deepEqual(recruitCandidates(k,round),list);assert.deepEqual(recruitCandidates(JSON.parse(JSON.stringify(k)),round),list);removeStaff(k,round,staffMembers(k)[0].id);assert.deepEqual(recruitCandidates(k,round),list);assert.notDeepEqual(recruitCandidates(k,{...round,shiftsCompleted:6}),list);
});
test('assignment retains traits and radius rejects exceeding the personal cap',()=>{
 const k=setup(),c=recruitCandidates(k,round)[2];hireBarista(k,round,100,c.candidateId);const p=staffMembers(k)[0];assert.equal(p.speed,c.speed);assert.equal(p.specialty,c.specialty);assert.equal(setStaffRadius(k,round,p.id,c.maxRadius+1).ok,false);assert.equal(setStaffRadius(k,round,p.id,2).ok,true);assert.equal(setStaffRadius(k,round,p.id,NaN).ok,false);assignStaff(k,round,p.id,'matcha');assert.equal(p.workRadius,2);assert.equal(p.maxRadius,c.maxRadius);assert.equal(setStaffRadius(k,{...round,phase:'playing'},p.id,1).ok,false);
});
test('radius restricts both destinations and detours; unreachable cups stay put',()=>{
 const k=setup(),layout=initialLayout();hireBarista(k,round,100);const p=staffMembers(k)[0];setStaffRadius(k,round,p.id,1);startStaffShift(k,{money:100},layout);for(let i=0;i<100;i++)tickStaff(k,{people:[{phase:'waiting',order:'coffee'}]},.1,[],null,layout);assert.equal(k.stations.find(m=>m.id==='cups').cups,3);assert.equal(k.brew,null);
 assert.equal(staffPath(layout,centerOf(2,1),{column:4,row:1},{column:2,row:1,radius:1}),null);
});
test('individual speed changes actual walking distance',()=>{
 function moved(speed){const k=setup(),layout=initialLayout();hireBarista(k,round,100);const p=staffMembers(k)[0];p.speed=speed;startStaffShift(k,{money:100},layout);const start={...p.motion};tickStaff(k,{people:[{phase:'waiting',order:'coffee'}]},.1,[],null,layout);tickStaff(k,{people:[{phase:'waiting',order:'coffee'}]},.1,[],null,layout);return Math.hypot(p.motion.x-start.x,p.motion.z-start.z)}assert.ok(moved(2.8)>moved(1.8));
});
test('specialty tips require a matching staffed station and are included once in payment',()=>{
 const k=setup();hireBarista(k,round,100,recruitCandidates(k,round)[1].candidateId);const p=staffMembers(k)[0];p.specialty='coffee';startStaffShift(k,{money:100});assert.equal(specialtyTip(k,'coffee'),1);assert.equal(specialtyTip(k,'matcha'),0);k.staff.members.push({...p,id:'duplicate'});assert.equal(specialtyTip(k,'coffee'),1);
 const customers={active:0,money:0,served:0,people:[{phase:'waiting',order:'coffee',elapsed:0}]};k.loose['order-counter']='coffee';tickCustomers(customers,k,0);assert.equal(customers.specialtyTips,1);assert.equal(customers.money,7);p.onDuty=false;k.staff.members.pop();assert.equal(specialtyTip(k,'coffee'),0);
});
test('Clover fridge gift remains eligible and idempotent',()=>{const k=setup(),layout=initialLayout();assert.equal(deliverFriendFridge(layout,{phase:'finished',earned:25},k).delivered,true);assert.equal(deliverFriendFridge(layout,{phase:'finished',earned:25},k).delivered,false);assert.equal(layout.filter(p=>p.kind==='fridge').length,1)});
