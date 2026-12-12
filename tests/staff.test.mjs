import test from 'node:test';
import assert from 'node:assert/strict';
import {hireBarista as hireBase,recruitCandidates,assignStaff,removeStaff,sitOutStaff,confirmStaff,staffMembers,staffStations,startStaffShift,endStaffShift,tickStaff,staffPosition,staffPath} from '../dist/staff.js';
import {initialStations,tickCoffee,interactCup} from '../dist/stations.js';
import {migrateMachines,createMachine,machineView,forMachines} from '../dist/machines.js';
import {tickAutoMilk} from '../dist/milk.js';
import {tickAutoMatcha} from '../dist/matcha.js';
import {initialLayout,occupied,tileAt} from '../dist/layout.js';
import {createPhone,HIRING_LINE} from '../dist/phone.js';
import {phoneHarness} from './helpers/phone-dom.mjs';
const round={phase:'finished',earned:105};
function kitchen(){const k=initialStations();migrateMachines(k);k.stations.push(createMachine('coffee','coffee-2',{counter:'counter-2'}),createMachine('matcha','matcha',{counter:'counter-4'}));return k}
test('one hire per shift respects assigned machine capacity, even when short on cash',()=>{
 const k=kitchen(),r={...round,shiftsCompleted:0};assert.equal(hireBarista(k,{phase:'finished',earned:99},100).ok,false);assert.equal(hireBarista(k,{...r,phase:'playing'},100).ok,false);
 assert.equal(hireBarista(k,r,25).ok,true);assert.equal(hireBarista(k,r,100).ok,false);r.shiftsCompleted++;assert.equal(hireBarista(k,r,0).ok,true,'hiring while short on cash is fine');r.shiftsCompleted++;assert.equal(hireBarista(k,r,75).ok,true);r.shiftsCompleted++;assert.equal(hireBarista(k,r,100).ok,false);
 const team=staffMembers(k);assert.equal(new Set(team.map(p=>p.id)).size,3);assert.equal(confirmStaff(k,r,75).ok,true);const wallet={money:75};assert.equal(startStaffShift(k,wallet),75);assert.equal(wallet.money,75);assert.ok(team.every(p=>p.onDuty));endStaffShift(k,wallet);assert.equal(wallet.money,0);endStaffShift(k,wallet);assert.equal(wallet.money,0);assert.ok(team.every(p=>!p.onDuty));
});
function scene(){const k=kitchen(),layout=initialLayout();layout.push({id:'fridge',kind:'fridge',column:5,row:3,rotation:3});k.fridgePlaced=true;return{k,layout}}
function advance(k,layout,customers,seconds,{locks=[],extra=null,players=[]}={}){for(let t=0;t<seconds-1e-8;t+=.1){forMachines(k,'coffee',v=>{tickCoffee(v,.1);tickAutoMilk(v,.1)},locks[0]);forMachines(k,'matcha',v=>tickAutoMatcha(v,.1),locks[0]);tickStaff(k,customers,.1,locks,extra,layout,players)}}
test('assignments persist and staff physically carry cups to their exact machine',()=>{
 const {k,layout}=scene();hireBarista(k,round,100);hireBarista(k,{...round,shiftsCompleted:1},100);const [a,b]=staffMembers(k);
 assert.equal(assignStaff(k,round,a.id,'coffee-2').ok,true);assert.equal(b.machineId,'coffee');assert.equal(assignStaff(k,{phase:'playing'},a.id,'missing').ok,false);
 assert.equal(assignStaff(k,round,a.id,'missing').ok,false);const copy=JSON.parse(JSON.stringify(k));startStaffShift(copy,{money:100},layout);removeStaff(copy,round,b.id);
 const worker=staffMembers(copy)[0],customers={people:[{phase:'waiting',order:'coffee'}]};advance(copy,layout,customers,1,{locks:['coffee-2']});assert.equal(copy.stations.find(m=>m.id==='cups').cups,3);
 const start={...worker.motion};tickStaff(copy,customers,.1,[],null,layout);assert.equal(worker.task.phase,'fetch');assert.equal(worker.held,null);
 advance(copy,layout,customers,.2);assert.notDeepEqual(worker.motion,start);assert.equal(copy.stations.find(m=>m.id==='cups').cups,3);
 let carried=false;for(let i=0;i<100;i++){advance(copy,layout,customers,.1);if(worker.held==='clean')carried=true}
 assert.equal(carried,true);assert.equal(copy.stations.find(m=>m.id==='coffee').slots[0].production,null);assert.equal(copy.stations.find(m=>m.id==='coffee-2').slots[0].production.drink,'coffee');assert.equal(copy.loose['order-counter'],undefined);assert.equal(copy.stations.find(m=>m.id==='cups').cups,2);
});
test('hot coffee and matcha lattes require a visible milk round trip and steaming',()=>{
 for(const job of ['coffee','matcha']){const {k,layout}=scene();hireBarista(k,round,100);const worker=staffMembers(k)[0];assignStaff(k,round,worker.id,job);startStaffShift(k,{money:100},layout);const recipe=job==='coffee'?'latte':'matcha-latte',customers={people:[{phase:'waiting',order:recipe}]};
 let milkSeen=false,steamSeen=false;for(let i=0;i<400;i++){advance(k,layout,customers,.1);if(worker.held==='milk')milkSeen=true;if(worker.task?.phase==='steam')steamSeen=true}
 assert.equal(milkSeen,true);assert.equal(steamSeen,true);assert.equal(k.stations.find(m=>m.id===job).slots[0].production.drink,recipe);assert.equal(worker.held,null);assert.equal(k.stations.find(m=>m.id==='cups').cups,2);assert.equal(k.loose['order-counter'],undefined);
 }
});
test('cold orders receive only unmilked bases and never collect milk or ice',()=>{
 for(const [job,recipe] of [['coffee','iced-latte'],['matcha','iced-matcha-latte']]){const {k,layout}=scene();hireBarista(k,round,100);const worker=staffMembers(k)[0];assignStaff(k,round,worker.id,job);startStaffShift(k,{money:100},layout);const customers={people:[{phase:'waiting',order:recipe}]};
 for(let i=0;i<300;i++){advance(k,layout,customers,.1);assert.notEqual(worker.held,'milk')}
 assert.equal(k.stations.find(m=>m.id===job).slots[0].production.drink,job);assert.equal(k.stations.find(m=>m.id==='cups').cups,2);
 }
});
test('two coffee workers reserve a single order before fetching and avoid player-held drinks',()=>{
 const {k,layout}=scene();hireBarista(k,round,100);hireBarista(k,{...round,shiftsCompleted:1},100);startStaffShift(k,{money:100},layout);const customers={people:[{phase:'waiting',order:'coffee'}]};
 advance(k,layout,customers,4,{extra:'coffee'});assert.equal(k.stations.find(m=>m.id==='cups').cups,3);
 advance(k,layout,customers,15);assert.equal(k.stations.find(m=>m.id==='cups').cups,2);assert.equal(k.stations.filter(m=>m.type==='coffee').flatMap(m=>m.slots).filter(s=>s.production).length,1);
});
test('missing cups and blocked paths wait without teleporting or producing',()=>{
 const {k,layout}=scene();hireBarista(k,round,100);startStaffShift(k,{money:100},layout);const customers={people:[{phase:'waiting',order:'coffee'}]},holder=k.stations.find(m=>m.id==='cups');
 holder.cups=0;advance(k,layout,customers,10);assert.equal(k.brew,null);
 holder.cups=3;layout.push({id:'block',kind:'counter',column:4,row:1});advance(k,layout,customers,10);assert.equal(holder.cups,3);assert.equal(k.brew,null);
 assert.equal(staffPath(layout,staffMembers(k)[0].motion,{column:4,row:1}),null);
});
test('routing goes around furniture and never crosses occupied tiles',()=>{
 const {k,layout}=scene();layout.push({id:'obstacle',kind:'counter',column:3,row:1});hireBarista(k,round,100);startStaffShift(k,{money:100},layout);const worker=staffMembers(k)[0],customers={people:[{phase:'waiting',order:'coffee'}]};let detour=false;
 for(let i=0;i<200;i++){advance(k,layout,customers,.1);const tile=tileAt(worker.motion.x,worker.motion.z);assert.equal(occupied(layout,tile.column,tile.row),undefined);if(tile.row===2)detour=true}
 assert.equal(detour,true);assert.equal(k.brew.drink,'coffee');
});
test('cancelled orders return carried cups instead of losing them',()=>{
 const {k,layout}=scene();hireBarista(k,round,100);startStaffShift(k,{money:100},layout);const worker=staffMembers(k)[0],customers={people:[{phase:'waiting',order:'latte'}]};
 for(let i=0;i<100&&!worker.held;i++)advance(k,layout,customers,.1);assert.equal(worker.held,'clean');customers.people=[];advance(k,layout,customers,10);assert.equal(worker.held,null);assert.equal(k.stations.find(m=>m.id==='cups').cups,3);assert.equal(k.brew,null);
});
test('a player taking the cup during the milk trip does not get phantom milk or duplicate cups',()=>{
 const {k,layout}=scene();hireBarista(k,round,100);startStaffShift(k,{money:100},layout);const worker=staffMembers(k)[0],customers={people:[{phase:'waiting',order:'latte'}]};
 for(let i=0;i<200&&worker.held!=='milk';i++)advance(k,layout,customers,.1);assert.equal(worker.held,'milk');k.held=k.brew.drink;k.brew=null;advance(k,layout,customers,12);assert.equal(worker.held,null);assert.equal(k.held,'coffee');assert.equal(k.brew,null);assert.equal(k.stations.find(m=>m.id==='cups').cups,2);
});
test('no fridge means no hot milk; locked machines pause milk application',()=>{
 const {k,layout}=scene();layout.find(p=>p.id==='fridge').stored=true;hireBarista(k,round,100);startStaffShift(k,{money:100},layout);const worker=staffMembers(k)[0],customers={people:[{phase:'waiting',order:'latte'}]};advance(k,layout,customers,20);assert.equal(k.brew.drink,'coffee');assert.equal(worker.held,null);
 layout.find(p=>p.id==='fridge').stored=false;for(let i=0;i<200&&worker.task?.phase!=='steam';i++)advance(k,layout,customers,.1);assert.equal(worker.task.phase,'steam');advance(k,layout,customers,10,{locks:['coffee']});assert.equal(k.brew.drink,'coffee');advance(k,layout,customers,4);assert.equal(k.brew.drink,'latte');
});
test('legacy hire migrates; stored machines never charge wages or silently reassign',()=>{
 const k=kitchen();k.staff={hired:true,job:'matcha',onDuty:false};const p=staffMembers(k)[0];assert.equal(p.machineId,'matcha');assert.equal(p.present,true);
 k.stations.find(m=>m.id==='matcha').counter=null;const wallet={money:100};startStaffShift(k,wallet);assert.equal(wallet.money,100);assert.equal(p.onDuty,false);
 assert.equal(confirmStaff(k,round,100).ok,false);assert.equal(removeStaff(k,round,p.id).ok,true);assert.equal(staffMembers(k).length,0);
});
test('staff stand at the operating side and use distinct clear floor tiles',()=>{
 const k=kitchen(),layout=initialLayout();hireBarista(k,round,100);hireBarista(k,{...round,shiftsCompleted:1},100);const team=staffMembers(k),first=staffPosition(k,layout,team[0]);assert.deepEqual(tileAt(first.x,first.z),{column:2,row:1});
 const second=staffPosition(k,layout,team[1],[first]);assert.notDeepEqual(tileAt(first.x,first.z),tileAt(second.x,second.z));assert.equal(occupied(layout,second.column,second.row),undefined);
});
test('station labels distinguish individual machines and remain stable when one is stored',()=>{
 const k=kitchen();assert.deepEqual(staffStations(k).map(m=>m.label),['Coffee 1','Coffee 2','Matcha 1']);k.stations[0].counter=null;assert.equal(staffStations(k)[0].label,'Coffee 2');
});
test('Clover types approved dialogue with speech sounds, then the second page opens candidates',()=>{
 const h=phoneHarness(createPhone),k=kitchen();let voices=0;const state={round,money:100,members:[],stations:staffStations(k),busy:false};
 try{const ui=h.make({getState:()=>state,onSpeak:()=>voices++,onHire:()=>({ok:true})});assert.equal(ui.phone.active,true);ui.nodes.get('.phone-answer').onclick();assert.equal(ui.nodes.get('.friend-message').textContent,'H');h.advance(12000);assert.equal(ui.nodes.get('.friend-message').textContent,HIRING_LINE);assert.ok(voices>0);
 ui.nodes.get('.phone-next').onclick();h.advance(12000);ui.nodes.get('.phone-next').onclick();assert.equal(ui.phone.snapshot.staffCallComplete,true);assert.equal(ui.nodes.get('.recruit-page').hidden,false);assert.match(ui.dialog.innerHTML,/hiring-assets\/clover\.svg/);assert.doesNotMatch(ui.dialog.innerHTML,/Hire & assign|normal brewing|Give barista|Start shift/);
 }finally{h.restore()}
});
test('timesheet assigns, totals and sits out existing hires; Done confirms presence',()=>{
 const h=phoneHarness(createPhone),k=kitchen();let confirmed=0;hireBarista(k,round,100);hireBarista(k,{...round,shiftsCompleted:1},100);
 try{const ui=h.make({savedState:{staffCallComplete:true},getState:()=>({round,money:100,members:staffMembers(k),stations:staffStations(k),busy:false}),onHire:()=>hireBarista(k,{...round,shiftsCompleted:staffMembers(k).length},100),onJob:(id,m)=>assignStaff(k,round,id,m),onRemove:id=>removeStaff(k,round,id),onSitOut:(id,off)=>sitOutStaff(k,round,id,off),onDone:()=>{confirmed++;return confirmStaff(k,round,100)}});
 ui.button.onclick();assert.equal(ui.nodes.get('.staff-total').textContent,'$50');assert.equal(ui.nodes.get('.staff-roster').children.length,2);
 const select=ui.nodes.get('.staff-roster').children[0].children[0].children[0];select.value='matcha';select.onchange();assert.equal(staffMembers(k)[0].machineId,'matcha');
 const picker=ui.nodes.get('.staff-roster').children[0].children[0].children[1],items=picker.children[1].children,back=select.children.findIndex(o=>o.value!=='matcha');items[back].onclick();assert.equal(staffMembers(k)[0].machineId,select.children[back].value,'the cute dropdown changes stations');
 ui.nodes.get('.staff-roster').children[1].children[0].children[2].onclick();assert.equal(ui.nodes.get('.staff-total').textContent,'$25');assert.equal(staffMembers(k).length,2);assert.equal(staffMembers(k)[1].sittingOut,true);ui.nodes.get('.staff-done').onclick();assert.equal(confirmed,1);assert.equal(staffMembers(k)[0].present,true);assert.equal(ui.phone.active,false);
 }finally{h.restore()}
});

