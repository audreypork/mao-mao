import test from 'node:test';
import assert from 'node:assert/strict';
import {initialStations} from '../dist/stations.js';
import {migrateMachines} from '../dist/machines.js';
import {recruitCandidates,hireBarista,staffMembers,confirmStaff,startStaffShift,endStaffShift,tickStaff} from '../dist/staff.js';
import {initialUpgrades,upgradeStatus,UPGRADES,assignTray,settleTrayOwner,ownsTray,purchaseUpgrade} from '../dist/upgrades.js';
const round={phase:'finished',earned:105,shiftsCompleted:5};
function scene(withTray){
 const k=initialStations();migrateMachines(k);k.upgrades={cups:3,tray:false,trayOwner:null};k.fridgePlaced=true;
 k.stations.find(m=>m.id==='coffee').counter='coffee-counter';k.stations.find(m=>m.id==='cups').counter='cup-counter';k.stations.find(m=>m.id==='sink').counter='sink-counter';
 const layout=[{id:'coffee-counter',kind:'counter',column:2,row:0,rotation:0},{id:'sink-counter',kind:'counter',column:1,row:1,rotation:0},{id:'cup-counter',kind:'counter',column:1,row:4,rotation:2},{id:'bin',kind:'bin',column:2,row:4,rotation:2},{id:'fridge',kind:'fridge',column:4,row:2,rotation:0},{id:'order-counter',kind:'order-counter',column:0,row:2,rotation:1},{id:'return-counter',kind:'order-counter',column:0,row:3,rotation:1},{id:'bench-a',kind:'counter',column:3,row:4,rotation:2},{id:'bench-b',kind:'counter',column:4,row:4,rotation:2}];
 const r={...round},candidate=recruitCandidates(k,r,(()=>{let n=0;return()=>n++<3?.1:.99})()).find(c=>c.role==='server');assert.ok(candidate);assert.equal(hireBarista(k,r,200,candidate.candidateId).ok,true);
 const server=staffMembers(k).at(-1);if(withTray){k.upgrades.tray=true;assert.equal(assignTray(k.upgrades,server.id),true)}
 assert.equal(confirmStaff(k,round,200).ok,true);startStaffShift(k,{money:200},layout);
 k.loose['bench-a']='coffee';k.loose['bench-b']='latte';
 return{k,layout,server,c:{active:0,money:0,served:0,people:[{phase:'waiting',order:'coffee',elapsed:0},{phase:'waiting',order:'latte',elapsed:0}]}};
}
const step=s=>tickStaff(s.k,s.c,.1,[],null,s.layout);
function until(s,predicate,max=2000){for(let i=0;i<max;i++){if(predicate())return;step(s)}assert.fail(JSON.stringify(s.server))}
function pickUp(s){const cup=s.k.loose['order-counter'];delete s.k.loose['order-counter'];s.c.people.find(p=>p.phase==='waiting'&&p.order===cup).phase='leaving';return cup}
test('a server with the serving tray carries two ready drinks in one trip',()=>{
 const s=scene(true);let both=false;
 until(s,()=>{if(s.server.held&&s.server.spare)both=true;return !!s.k.loose['order-counter']});
 assert.equal(both,true);assert.ok(s.server.spare,'second cup still on the tray');assert.equal(s.k.loose['bench-a'],undefined);assert.equal(s.k.loose['bench-b'],undefined);
 const first=pickUp(s);until(s,()=>!!s.k.loose['order-counter']);const second=pickUp(s);
 assert.deepEqual([first,second].sort(),['coffee','latte']);assert.equal(s.server.held,null);assert.equal(s.server.spare,null);
});
test('a server without the tray carries one drink at a time',()=>{
 const s=scene(false);until(s,()=>{assert.ok(!s.server.spare);return !!s.k.loose['order-counter']});
 assert.ok(s.k.loose['bench-a']||s.k.loose['bench-b'],'one drink still waits on its bench');
});
test('shift end clears a cup left on the tray',()=>{const s=scene(true);until(s,()=>!!s.server.spare);endStaffShift(s.k,{money:0});assert.equal(s.server.spare,null)});
test('the tray goes to you or a server dog, and comes back when that dog leaves',()=>{
 const u=initialUpgrades(),tray=UPGRADES.find(i=>i.id==='tray');assert.equal(assignTray(u,'staff-1'),false,'cannot hand out a tray you do not own');
 assert.equal(purchaseUpgrade(u,{money:500},'tray').ok,true);assert.equal(u.tray,true);
 assignTray(u,'staff-1');assert.deepEqual([u.tray,u.trayOwner],[false,'staff-1']);assert.equal(upgradeStatus(u,tray),'owned');assert.equal(ownsTray(u),true);
 assert.equal(purchaseUpgrade(u,{money:500},'tray').ok,false,'cannot buy it twice');
 assert.equal(settleTrayOwner(u,[{id:'staff-1',role:'server'}]),false);
 assert.equal(settleTrayOwner(u,[]),true);assert.deepEqual([u.tray,u.trayOwner],[true,null]);
 assignTray(u,'staff-1');assignTray(u,'player');assert.deepEqual([u.tray,u.trayOwner],[true,null]);
});
