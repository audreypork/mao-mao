import test from 'node:test';
import assert from 'node:assert/strict';
import {hiringIcon,hiringPerks} from '../dist/hiring-perks.js';
import {staffSpecies,staffRole} from '../dist/staff-roles.js';
import {recruitCandidates,hireBarista} from '../dist/staff.js';
import {initialStations} from '../dist/stations.js';
import {migrateMachines} from '../dist/machines.js';
const round={phase:'finished',earned:105,shiftsCompleted:5};
function kitchen(){const k=initialStations();migrateMachines(k);return k}
test('perk symbols depict actual grid dimensions and speed tier',()=>{
 for(const size of [3,4,5,6,7]){const grid=hiringIcon('area',{size});assert.equal((grid.match(/<rect /g)??[]).length,1);assert.equal((grid.match(/<path /g)??[]).length,2*(size-1))}
 for(const [speed,count,label] of [[1.8,1,'Normal'],[2.3,2,'Medium'],[2.8,3,'Fast']]){const perk=hiringPerks({speed}).find(p=>p.icon==='speed');assert.equal(perk.count,count);assert.equal(perk.label,label+' speed');assert.equal((hiringIcon(perk.icon,perk).match(/<path /g)??[]).length,count)}
 assert.equal(hiringPerks({specialty:'coffee'}).at(-1).icon,'coffee');assert.equal(hiringPerks({specialty:'matcha'}).at(-1).icon,'matcha');
 for(const role of ['barista','server','washer'])assert.equal(staffSpecies({role}),'dog');
});
test('exactly three recruits are offered, with changing mixes saved until the next shift',()=>{
 const k=kitchen();const first=recruitCandidates(k,round,()=>.1);assert.equal(first.length,3);assert.deepEqual(first.map(staffRole),['barista','barista','barista']);
 const saved=JSON.parse(JSON.stringify(k));assert.deepEqual(recruitCandidates(saved,round,()=>{throw Error('must not reroll')}),first);
 let n=0;const next=recruitCandidates(saved,{...round,shiftsCompleted:6},()=>n++<3?.1:.99);assert.equal(next.length,3);assert.deepEqual(next.map(staffRole),['barista','server','washer']);assert.equal(new Set(next.map(c=>c.candidateId)).size,3);
});
test('five-person saves migrate once, preserving the hired recruit and all retained traits',()=>{
 const k=kitchen();const offered=recruitCandidates(k,round,()=>.1);assert.equal(hireBarista(k,round,100,offered[0].candidateId).ok,true);
 k.staff.shortlist.push({candidateId:'extra-server',role:'server',workAreaSize:7,speed:2.8},{candidateId:'extra-washer',role:'washer',workAreaSize:4,speed:2.3});
 const old=structuredClone(k.staff.shortlist),migrated=recruitCandidates(k,round,()=>{throw Error('must not reroll')});assert.equal(migrated.length,3);assert.ok(migrated.some(c=>c.candidateId===offered[0].candidateId));for(const c of migrated)assert.deepEqual(c,old.find(x=>x.candidateId===c.candidateId));assert.deepEqual(recruitCandidates(JSON.parse(JSON.stringify(k)),round),migrated);
});
