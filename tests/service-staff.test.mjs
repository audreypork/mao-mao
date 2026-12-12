import test from 'node:test';
import assert from 'node:assert/strict';
import {initialStations,tickAutoSink,tickCoffee} from '../dist/stations.js';
import {tickAutoMilk} from '../dist/milk.js';
import {migrateMachines,forMachines,machineSlotState} from '../dist/machines.js';
import {staffAccessProblems,recruitCandidates,hireBarista,staffMembers,staffStations,confirmStaff,assignStaff,startStaffShift,endStaffShift,tickStaff,baristaWage,staffWorkArea,staffWorldPositions} from '../dist/staff.js';
import {centerOf,tileAt,GRID} from '../dist/layout.js';
import {workerAreaSize,inWorkArea} from '../dist/staff-area.js';
import {createPhone} from '../dist/phone.js';
import {phoneHarness} from './helpers/phone-dom.mjs';
const round={phase:'finished',earned:105,shiftsCompleted:5};
function serviceRoll(){let n=0;return()=>n++<3?.1:.99}
function scene(recipe='coffee'){
 const k=initialStations();migrateMachines(k);k.upgrades={cups:3};k.fridgePlaced=true;k.iceDispenserPlaced=true;
 k.stations.find(m=>m.id==='coffee').counter='coffee-counter';k.stations.find(m=>m.id==='cups').counter='cup-counter';k.stations.find(m=>m.id==='sink').counter='sink-counter';
 const layout=[{id:'coffee-counter',kind:'counter',column:2,row:0,rotation:0},{id:'sink-counter',kind:'counter',column:1,row:1,rotation:0},{id:'cup-counter',kind:'counter',column:1,row:4,rotation:2},{id:'bin',kind:'bin',column:2,row:4,rotation:2},{id:'ice',kind:'ice-dispenser',column:3,row:2,rotation:0},{id:'fridge',kind:'fridge',column:4,row:2,rotation:0},{id:'order-counter',kind:'order-counter',column:0,row:2,rotation:1},{id:'return-counter',kind:'order-counter',column:0,row:3,rotation:1}];
 k.stations.find(m=>m.id==='cups').rotation=2;
 return{k,layout,c:{active:0,money:0,served:0,people:[{phase:'waiting',order:recipe,elapsed:0}]}};
}
function hire(s,role,shift=5){const r={...round,shiftsCompleted:shift},candidate=recruitCandidates(s.k,r,serviceRoll()).find(c=>(c.role??'barista')===role);assert.ok(candidate);assert.equal(hireBarista(s.k,r,200,candidate.candidateId).ok,true);return staffMembers(s.k).at(-1)}
function open(s){assert.equal(confirmStaff(s.k,round,200).ok,true);startStaffShift(s.k,{money:200},s.layout)}
function step(s,n=1,locks=[]){for(let i=0;i<n;i++){forMachines(s.k,'sink',v=>tickAutoSink(v,.1));tickStaff(s.k,s.c,.1,locks,null,s.layout)}}
function until(s,predicate,max=1000){for(let i=0;i<max;i++){if(predicate())return;step(s)}assert.fail(JSON.stringify({staff:s.k.staff,k:s.k}));}
function coffee(s,cup='coffee'){s.k.brew={manual:false,waiting:false,remaining:0,drink:cup}}
test('server and washer recruitment has role-specific ranges, wages and assignments',()=>{
 const s=scene(),candidates=recruitCandidates(s.k,round,serviceRoll());assert.equal(candidates.length,3);
 const server=hire(s,'server');assert.equal(server.machineId,'order-counter');assert.equal(workerAreaSize(server),5);assert.equal(baristaWage(server),10);
 const washer=hire(s,'washer',6);assert.equal(washer.machineId,'sink');assert.equal(workerAreaSize(washer),3);assert.equal(baristaWage(washer),5);
 assert.equal(assignStaff(s.k,round,server.id,'coffee').ok,false);assert.equal(assignStaff(s.k,round,washer.id,'coffee').ok,false);
 open(s);const wallet={money:100};endStaffShift(s.k,wallet);assert.equal(wallet.money,85);endStaffShift(s.k,wallet);assert.equal(wallet.money,85);
 const restored=JSON.parse(JSON.stringify(s.k));assert.deepEqual(staffMembers(restored).map(p=>p.role),['server','washer']);
});
test('server carries a finished hot drink from the machine to the serving counter',()=>{
 const s=scene();hire(s,'server');open(s);coffee(s);until(s,()=>!!s.k.loose['order-counter']);assert.equal(s.k.loose['order-counter'],'coffee');assert.equal(s.k.brew,null);assert.equal(s.k.staff.members[0].held,null);
});
for(const [recipe,input] of [['iced-coffee','coffee'],['iced-latte','coffee'],['dirty-iced-matcha-latte','coffee+matcha']])test('server finishes '+recipe+' using the fridge and ice dispenser',()=>{
 const s=scene(recipe);hire(s,'server');open(s);coffee(s,input);until(s,()=>!!s.k.loose['order-counter']);assert.equal(s.k.loose['order-counter'],recipe);
});
test('server does not take unfinished production, hot milk for an iced order, or a leased machine',()=>{
 const s=scene('iced-latte');hire(s,'server');open(s);coffee(s,'latte');step(s,100);assert.equal(s.k.brew.drink,'latte');assert.equal(s.k.staff.members[0].held,null);
 coffee(s);s.k.brew.remaining=1;step(s,100);assert.equal(s.k.brew.remaining,1);
 s.k.brew.remaining=0;step(s,100,['coffee']);assert.equal(s.k.brew.drink,'coffee');assert.equal(s.k.staff.members[0].held,null);
});
test('server preserves carried cups across serialization and never overwrites an occupied counter',()=>{
 let s=scene();hire(s,'server');open(s);coffee(s);until(s,()=>s.k.staff.members[0].held==='coffee');s={...s,k:JSON.parse(JSON.stringify(s.k)),c:JSON.parse(JSON.stringify(s.c))};s.k.loose['order-counter']='matcha';step(s,80);assert.equal(s.k.loose['order-counter'],'matcha');assert.equal(s.k.staff.members[0].held,'coffee');delete s.k.loose['order-counter'];until(s,()=>s.k.loose['order-counter']==='coffee');
});
test('two servers cannot duplicate the same finished cup',()=>{
 const s=scene();hire(s,'server');hire(s,'server',6);open(s);Object.assign(s.k.staff.members[1].motion,centerOf(2,3));coffee(s);until(s,()=>s.k.loose['order-counter']==='coffee');assert.equal(s.k.brew,null);assert.equal(s.k.staff.members.filter(p=>p.held).length,0);
});
test('washer empties leftover drinks, manually washes and restocks exactly three cups',()=>{
 const s=scene();const w=hire(s,'washer');s.k.stations.find(m=>m.id==='cups').cups=0;s.k.returns=['dirty','coffee','dirty'];open(s);
 until(s,()=>s.k.stations.find(m=>m.id==='cups').cups===3);assert.deepEqual(s.k.returns,[]);assert.equal(w.held,null);assert.equal(s.k.sinkCup,null);
});
test('washer tops up every reachable cup holder evenly, emptiest first',()=>{
 const s=scene();s.layout.push({id:'cup-counter-2',kind:'counter',column:2,row:3,rotation:2});
 s.k.stations.push({id:'cups-2',type:'cups',rotation:2,counter:'cup-counter-2',cups:0});
 const w=hire(s,'washer');const a=s.k.stations.find(m=>m.id==='cups'),b=s.k.stations.find(m=>m.id==='cups-2');a.cups=1;b.cups=0;
 s.k.returns=['dirty','dirty','dirty','dirty','dirty'];open(s);
 const seen=[];let last=a.cups+b.cups;
 until(s,()=>{const t=a.cups+b.cups;if(t!==last){seen.push([a.cups,b.cups]);last=t}return t===6},4000);
 for(const [x,y] of seen)assert.ok(Math.abs(x-y)<=1,JSON.stringify(seen));
 assert.deepEqual(seen[0],[1,1]);
});
test('washer honors sink leases and tray capacity without losing the held clean cup',()=>{
 const s=scene();const w=hire(s,'washer');s.k.stations.find(m=>m.id==='cups').cups=2;s.k.sinkCup='clean';open(s);step(s,100,['sink']);assert.equal(s.k.sinkCup,'clean');assert.equal(w.held,null);
 until(s,()=>w.held==='clean');s.k.stations.find(m=>m.id==='cups').cups=3;step(s,30);assert.equal(w.held,'clean');assert.equal(s.k.stations.find(m=>m.id==='cups').cups,3);s.k.stations.find(m=>m.id==='cups').cups=2;until(s,()=>w.held===null);assert.equal(s.k.stations.find(m=>m.id==='cups').cups,3);
});
test('washer works with automatic sinks without double-speed washing',()=>{
 const s=scene();hire(s,'washer');s.k.stations.find(m=>m.id==='sink').level=2;s.k.stations.find(m=>m.id==='cups').cups=2;s.k.sinkCup='dirty';s.k.washRemaining=2;open(s);step(s,5);assert.ok(Math.abs(s.k.washRemaining-1.5)<1e-6);until(s,()=>s.k.stations.find(m=>m.id==='cups').cups===3);
});
test('limited work area leaves unreachable used cups untouched',()=>{
 const s=scene();const w=hire(s,'washer');s.layout.find(p=>p.id==='sink-counter').column=5;s.k.stations.find(m=>m.id==='cups').cups=0;s.k.returns=['dirty'];open(s);step(s,100);assert.deepEqual(s.k.returns,['dirty']);assert.equal(w.held,null);const area=staffWorkArea(s.k,s.layout,w);assert.equal(inWorkArea(area,{column:1,row:3}),false);
});
test('hiring UI permits a server and washer when all coffee machines are staffed',()=>{
 const s=scene(),candidates=recruitCandidates(s.k,round,serviceRoll()),team=[{id:'barista',machineId:'coffee',role:'barista',workAreaSize:3,name:'Mochi'}],stations=['barista','server','washer'].flatMap(r=>staffStations(s.k,r));
 const h=phoneHarness(createPhone);try{const ui=h.make({savedState:{staffCallComplete:true},getState:()=>({round,money:200,members:team,stations,candidates}),onHire:()=>({ok:true})});ui.button.onclick();const cards=ui.nodes.get('.recruit-list').children;assert.deepEqual(cards.map(c=>{c.onclick();return ui.nodes.get('.profile-choose').disabled}),[true,false,false]);cards[1].onclick();assert.match(ui.nodes.get('.profile-perks').innerHTML,/Moves 25 tiles/);assert.equal(ui.nodes.get('.profile-wage').textContent,'$10 a shift');cards[2].onclick();assert.match(ui.nodes.get('.profile-perks').innerHTML,/Moves 9 tiles/);assert.equal(ui.nodes.get('.profile-wage').textContent,'$5 a shift');}finally{h.restore()}
});