test('matcha-first dirty latte transfers one cup to coffee, then adds hot milk',()=>{
 const {k,layout}=scene();hireBarista(k,round,100);hireBarista(k,{...round,shiftsCompleted:1},100);assignStaff(k,round,staffMembers(k)[1].id,'matcha');k.staff.members.reverse();startStaffShift(k,{money:100},layout);
 const customers={people:[{phase:'waiting',order:'dirty-matcha-latte'}]};advance(k,layout,customers,50);
 assert.equal(k.brew.drink,'dirty-matcha-latte');assert.equal(machineView(k,'matcha').matcha,null);assert.equal(k.stations.find(m=>m.id==='cups').cups,2);
});
test('a player in the pickup path makes staff wait, then resume when the path clears',()=>{
 const {k,layout}=scene();hireBarista(k,round,100);startStaffShift(k,{money:100},layout);const customers={people:[{phase:'waiting',order:'coffee'}]},blocker={x:2.325,z:-1.55};
 advance(k,layout,customers,10,{players:[blocker]});assert.equal(k.stations.find(m=>m.id==='cups').cups,3);assert.equal(k.brew,null);
 advance(k,layout,customers,10);assert.equal(k.brew.drink,'coffee');
});

test('a cold milk cup does not fulfill a hot latte demand',()=>{
 const {k,layout}=scene();hireBarista(k,round,100);startStaffShift(k,{money:100},layout);k.held='cold:latte';advance(k,layout,{people:[{phase:'waiting',order:'latte'}]},35);assert.equal(k.brew.drink,'latte');assert.equal(k.held,'cold:latte');
});


