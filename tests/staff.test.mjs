import {tickAutoMatcha} from '../dist/matcha.js';
import {initialLayout,GRID,occupied,tileAt} from '../dist/layout.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {hireBarista,setStaffJob,staffPosition,setStaffScheduled,startStaffShift,tickStaff,bestShiftEarnings} from '../dist/staff.js';
import {initialRound,startRound,tickRound} from '../dist/rounds.js';
import {initialStations,tickCoffee} from '../dist/stations.js';
import {migrateMachines,createMachine,machineView} from '../dist/machines.js';
import {initialCustomers,tickCustomers} from '../dist/customers.js';
import {purchaseMachine,machineCatalogue} from '../dist/machine-shop.js';
import {createPhone} from '../dist/phone.js';
import {phoneHarness} from './helpers/phone-dom.mjs';
test('hiring needs $100 earned in one completed shift, persists across shifts, and costs $20 per worked shift',()=>{
 const k=initialStations(),r=initialRound(),wallet={money:500};startRound(r,wallet.money);
 tickRound(r,89,599);assert.equal(bestShiftEarnings(r),0);assert.equal(hireBarista(k,r).ok,false);
 tickRound(r,1,600);wallet.money=600;assert.equal(bestShiftEarnings(r),100);assert.equal(hireBarista(k,r).ok,true);assert.equal(hireBarista(k,r).ok,false);
 startStaffShift(k,wallet);assert.equal(wallet.money,580);assert.equal(k.staff.onDuty,true);startRound(r,wallet.money);tickRound(r,90,580);assert.equal(r.earned,0);assert.equal(bestShiftEarnings(r),100);
 const loaded=JSON.parse(JSON.stringify({k,r}));assert.equal(loaded.k.staff.hired,true);assert.equal(bestShiftEarnings(loaded.r),100);
 wallet.money=19;startStaffShift(k,wallet);assert.equal(k.staff.onDuty,false);assert.equal(wallet.money,19);
 wallet.money=20;startStaffShift(k,wallet);assert.equal(k.staff.onDuty,true);assert.equal(wallet.money,0);
});
test('barista brews on demand with real cups and normal brewing time, without serving or washing',()=>{
 const k=initialStations();migrateMachines(k);k.staff={hired:true,onDuty:true};
 const c={people:[{phase:'waiting',items:['coffee','latte']}]};
 assert.equal(tickStaff(k,c,0,['coffee']),false);
 assert.equal(tickStaff(k,c,0),true);assert.equal(k.stations.find(m=>m.id==='cups').cups,2);
 assert.equal(k.brew.remaining,2.5);assert.equal(k.brew.manual,false);
 assert.equal(tickStaff(k,c,0),false);tickCoffee(k,2.5);
 assert.equal(k.brew.remaining,0);assert.equal(k.loose['order-counter'],undefined);
 k.held=k.brew.drink;k.brew=null;
 assert.equal(tickStaff(k,c,0),true);tickCoffee(k,2.5);
 k.stations.push(createMachine('coffee','coffee-2',{counter:'counter-2'}));
 assert.equal(tickStaff(k,c,10),false);
 k.returns=['dirty'];c.people=[];assert.equal(tickStaff(k,c,10),false);assert.equal(k.returns.length,1);
});
test('barista counts guest drinks and waits for clean cups and available equipment',()=>{
 const k=initialStations();migrateMachines(k);k.staff={onDuty:true};const c={people:[{phase:'waiting',order:'latte'}]};
 assert.equal(tickStaff(k,c,0,[],'coffee'),false);
 k.stations.find(m=>m.id==='cups').cups=0;assert.equal(tickStaff(k,c,0),false);
 k.loose['counter-4']='clean';assert.equal(tickStaff(k,c,0),true);assert.equal(k.loose['counter-4'],undefined);
 k.brew=null;k.sinkCup='clean';assert.equal(tickStaff(k,c,0,['sink']),false);assert.equal(tickStaff(k,c,0),true);assert.equal(k.sinkCup,null);
});
test('Clover introduces phone hiring once, after blocking dialogs close',()=>{
 const h=phoneHarness(createPhone),state={round:{phase:'finished',earned:99},money:200,staff:null,busy:false};let hired=0;
 try{const ui=h.make({getState:()=>state,onHire:()=>{hired++;state.staff={hired:true};return{ok:true}}});ui.phone.update();assert.equal(ui.button.disabled,true);ui.button.onclick();assert.equal(ui.phone.active,false);
 state.round.earned=100;state.busy=true;ui.phone.update();assert.equal(ui.phone.active,false);state.busy=false;ui.phone.update();assert.equal(ui.phone.active,true);assert.equal(ui.nodes.get('.phone-call').hidden,false);assert.equal(ui.phone.snapshot.hiringCallAnswered,false);ui.nodes.get('.phone-next').onclick();assert.equal(hired,0);ui.nodes.get('.phone-answer').onclick();assert.equal(ui.nodes.get('.phone-call').hidden,true);assert.match(ui.nodes.get('.hiring-introduction').textContent,/Clover.*phone/);assert.equal(ui.phone.snapshot.baristaIntroduced,true);ui.phone.close();ui.phone.update();assert.equal(ui.button.disabled,false);assert.equal(ui.phone.active,false);ui.button.onclick();assert.equal(ui.phone.active,true);ui.nodes.get('.phone-next').onclick();assert.equal(hired,1);assert.equal(ui.nodes.get('.phone-next').disabled,true);assert.match(ui.dialog.innerHTML,/Cat barista/);
 state.round.phase='playing';ui.phone.update();assert.equal(ui.phone.active,false);assert.equal(ui.button.disabled,true);
 }finally{h.restore()}
});
test('automatic matcha costs $40 with no additional profit gate',()=>{
 const k=initialStations();k.upgrades={matcha:true};migrateMachines(k);const wallet={money:200};
 const bought=purchaseMachine(k,wallet,'machine:new:matcha',null,4);assert.equal(bought.ok,true);assert.equal(wallet.money,170);
 const id='machine:upgrade:'+bought.machineId;assert.ok(!machineCatalogue(k,4,60).find(m=>m.id===id).locked);
 assert.equal(purchaseMachine(k,wallet,id,null,4,60).ok,true);assert.equal(wallet.money,130);assert.equal(k.stations.at(-1).level,2);
});