test('server prepares the next ticket but does not serve it to the current customer',()=>{
 const s=scene('matcha');hire(s,'server');open(s);s.c.upcoming={phase:'queued',order:'coffee',elapsed:0};coffee(s);until(s,()=>s.k.staff.members[0].held==='coffee');step(s,40);assert.equal(s.k.loose['order-counter'],undefined);assert.equal(s.k.staff.members[0].blocked,'No free counter!');
 const next=s.c.upcoming;s.c.people[0].phase='walking';s.c.people.push(next);next.phase='waiting';s.c.active=1;s.c.upcoming=null;until(s,()=>s.k.loose['order-counter']==='coffee');
});
test('server retains a cup while ice is inaccessible and finishes after access returns',()=>{
 const s=scene('iced-coffee');hire(s,'server');open(s);coffee(s);s.layout.find(p=>p.id==='ice').stored=true;until(s,()=>s.k.staff.members[0].held==='coffee');step(s,30);assert.equal(s.k.staff.members[0].held,'coffee');assert.equal(s.k.staff.members[0].blocked,'Cannot reach ice dispenser');s.layout.find(p=>p.id==='ice').stored=false;until(s,()=>s.k.loose['order-counter']==='iced-coffee');
});
test('player collecting a reserved drink cancels the server fetch without duplicating it',()=>{
 const s=scene();hire(s,'server');open(s);coffee(s);step(s);s.k.held='coffee';s.k.brew=null;step(s,80);assert.equal(s.k.staff.members[0].held,null);assert.equal(s.k.loose['order-counter'],undefined);assert.equal(s.k.held,'coffee');
});
test('washer leaves fresh drinks alone and does not claim customer tickets',()=>{
 const s=scene();hire(s,'washer');open(s);s.k.stations.find(m=>m.id==='cups').cups=1;s.k.loose['coffee-counter']='coffee';step(s,100);assert.equal(s.k.loose['coffee-counter'],'coffee');assert.equal(s.k.staff.members[0].held,null);assert.ok(s.k.staff.drinks.every(d=>d.owner===null));
});

