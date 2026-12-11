import test from 'node:test';
import assert from 'node:assert/strict';
import {initialStations} from '../dist/stations.js';
import {migrateMachines} from '../dist/machines.js';
import {centerOf,tileAt,occupied} from '../dist/layout.js';
import {staffPath,recruitCandidates,hireBarista,confirmStaff,startStaffShift,tickStaff,staffMembers,STAFF_CLEARANCE} from '../dist/staff.js';
import {CAT_CLEARANCE} from '../dist/player-movement.js';
test('staff have the same body size as the cat',()=>{assert.equal(STAFF_CLEARANCE,CAT_CLEARANCE)});
test('staff walk straight and diagonally across open floor instead of zig-zagging',()=>{
 const path=staffPath([],centerOf(0,0),{column:3,row:3});
 assert.equal(path.length,2,'one straight diagonal leg');
});
test('straight legs never clip a counter corner',()=>{
 const layout=[{id:'c',kind:'counter',column:2,row:2,rotation:0}];
 for(const [from,to] of [[[1,1],{column:3,row:3}],[[1,3],{column:3,row:1}],[[0,2],{column:4,row:2}]]){
  const path=staffPath(layout,centerOf(...from),to);assert.ok(path);
  for(let i=1;i<path.length;i++)for(let t=0;t<=1;t+=.01){const x=path[i-1].x+(path[i].x-path[i-1].x)*t,z=path[i-1].z+(path[i].z-path[i-1].z)*t;
   for(const [ox,oz] of [[.25,.25],[.25,-.25],[-.25,.25],[-.25,-.25]]){const tile=tileAt(x+ox,z+oz);assert.ok(!occupied(layout,tile.column,tile.row),'clips the counter at '+x.toFixed(2)+','+z.toFixed(2))}}
 }
});
test('an idle server waits beside the serving counter, out of the walkway',()=>{
 const k=initialStations();migrateMachines(k);k.upgrades={cups:3};
 k.stations.find(m=>m.id==='coffee').counter='coffee-counter';k.stations.find(m=>m.id==='cups').counter='cup-counter';k.stations.find(m=>m.id==='sink').counter='sink-counter';
 const layout=[{id:'coffee-counter',kind:'counter',column:2,row:0,rotation:0},{id:'sink-counter',kind:'counter',column:1,row:1,rotation:0},{id:'cup-counter',kind:'counter',column:1,row:4,rotation:2},{id:'bin',kind:'bin',column:2,row:4,rotation:2},{id:'order-counter',kind:'order-counter',column:0,row:2,rotation:1},{id:'return-counter',kind:'order-counter',column:0,row:3,rotation:1}];
 const round={phase:'finished',earned:150,shiftsCompleted:5};let n=0;const c=recruitCandidates(k,round,()=>n++<3?.1:.99).find(c=>c.role==='server');
 assert.equal(hireBarista(k,round,200,c.candidateId).ok,true);confirmStaff(k,round,200);startStaffShift(k,{money:200},layout);
 const server=staffMembers(k)[0];tickStaff(k,{people:[]},.05,[],null,layout);Object.assign(server.motion,centerOf(3,3));
 for(let i=0;i<200;i++)tickStaff(k,{people:[]},.05,[],null,layout);
 const home=centerOf(1,2);assert.ok(Math.hypot(server.motion.x-home.x,server.motion.z-home.z)<.05,'server is at '+server.motion.x.toFixed(2)+','+server.motion.z.toFixed(2));
});