test('phone shift scheduling persists and time off costs no wages',()=>{
 const k={staff:{hired:true}},r={phase:'finished'},wallet={money:100};
 assert.equal(setStaffScheduled(k,{phase:'playing'},false).ok,false);
 assert.equal(setStaffScheduled(k,r,false).ok,true);
 const loaded=JSON.parse(JSON.stringify(k));startStaffShift(loaded,wallet);assert.equal(loaded.staff.onDuty,false);assert.equal(wallet.money,100);
 assert.equal(setStaffScheduled(loaded,r,true).ok,true);startStaffShift(loaded,wallet);assert.equal(loaded.staff.onDuty,true);assert.equal(wallet.money,80);
});
test('phone toggles work schedule after hiring',()=>{
 const h=phoneHarness(createPhone),state={round:{phase:'finished',earned:100},money:100,staff:{hired:true},busy:false};
 try{const ui=h.make({savedState:{hiringCallAnswered:true},getState:()=>state,onSchedule:scheduled=>{state.staff.scheduled=scheduled;return{ok:true}}});
 ui.nodes.get('.staff-schedule').onclick();assert.equal(state.staff.scheduled,false);assert.match(ui.nodes.get('.hiring-status').textContent,/no wage/);
 ui.nodes.get('.staff-schedule').onclick();assert.equal(state.staff.scheduled,true);
 state.round.phase='playing';ui.nodes.get('.staff-schedule').onclick();assert.equal(state.staff.scheduled,true);
 }finally{h.restore()}
});

test('assigned matcha barista prepares only needed matcha using cups and normal production',()=>{
 const k=initialStations();migrateMachines(k);k.staff={hired:true,onDuty:true};const r={phase:'finished'};
 assert.equal(setStaffJob(k,r,'matcha').ok,false);
 k.stations.push(createMachine('matcha','matcha',{counter:'counter-2'}));assert.equal(setStaffJob(k,r,'matcha').ok,true);
 assert.equal(setStaffJob(k,{phase:'playing'},'coffee').ok,false);
 const c={people:[{phase:'waiting',items:['coffee','matcha-latte']}]};
 assert.equal(tickStaff(k,c,0,['matcha']),false);assert.equal(tickStaff(k,c,0),true);assert.equal(k.brew,null);
 const m=machineView(k,'matcha');assert.equal(m.matcha.remaining,4);assert.equal(m.matcha.drink,'matcha');assert.equal(tickStaff(k,c,0),false);
 tickAutoMatcha(k,4);assert.equal(m.matcha.poured,true);assert.equal(tickStaff(k,c,0),false);
});
test('staff positions remain on clear kitchen floor after rearranging stations',()=>{
 const k=initialStations();migrateMachines(k);k.staff={hired:true,job:'coffee'};const layout=initialLayout();
 for(const [column,row] of [[2,0],[5,4],[0,0]]){Object.assign(layout.find(p=>p.id==='counter-1'),{column,row});const at=staffPosition(k,layout),tile=tileAt(at.x,at.z);assert.ok(tile.column>=0&&tile.column<GRID.columns&&tile.row>=0&&tile.row<GRID.rows);assert.equal(occupied(layout,tile.column,tile.row),undefined)}
});
test('start of shift phone lets player select a job before confirming',()=>{
 const h=phoneHarness(createPhone),state={round:{phase:'finished',earned:100},money:100,staff:{hired:true},jobs:['coffee','matcha'],busy:false};let starts=0;
 try{const ui=h.make({savedState:{hiringCallAnswered:true},getState:()=>state,onJob:job=>{state.staff.job=job;return{ok:true}},onStartShift:()=>starts++});
 assert.equal(ui.phone.prepareShift(),true);assert.equal(ui.phone.active,true);assert.equal(starts,0);
 ui.nodes.get('.staff-matcha').onclick();assert.equal(state.staff.job,'matcha');ui.nodes.get('.staff-start').onclick();assert.equal(starts,1);assert.equal(ui.phone.active,false);
 state.jobs=['coffee'];ui.phone.prepareShift();assert.equal(ui.nodes.get('.staff-matcha').disabled,true);assert.equal(ui.nodes.get('.staff-start').disabled,true);ui.nodes.get('.staff-coffee').onclick();assert.equal(ui.nodes.get('.staff-start').disabled,false);
 }finally{h.restore()}
});