test('washer clears drinks from Out even when the clean cup tray is full',()=>{
 const s=scene();const w=hire(s,'washer');s.k.returns=['iced-latte'];open(s);
 until(s,()=>w.held==='iced-latte');assert.deepEqual(s.k.returns,[]);
 until(s,()=>w.held==='dirty');
 until(s,()=>w.held==='clean');step(s,30);
 assert.equal(w.held,'clean');assert.equal(s.k.stations.find(m=>m.id==='cups').cups,3);
 assert.equal(w.blocked,'Cup tray full or outside my work area');
 s.k.stations.find(m=>m.id==='cups').cups=2;until(s,()=>w.held===null);
 assert.equal(s.k.stations.find(m=>m.id==='cups').cups,3);
});

test('washer treats unfinished drinks and clean cups placed in Out as returns',()=>{
 const s=scene();const w=hire(s,'washer');s.k.stations.find(m=>m.id==='cups').cups=0;s.k.returns=['clean','matcha','coffee'];open(s);
 until(s,()=>s.k.stations.find(m=>m.id==='cups').cups===3);
 assert.deepEqual(s.k.returns,[]);assert.equal(w.held,null);assert.equal(s.k.sinkCup,null);
});


test('hired Server appears beside serving counter before phone confirmation and after loading',()=>{
 const s=scene(),server=hire(s,'server');
 assert.equal(server.present,true);assert.equal(server.onDuty,false);
 const positions=staffWorldPositions(s.k,s.layout,false);
 assert.equal(positions.length,1);assert.equal(positions[0].id,server.id);
 assert.equal(positions[0].column,1);assert.equal(positions[0].row,2);
 const restored=JSON.parse(JSON.stringify(s.k));restored.staff.members[0].present=false;
 assert.equal(staffMembers(restored)[0].present,true);
 assert.equal(staffWorldPositions(restored,s.layout,false).length,1);
 startStaffShift(restored,{money:200},s.layout);
 assert.equal(staffMembers(restored)[0].onDuty,true);
 assert.equal(staffWorldPositions(restored,s.layout,true).length,1);
});

