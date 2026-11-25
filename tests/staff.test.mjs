import test from 'node:test';
import assert from 'node:assert/strict';
import {hireWaitress,startStaffShift,tickStaff,bestShiftEarnings} from '../dist/staff.js';
import {initialRound,startRound,tickRound} from '../dist/rounds.js';
import {initialStations} from '../dist/stations.js';
import {migrateMachines,createMachine,machineView} from '../dist/machines.js';
import {initialCustomers,tickCustomers} from '../dist/customers.js';
import {purchaseMachine,machineCatalogue} from '../dist/machine-shop.js';
import {createPhone} from '../dist/phone.js';
import {phoneHarness} from './helpers/phone-dom.mjs';
test('hiring needs $100 earned in one completed shift, persists across shifts, and costs $20 per worked shift',()=>{
 const k=initialStations(),r=initialRound(),wallet={money:500};startRound(r,wallet.money);
 tickRound(r,89,599);assert.equal(bestShiftEarnings(r),0);assert.equal(hireWaitress(k,r).ok,false);
 tickRound(r,1,600);wallet.money=600;assert.equal(bestShiftEarnings(r),100);assert.equal(hireWaitress(k,r).ok,true);assert.equal(hireWaitress(k,r).ok,false);
 startStaffShift(k,wallet);assert.equal(wallet.money,580);assert.equal(k.staff.onDuty,true);startRound(r,wallet.money);tickRound(r,90,580);assert.equal(r.earned,0);assert.equal(bestShiftEarnings(r),100);
 const loaded=JSON.parse(JSON.stringify({k,r}));assert.equal(loaded.k.staff.hired,true);assert.equal(bestShiftEarnings(loaded.r),100);
 wallet.money=19;startStaffShift(k,wallet);assert.equal(k.staff.onDuty,false);assert.equal(wallet.money,19);
 wallet.money=20;startStaffShift(k,wallet);assert.equal(k.staff.onDuty,true);assert.equal(wallet.money,0);
});
test('waitress serves matching completed cups without touching leased machines or producing drinks',()=>{
 const k=initialStations();migrateMachines(k);k.staff={hired:true,onDuty:true,elapsed:0};k.stations.push(createMachine('coffee','coffee-2',{level:2,counter:'counter-2'}));
 k.brew={manual:false,remaining:0,prep:5,drink:'coffee'};machineView(k,'coffee-2').brew={manual:false,remaining:1,prep:4,drink:'coffee'};
 const c=initialCustomers();c.people[0]={phase:'waiting',elapsed:0,order:'coffee'};
 assert.equal(tickStaff(k,c,3,['coffee']),false);assert.ok(k.brew);assert.equal(machineView(k,'coffee-2').brew.remaining,1);
 assert.equal(tickStaff(k,c,3),true);assert.equal(k.brew,null);assert.equal(k.loose['order-counter'],'coffee');assert.equal(c.money,0);
 tickCustomers(c,k,0);assert.equal(c.money,6);assert.equal(c.served,1);
 k.returns=['dirty'];assert.equal(tickStaff(k,c,3),true);assert.equal(k.sinkCup,'dirty');assert.equal(k.returns.length,0);assert.equal(k.washRemaining,2);
});
test('phone never calls Clover and only allows unlocked between-shift hiring',()=>{
 const h=phoneHarness(createPhone),state={round:{phase:'finished',earned:99},money:200,staff:null,busy:false};let hired=0;
 try{const ui=h.make({getState:()=>state,onHire:()=>{hired++;state.staff={hired:true};return{ok:true}}});ui.phone.update();assert.equal(ui.button.disabled,true);ui.button.onclick();assert.equal(ui.phone.active,false);
 state.round.earned=100;ui.phone.update();assert.equal(ui.button.disabled,false);assert.equal(ui.phone.active,false);ui.button.onclick();assert.equal(ui.phone.active,true);ui.nodes.get('.phone-next').onclick();assert.equal(hired,1);assert.equal(ui.nodes.get('.phone-next').disabled,true);assert.doesNotMatch(ui.dialog.innerHTML,/Clover|Incoming call/);
 state.round.phase='playing';ui.phone.update();assert.equal(ui.phone.active,false);assert.equal(ui.button.disabled,true);
 }finally{h.restore()}
});
test('automatic matcha costs $40 and cannot be bought in the station purchase shift',()=>{
 const k=initialStations();k.upgrades={matcha:true};migrateMachines(k);const wallet={money:200};
 const bought=purchaseMachine(k,wallet,'machine:new:matcha',null,4);assert.equal(bought.ok,true);assert.equal(wallet.money,170);
 const id='machine:upgrade:'+bought.machineId;assert.equal(purchaseMachine(k,wallet,id,null,4).ok,false);assert.equal(wallet.money,170);assert.ok(machineCatalogue(k,4).find(m=>m.id===id).locked);
 assert.equal(purchaseMachine(k,wallet,id,null,5).ok,true);assert.equal(wallet.money,130);assert.equal(k.stations.at(-1).level,2);
});