test('staff resume player-started manual coffee and matcha and add hot milk',()=>{
 for(const job of ['coffee','matcha']){
  const {k,layout}=scene();hireBarista(k,round,100);const worker=staffMembers(k)[0];assignStaff(k,round,worker.id,job);startStaffShift(k,{money:100},layout);
  const machine=k.stations.find(m=>m.id===job);k.held='clean';interactCup(k,machine.counter);
  const production=machine.slots[0].production;
  advance(k,layout,{people:[{phase:'waiting',order:job==='coffee'?'latte':'matcha-latte'}]},40);
  assert.equal(machine.slots[0].production,production);assert.equal(production.drink,job==='coffee'?'latte':'matcha-latte');assert.equal(k.stations.find(m=>m.id==='cups').cups,3);
 }
});
test('a dropped coffee supersedes a cup fetch and gets milk without another brew',()=>{
 for(const carrying of [false,true]){
  const {k,layout}=scene();hireBarista(k,round,100);startStaffShift(k,{money:100},layout);const worker=staffMembers(k)[0],customers={people:[{phase:'waiting',order:'latte'}]};
  advance(k,layout,customers,.1);if(carrying)for(let i=0;i<100&&!worker.held;i++)advance(k,layout,customers,.1);
  k.held='coffee';interactCup(k,'counter-1');advance(k,layout,customers,40);
  assert.equal(k.brew.drink,'latte');assert.equal(worker.held,null);assert.equal(k.stations.find(m=>m.id==='cups').cups,3);
 }
});
test('a lone coffee barista adds prepared milk to the finished coffee base',()=>{
 const {k,layout}=scene();hireBarista(k,round,100);startStaffShift(k,{money:100},layout);const customers={people:[{phase:'waiting',order:'dirty-matcha-latte'}]};
 advance(k,layout,customers,15);assert.equal(k.brew.drink,'latte');assert.equal(k.milk,null);
 interactCup(k,'counter-1');assert.equal(k.held,'latte');assert.equal(k.stations.find(m=>m.id==='cups').cups,2);
});

