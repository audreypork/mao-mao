import test from 'node:test';import assert from 'node:assert/strict';
import {initialStations,tickCoffee} from '../dist/stations.js';
import {migrateMachines,createMachine,forMachines} from '../dist/machines.js';
import {initialLayout} from '../dist/layout.js';
import {hireBarista,recruitCandidates,assignStaff,startStaffShift,tickStaff,staffMembers,confirmStaff,STAFF_CLEARANCE} from '../dist/staff.js';
import {tickAutoMatcha} from '../dist/matcha.js';
import {tickAutoMilk} from '../dist/milk.js';
function run(roles,orders,label){
 const k=initialStations();migrateMachines(k);k.upgrades={cups:3};k.stations.push(createMachine('coffee','coffee-2',{counter:'counter-2'}),createMachine('matcha','matcha',{counter:'counter-4'}));
 const layout=initialLayout();layout.push({id:'fridge',kind:'fridge',column:5,row:3,rotation:3},{id:'ice',kind:'ice-dispenser',column:5,row:2,rotation:3});k.fridgePlaced=true;k.iceDispenserPlaced=true;
 roles.forEach(([role,job],i)=>{const r={phase:'finished',earned:105,shiftsCompleted:i};let n=0;const c=recruitCandidates(k,r,()=>n++<3?.999:.999).find(c=>(c.role??'barista')===role)??recruitCandidates(k,r,()=>.1).find(c=>(c.role??'barista')===role);assert.ok(c,role);assert.equal(hireBarista(k,r,999,c.candidateId).ok,true);if(job)assignStaff(k,r,staffMembers(k).at(-1).id,job)});
 confirmStaff(k,{phase:'finished'},999);startStaffShift(k,{money:999},layout);
 const queue=[...orders],c={people:[{phase:'waiting',order:queue.shift(),elapsed:0}]};let served=0,min=9,stuck=0,maxStuck=0,excuse=0,time=0;const team=staffMembers(k);
 for(let i=0;i<12000&&c.people.length;i++){forMachines(k,'coffee',v=>{tickCoffee(v,.05);tickAutoMilk(v,.05)});tickAutoMatcha(k,.05);tickStaff(k,c,.05,[],null,layout);
  const want=c.people[0]?.order;const done=k.loose['order-counter']===want?'order-counter':null;
  const atMachine=!roles.some(([r])=>r==='server')&&k.stations.flatMap(m=>(m.slots??[]).map((s,ix)=>({m,s,ix}))).find(({s})=>s.production?.drink===want&&(s.production.poured||s.production.remaining===0||s.production.ready));
  if(done||atMachine){if(done)delete k.loose['order-counter'];else atMachine.s.production=null;served++;k.stations.find(m=>m.id==='cups').cups=3;c.people=queue.length?[{phase:'waiting',order:queue.shift(),elapsed:0}]:[]}
  for(let a=0;a<team.length;a++)for(let b=a+1;b<team.length;b++)if(team[a].motion&&team[b].motion)min=Math.min(min,Math.hypot(team[a].motion.x-team[b].motion.x,team[a].motion.z-team[b].motion.z));
time+=.05;excuse+=team.filter(p=>p.blocked==='Excuse me!').length*.05;
if(team.some(p=>p.blocked==='Excuse me!')){stuck+=.05;maxStuck=Math.max(maxStuck,stuck)}else stuck=0;
 }
 if(process.env.TRAFFIC_LOG)console.log(label,'time',time.toFixed(1),'excuse',excuse.toFixed(1));
 return{served,min,maxStuck,excuse,time};
}
// Staff share a small kitchen: they must never stand inside each other or stay stuck
// face to face. Whoever is in the way (or the lower role, if both block each other) steps aside.
const ALL=['latte','iced-latte','coffee','matcha-latte','dirty-matcha-latte','iced-coffee','matcha','iced-matcha-latte','dirty-iced-matcha-latte'];
for(const [name,roles] of [['two coffee baristas',[['barista','coffee'],['barista','coffee-2']]],['coffee and matcha baristas with a server',[['barista','coffee'],['barista','matcha'],['server']]],['three baristas, a washer and a server',[['barista','coffee'],['barista','coffee-2'],['barista','matcha'],['washer'],['server']]]])
 test(name+' never overlap or stay stuck in each other\'s way',()=>{
  let seed=11;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const usable=ALL.filter(o=>roles.some(([r])=>r==='server')||!o.includes('iced')).filter(o=>roles.some(([,j])=>j==='matcha')||!o.includes('matcha'));
  const orders=Array.from({length:20},()=>usable[Math.floor(rnd()*usable.length)]);
  const {served,min,maxStuck,excuse}=run(roles,orders,name);
  // auds (Dec 11): staff walk past each other like the cat does, so "Excuse me!" should be rare.
  assert.ok(excuse<2,'staff said Excuse me for '+excuse.toFixed(1)+'s');
  assert.equal(served,orders.length,'every order is finished');
  assert.ok(min>=STAFF_CLEARANCE-.01,'two staff came within '+min.toFixed(2));
  assert.ok(maxStuck<2,'staff stayed stuck for '+maxStuck.toFixed(1)+'s');
 });