test('Hire celebrates the Server, then shows the team sheet before returning to the kitchen',()=>{
 const s=scene(),candidates=recruitCandidates(s.k,round,serviceRoll());let confirmed=0,started=0;
 const h=phoneHarness(createPhone);try{
  const ui=h.make({savedState:{staffCallComplete:true},getState:()=>({round,money:200,members:staffMembers(s.k),candidates,stations:['barista','server','washer'].flatMap(r=>staffStations(s.k,r)),hiredThisShift:s.k.staff?.hiredRound===s.k.staff?.shortlistRound}),onHire:id=>hireBarista(s.k,round,200,id),onDone:()=>{confirmed++;return confirmStaff(s.k,round,200)},onStartShift:()=>started++});
  ui.button.onclick();assert.equal(ui.phone.active,true);
  ui.nodes.get('.recruit-list').children[1].onclick();ui.nodes.get('.profile-choose').onclick();assert.equal(ui.nodes.get('.hire-success').hidden,false);ui.nodes.get('.success-done').onclick();
  assert.equal(ui.phone.active,true,'Welcome leads to the team sheet');assert.equal(ui.nodes.get('.hire-success').hidden,true);ui.nodes.get('.staff-done').onclick();
  assert.equal(ui.phone.active,false);assert.equal(confirmed,1);assert.equal(started,0);
  assert.equal(ui.phone.prepareShift(),true,'Start shift still works after the Welcome screen');ui.nodes.get('.staff-done').onclick();assert.equal(started,1);
  assert.equal(staffMembers(s.k)[0].role,'server');assert.equal(staffMembers(s.k)[0].present,true);assert.equal(staffMembers(s.k)[0].scheduled,true);
 }finally{h.restore()}
});


