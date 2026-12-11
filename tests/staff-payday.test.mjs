import test from 'node:test';
import assert from 'node:assert/strict';
import {startStaffShift,endStaffShift} from '../dist/staff.js';
import {initialStations} from '../dist/stations.js';
import {migrateMachines} from '../dist/machines.js';
import {initialUpgrades} from '../dist/upgrades.js';
import {initialRound,startRound,tickRound,restartRound} from '../dist/rounds.js';
import {shiftReceipt} from '../dist/shift-summary.js';
function scene(){const kitchen=initialStations();kitchen.upgrades=initialUpgrades();migrateMachines(kitchen);kitchen.staff={members:[{id:'worker',hired:true,machineId:'coffee',scheduled:true}]};return{kitchen,wallet:{money:100},round:initialRound()}}
test('wages leave the wallet only once at the end; receipt reports gross sales and net profit',()=>{
 const {kitchen,wallet,round}=scene();const wages=startStaffShift(kitchen,wallet);assert.equal(wages,15);assert.equal(wallet.money,100);startRound(round,wallet.money,wages);
 wallet.money+=50;assert.equal(tickRound(round,200,wallet.money),true);assert.equal(wallet.money,150);endStaffShift(kitchen,wallet);assert.equal(wallet.money,135);
 assert.deepEqual(shiftReceipt(round,{drinkSales:{}}),{rows:[],tips:0,sales:50,costs:15,profit:35});endStaffShift(kitchen,wallet);assert.equal(wallet.money,135);
 const loaded=JSON.parse(JSON.stringify(kitchen));endStaffShift(loaded,wallet);assert.equal(wallet.money,135);
});
test('failed shifts still pay staff, and restarting cancels the abandoned shift payroll',()=>{
 const {kitchen,wallet,round}=scene();startRound(round,wallet.money,startStaffShift(kitchen,wallet));wallet.money+=10;restartRound(round,wallet,kitchen);assert.equal(wallet.money,100);assert.equal(kitchen.staff.wagesDue,0);
 startRound(round,wallet.money,startStaffShift(kitchen,wallet));tickRound(round,200,wallet.money);assert.equal(round.result,'failed');endStaffShift(kitchen,wallet);assert.equal(wallet.money,85);
});
test('saved pending payroll settles once, and old prepaid saves are not charged again',()=>{
 const {kitchen,wallet}=scene();startStaffShift(kitchen,wallet);const loaded=JSON.parse(JSON.stringify(kitchen));endStaffShift(loaded,wallet);assert.equal(wallet.money,85);endStaffShift(loaded,wallet);assert.equal(wallet.money,85);
 delete kitchen.staff.wagesDue;endStaffShift(kitchen,wallet);assert.equal(wallet.money,85);
});
