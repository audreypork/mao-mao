import test from 'node:test';
import assert from 'node:assert/strict';
import {initialStations} from '../dist/stations.js';
import {migrateMachines} from '../dist/machines.js';
import {recruitCandidates,hireBarista,staffMembers,confirmStaff,startStaffShift,tickStaff} from '../dist/staff.js';
const round={phase:'finished',earned:100,shiftsCompleted:5};
function serviceRoll(){let n=0;return()=>n++<3?.1:.99}
function scene(items){
 const k=initialStations();migrateMachines(k);k.upgrades={cups:3};k.fridgePlaced=true;k.iceDispenserPlaced=true;
 k.stations.find(m=>m.id==='coffee').counter='coffee-counter';k.stations.find(m=>m.id==='cups').counter='cup-counter';k.stations.find(m=>m.id==='sink').counter='sink-counter';k.stations.find(m=>m.id==='cups').rotation=2;
 const layout=[{id:'coffee-counter',kind:'counter',column:2,row:0,rotation:0},{id:'sink-counter',kind:'counter',column:1,row:1,rotation:0},{id:'cup-counter',kind:'counter',column:1,row:4,rotation:2},{id:'side',kind:'counter',column:3,row:0,rotation:0},{id:'bin',kind:'bin',column:2,row:4,rotation:2},{id:'order-counter',kind:'order-counter',column:0,row:2,rotation:1},{id:'return-counter',kind:'order-counter',column:0,row:3,rotation:1}];
 return{k,layout,c:{active:0,money:0,served:0,people:[{phase:'waiting',order:items[0],items:[...items],elapsed:0}]}};
}
function step(s,n=1){for(let i=0;i<n;i++)tickStaff(s.k,s.c,.1,[],null,s.layout)}
test('server serves the earliest drink of the order first, waiting for it if needed',()=>{
 const s=scene(['matcha','coffee']),r={...round},candidate=recruitCandidates(s.k,r,serviceRoll()).find(c=>c.role==='server');
 assert.ok(candidate);assert.equal(hireBarista(s.k,r,200,candidate.candidateId).ok,true);assert.equal(confirmStaff(s.k,round,200).ok,true);startStaffShift(s.k,{money:200},s.layout);
 const server=staffMembers(s.k)[0];
 // The later coffee is ready first; the earlier matcha is not made yet.
 s.k.brew={manual:false,waiting:false,remaining:0,drink:'coffee'};
 step(s,200);
 assert.equal(s.k.loose['order-counter'],undefined,'the server does not serve the later coffee first');
 assert.equal(server.held,null);assert.equal(s.k.brew?.drink,'coffee');
 // Once the matcha is ready, it goes out first.
 s.k.loose.side='matcha';
 for(let i=0;i<800&&!s.k.loose['order-counter'];i++)step(s);
 assert.equal(s.k.loose['order-counter'],'matcha');
});