test('washer empties returned drinks when the bin faces beyond the kitchen edge',()=>{
 const s=scene(),w=hire(s,'washer');s.layout.find(p=>p.id==='bin').rotation=0;
 s.k.stations.find(m=>m.id==='cups').cups=2;s.k.returns=['latte'];open(s);
 until(s,()=>w.held==='latte');until(s,()=>w.held==='dirty');
 assert.deepEqual(tileAt(w.motion.x,w.motion.z),{column:2,row:3});
 until(s,()=>s.k.stations.find(m=>m.id==='cups').cups===3);assert.equal(w.held,null);assert.equal(s.k.returns.length,0);
});
test('washer uses the side of the default corner bin when its other sides are blocked or outside',()=>{
 const s=scene(),w=hire(s,'washer');Object.assign(s.layout.find(p=>p.id==='bin'),{column:0,row:4,rotation:0});
 Object.assign(s.layout.find(p=>p.id==='sink-counter'),{column:1,row:2});Object.assign(s.layout.find(p=>p.id==='cup-counter'),{column:2,row:4,rotation:2});
 s.k.stations.find(m=>m.id==='cups').cups=2;s.k.returns=['iced-latte'];open(s);
 until(s,()=>w.held==='dirty');assert.deepEqual(tileAt(w.motion.x,w.motion.z),{column:1,row:4});
 until(s,()=>s.k.stations.find(m=>m.id==='cups').cups===3);assert.equal(w.held,null);
});
test('washer keeps the drink when every side of the bin is blocked',()=>{
 const s=scene(),w=hire(s,'washer');s.layout.push({id:'bin-blocker',kind:'counter',column:2,row:3},{id:'bin-side-blocker',kind:'counter',column:3,row:4});
 s.k.returns=['coffee'];open(s);until(s,()=>w.held==='coffee');step(s,100);
 assert.equal(w.held,'coffee');assert.equal(w.blocked,'Cannot reach bin');assert.equal(s.k.sinkCup,null);
});


test('server parks a future order on a bench and then serves the current customer',()=>{
 const s=scene('matcha');const server=hire(s,'server');open(s);s.c.upcoming={phase:'queued',order:'coffee',elapsed:0};coffee(s);
 until(s,()=>server.held==='coffee');step(s,30);assert.equal(server.blocked,'No free counter!');
 s.layout.push({id:'spare-bench',kind:'counter',column:4,row:4,rotation:2});
 until(s,()=>s.k.loose['spare-bench']==='coffee');assert.equal(server.held,null);
 step(s,40);assert.equal(server.held,null);assert.equal(s.k.loose['spare-bench'],'coffee');
 s.k.loose['coffee-counter']='matcha';until(s,()=>s.k.loose['order-counter']==='matcha');
 assert.equal(s.k.loose['spare-bench'],'coffee');assert.equal(server.held,null);
 delete s.k.loose['order-counter'];s.c.people[0].phase='walking';const next=s.c.upcoming;s.c.people.push(next);next.phase='waiting';s.c.active=1;s.c.upcoming=null;
 until(s,()=>s.k.loose['order-counter']==='coffee');assert.equal(s.k.loose['spare-bench'],undefined);
});

test('washer can reach an exposed bin corner while staying inside its work area',()=>{
 const s=scene(),w=hire(s,'washer');open(s);
 Object.assign(s.layout.find(p=>p.id==='bin'),{column:3,row:4});
 // The adjacent floor is outside this worker's area; the diagonal corner is inside.
 s.layout.push({id:'front-blocker',kind:'counter',column:2,row:4});
 w.held='coffee';until(s,()=>w.held==='dirty');
 assert.deepEqual(tileAt(w.motion.x,w.motion.z),{column:2,row:3});
 assert.equal(inWorkArea(w.workArea,tileAt(w.motion.x,w.motion.z)),true);
});