test('matcha staff wait for a player-started coffee base for a dirty order',()=>{
 const {k,layout}=scene();hireBarista(k,round,100);hireBarista(k,{...round,shiftsCompleted:1},100);assignStaff(k,round,staffMembers(k)[1].id,'matcha');startStaffShift(k,{money:100},layout);
 k.held='clean';interactCup(k,'counter-1');advance(k,layout,{people:[{phase:'waiting',order:'dirty-matcha-latte'}]},50);
 const drinks=k.stations.flatMap(m=>m.slots??[]).filter(s=>s.production).map(s=>s.production.drink);
 assert.deepEqual(drinks,['dirty-matcha-latte']);assert.equal(k.stations.find(m=>m.id==='cups').cups,3);
});

test('lone coffee staff prepare milk while the shot is away and keep it separate',()=>{
 const {k,layout}=scene();hireBarista(k,round,100);startStaffShift(k,{money:100},layout);const worker=staffMembers(k)[0],customers={people:[{phase:'waiting',order:'dirty-matcha-latte'}]};
 for(let i=0;i<200&&!(worker.task?.prepMilk&&k.brew?.remaining===0);i++)advance(k,layout,customers,.1);
 assert.equal(worker.task.prepMilk,true);assert.equal(k.brew.drink,'coffee');
 interactCup(k,'counter-1');assert.equal(k.held,'coffee');advance(k,layout,customers,20);
 assert.equal(k.milk.steamed,true);assert.equal(k.milk.amount,1);assert.equal(k.held,'coffee');assert.equal(k.brew,null);assert.equal(worker.held,null);
 // Prepared milk follows the returned cup, even before matcha is added.
 interactCup(k,'counter-1');assert.equal(k.held,'latte');assert.equal(k.milk,null);assert.equal(k.stations.find(m=>m.id==='cups').cups,2);
});
test('coffee steams milk before or after matcha depending on which base starts',()=>{
 for(const first of ['coffee','matcha']){
  const {k,layout}=scene();hireBarista(k,round,100);hireBarista(k,{...round,shiftsCompleted:1},100);assignStaff(k,round,staffMembers(k)[1].id,'matcha');startStaffShift(k,{money:100},layout);
  const second=first==='coffee'?'matcha':'coffee',customers={people:[{phase:'waiting',order:'dirty-matcha-latte'}]};k.held='clean';interactCup(k,k.stations.find(m=>m.id===first).counter);
  const milkWorkers=new Set();for(let i=0;i<500;i++){advance(k,layout,customers,.1);for(const p of staffMembers(k))if(p.held==='milk'||p.task?.phase==='steam')milkWorkers.add(p.job)}
  assert.deepEqual([...milkWorkers],['coffee']);assert.equal(k.stations.find(m=>m.id===second).slots[0].production.drink,'dirty-matcha-latte');assert.equal(k.stations.find(m=>m.id==='cups').cups,3);
 }
});
test('lone coffee staff never pre-steam milk for iced dirty matcha',()=>{
 const {k,layout}=scene();hireBarista(k,round,100);startStaffShift(k,{money:100},layout);advance(k,layout,{people:[{phase:'waiting',order:'dirty-iced-matcha-latte'}]},35);
 assert.equal(k.brew.drink,'coffee');assert.equal(k.milk,null);assert.equal(staffMembers(k)[0].held,null);
});

// Production scenarios use the rare broad area; ordinary 3×3 limits have dedicated coverage.
function hireBarista(k,round,money,id){recruitCandidates(k,round,()=>.999);return hireBase(k,round,money,id)}

test('a hire sitting out costs nothing, stays off duty for one shift, then returns',()=>{
 const k=kitchen();hireBarista(k,round,100);const [person]=staffMembers(k);
 assert.equal(sitOutStaff(k,round,person.id).ok,true);assert.equal(confirmStaff(k,round,0).ok,true);
 const wallet={money:100};assert.equal(startStaffShift(k,wallet),0);assert.equal(person.onDuty,false);
 endStaffShift(k,wallet);assert.equal(person.sittingOut,undefined);assert.equal(staffMembers(k).length,1);
 assert.equal(sitOutStaff(k,{...round,phase:'playing'},person.id).ok,false);
});

test('a lone barista never serves, even an iced order with nobody else on shift',()=>{
 const k=kitchen(),layout=initialLayout();layout.push({id:'ice',kind:'ice-dispenser',column:3,row:2,rotation:0},{id:'fridge',kind:'fridge',column:4,row:2,rotation:0});k.fridgePlaced=true;k.iceDispenserPlaced=true;
 hireBarista(k,round,100);const worker=staffMembers(k)[0];startStaffShift(k,{money:100},layout);const customers={people:[{phase:'waiting',order:'iced-coffee'}]};
 for(let i=0;i<120;i++){advance(k,layout,customers,.5);assert.ok(!worker.task?.service,'no serving task');assert.notEqual(k.loose['order-counter'],'iced-coffee')}
});