function serveWith(s,players,max=2000){const p=s.k.staff.members[0];for(let i=0;i<max&&!s.k.loose['order-counter'];i++){forMachines(s.k,'sink',v=>tickAutoSink(v,.1));tickStaff(s.k,s.c,.05,[],null,s.layout,players)}return p}
test('server steps right up to the serving counter like the player does',()=>{
 const s=scene();hire(s,'server');open(s);coffee(s);const p=serveWith(s,[]);assert.equal(s.k.loose['order-counter'],'coffee');
 const counter=centerOf(0,2);assert.ok(p.motion.x-counter.x<=GRID.size/2+.15,'stands at the counter, not a square away: '+p.motion.x);
});
test('server walks around a person standing beside its path instead of stopping',()=>{
 const s=scene('iced-latte');hire(s,'server');open(s);coffee(s);const a=centerOf(1,2);serveWith(s,[{x:a.x+.6,z:a.z}]);assert.equal(s.k.loose['order-counter'],'iced-latte');
});
test('server still gets ice when someone stands at the ice dispenser',()=>{
 const s=scene('iced-coffee');hire(s,'server');open(s);coffee(s);const a=centerOf(3,3);serveWith(s,[{x:a.x,z:a.z+.3}]);assert.equal(s.k.loose['order-counter'],'iced-coffee');
});
test('a server and a barista at the same machine never stand inside each other',async()=>{
 const {STAFF_CLEARANCE}=await import('../dist/staff.js');
 for(const order of ['iced-latte','coffee']){
  const s=scene(order);s.layout.find(p=>p.id==='cup-counter').column=3;s.layout.find(p=>p.id==='cup-counter').row=0;s.layout.find(p=>p.id==='cup-counter').rotation=0;s.k.stations.find(m=>m.id==='cups').rotation=0;
  const barista=hire(s,'barista',5),server=hire(s,'server',6);open(s);let min=Infinity;
  for(let i=0;i<3000&&!s.k.loose['order-counter'];i++){forMachines(s.k,'coffee',v=>{tickCoffee(v,.05);tickAutoMilk(v,.05)});tickStaff(s.k,s.c,.05,[],null,s.layout);if(barista.motion&&server.motion)min=Math.min(min,Math.hypot(barista.motion.x-server.motion.x,barista.motion.z-server.motion.z))}
  assert.equal(s.k.loose['order-counter'],order);assert.ok(min>=STAFF_CLEARANCE-.01,order+': staff came within '+min.toFixed(2));
 }
});

test('a drink with nowhere to go is set down on a bench whose front faces the wall',()=>{
 const s=scene('matcha');const server=hire(s,'server');open(s);s.c.upcoming={phase:'queued',order:'coffee',elapsed:0};coffee(s);
 // Front faces off the grid, so only its side is open: it is still a usable countertop.
 s.layout.push({id:'wall-bench',kind:'counter',column:4,row:GRID.rows-1,rotation:0});
 until(s,()=>s.k.loose['wall-bench']==='coffee');assert.equal(server.held,null);assert.notEqual(server.blocked,'No free counter!');
});