test('a dog sitting out frees their station for a new hire; switching back on never doubles up',()=>{
 const k=kitchen();hireBarista(k,round,100);const [bean]=staffMembers(k),station=bean.machineId;
 for(const m of staffStations(k,'barista'))if(m.id!==station)k.stations.splice(k.stations.indexOf(m),1);
 const r={...round,shiftsCompleted:1};assert.equal(hireBarista(k,r,100).ok,false,'only station is taken');
 k.staff.hiredRound=null;assert.equal(sitOutStaff(k,round,bean.id).ok,true);
 assert.equal(hireBarista(k,r,100).ok,true,'sitting-out dog frees the station');const miso=staffMembers(k)[1];assert.equal(miso.machineId,station);
 const back=sitOutStaff(k,round,bean.id,false);assert.equal(back.ok,false);assert.match(back.message,new RegExp(miso.name));assert.equal(bean.sittingOut,true);
 assert.equal(confirmStaff(k,round,100).ok,true);const wallet={money:100};startStaffShift(k,wallet);assert.equal(bean.onDuty,false);assert.equal(miso.onDuty,true);
 endStaffShift(k,wallet);assert.equal(bean.sittingOut,true,'still benched next shift while their station is taken');
 k.stations.push(createMachine('coffee','coffee-9',{counter:'counter-3'}));
 assert.deepEqual(sitOutStaff(k,round,bean.id,false),{ok:true,moved:true});assert.equal(bean.machineId,'coffee-9');assert.equal(bean.sittingOut,undefined);
});
test('a dog switched off for the shift is not drawn in the kitchen',async()=>{
 const {staffInKitchen}=await import('../dist/staff.js');const k=kitchen();hireBarista(k,round,100);const [bean]=staffMembers(k);confirmStaff(k,round,100);
 assert.equal(staffInKitchen(bean),true);sitOutStaff(k,round,bean.id);assert.equal(staffInKitchen(bean),false);
 startStaffShift(k,{money:100});assert.equal(staffInKitchen(bean),false);sitOutStaff(k,round,bean.id,false);assert.equal(staffInKitchen(bean),true);
 const game=(await import('node:fs')).readFileSync(new URL('../dist/game.js',import.meta.url),'utf8');assert.match(game,/staffBenchSpot\(seat\)/);
});
test('you never bump into a dog switched off for the shift',async()=>{
 const {staffCollisionPositions}=await import('../dist/staff.js');const {k,layout}=scene();hireBarista(k,round,100);const [bean]=staffMembers(k);confirmStaff(k,round,100);
 assert.equal(staffCollisionPositions(k,layout,false).length,1);sitOutStaff(k,round,bean.id);
 assert.equal(staffCollisionPositions(k,layout,false).length,0);startStaffShift(k,{money:100},layout);assert.equal(staffCollisionPositions(k,layout,true).length,0);
});
test('you never bump into a dog switched off for the shift',async()=>{
 const {staffCollisionPositions}=await import('../dist/staff.js');const {k,layout}=scene();hireBarista(k,round,100);const [bean]=staffMembers(k);confirmStaff(k,round,100);
 assert.equal(staffCollisionPositions(k,layout,false).length,1);sitOutStaff(k,round,bean.id);
 assert.equal(staffCollisionPositions(k,layout,false).length,0);startStaffShift(k,{money:100},layout);assert.equal(staffCollisionPositions(k,layout,true).length,0);
});