test('before a shift, a dog that cannot reach part of its job is named, so Start shift can say why',()=>{
 const s=scene();const server=hire(s,'server');const washer=hire(s,'washer',6);assert.equal(confirmStaff(s.k,round,200).ok,true);
 assert.deepEqual(staffAccessProblems(s.k,s.layout),[]);
 // Wall off the serving hatch: the server can no longer get to it.
 s.layout.push({id:'wall-a',kind:'counter',column:1,row:2,rotation:0},{id:'wall-b',kind:'counter',column:1,row:3,rotation:0});
 const problems=staffAccessProblems(s.k,s.layout);
 assert.ok(problems.some(p=>p.id===server.id&&/^Can't reach the serving counter!$/.test(p.message)),JSON.stringify(problems));
 assert.ok(problems.every(p=>!/•|\.$/.test(p.message)));
 void washer;
});
test('a second fridge the barista can reach clears the fridge warning',()=>{
 const s=scene();const barista=hire(s,'barista');assert.equal(confirmStaff(s.k,round,200).ok,true);
 const problem=()=>staffAccessProblems(s.k,s.layout).find(p=>p.id===barista.id)?.message;
 Object.assign(s.layout.find(p=>p.id==='cup-counter'),{column:3,row:1,rotation:3});
 assert.equal(problem(),"Can't reach the milk fridge!");
 // auds's bug: buying another fridge (fridge-2) beside the station still said the fridge was out of reach.
 s.layout.push({id:'fridge-2',kind:'fridge',column:1,row:2,rotation:1});
 assert.equal(problem(),undefined);
});
test('a barista takes cups from the closest cup station and milk from the closest fridge',()=>{
 // auds (Dec 12): with several cup stations or fridges, baristas use the one nearest them.
 const s=scene('latte');s.layout.find(p=>p.id==='cup-counter').column=3;s.layout.find(p=>p.id==='cup-counter').row=0;s.layout.find(p=>p.id==='cup-counter').rotation=0;s.k.stations.find(m=>m.id==='cups').rotation=0;
 // The original cup station and fridge stay reachable but further away; the -2 copies sit beside the coffee machine.
 s.layout.push({id:'cup-counter-far',kind:'counter',column:4,row:0,rotation:0});
 s.k.stations.find(m=>m.id==='cups').counter='cup-counter-far';
 s.k.stations.push({id:'cups-2',type:'cups',rotation:0,counter:'cup-counter',cups:3});
 s.layout.push({id:'fridge-2',kind:'fridge',column:1,row:2,rotation:1});
 const barista=hire(s,'barista');barista.workAreaSize=5;open(s);
 const sources=new Set(),fridges=new Set();
 for(let i=0;i<3000&&!s.k.loose['order-counter'];i++){forMachines(s.k,'coffee',v=>{tickCoffee(v,.05);tickAutoMilk(v,.05)});tickStaff(s.k,s.c,.05,[],null,s.layout);const t=barista.task;if(t?.source?.id)sources.add(t.source.id);if(t?.fridge)fridges.add(t.fridge)}
 assert.deepEqual([...sources],['cups-2']);
 assert.deepEqual([...fridges],['fridge-2']);
});
test('a barista standing beside a fridge can use it even when its door faces away',()=>{
 // auds (Dec 12): the fridge was right next to the dog but its door faced the other way.
 const s=scene('latte');s.layout=s.layout.filter(p=>p.id!=='fridge');
 Object.assign(s.layout.find(p=>p.id==='cup-counter'),{column:1,row:2,rotation:1});s.k.stations.find(m=>m.id==='cups').rotation=1;
 s.layout.push({id:'fridge-2',kind:'fridge',column:3,row:0,rotation:1});
 const barista=hire(s,'barista');assert.equal(confirmStaff(s.k,round,200).ok,true);
 assert.equal(staffAccessProblems(s.k,s.layout).find(p=>p.id===barista.id)?.message,undefined);
 startStaffShift(s.k,{money:200},s.layout);let fetched=false;
 for(let i=0;i<3000&&!s.k.loose['order-counter'];i++){forMachines(s.k,'coffee',v=>{tickCoffee(v,.05);tickAutoMilk(v,.05)});tickStaff(s.k,s.c,.05,[],null,s.layout);if(barista.task?.fridge==='fridge-2'&&barista.held==='milk')fetched=true;assert.notEqual(barista.blocked,'Cannot reach milk fridge')}
 assert.ok(fetched,'barista fetched milk from the side of the fridge');
});
test('before a shift, a barista whose work area misses the cups or fridge is flagged',()=>{
 const s=scene();const barista=hire(s,'barista');assert.equal(confirmStaff(s.k,round,200).ok,true);
 const problem=()=>staffAccessProblems(s.k,s.layout).find(p=>p.id===barista.id)?.message;
 assert.equal(problem(),"Can't reach the cups!");
 Object.assign(s.layout.find(p=>p.id==='cup-counter'),{column:3,row:1,rotation:3});
 assert.equal(problem(),"Can't reach the milk fridge!",'lattes need the fridge inside the work area');
 Object.assign(s.layout.find(p=>p.id==='fridge'),{column:1,row:2,rotation:1});
 assert.equal(problem(),undefined);
});
