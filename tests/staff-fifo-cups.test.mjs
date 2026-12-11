import test from 'node:test';
import assert from 'node:assert/strict';
import {initialStations,tickCoffee} from '../dist/stations.js';
import {migrateMachines,createMachine,forMachines,machineSlotState} from '../dist/machines.js';
import {initialLayout} from '../dist/layout.js';
import {hireBarista as hireBase,recruitCandidates,assignStaff,startStaffShift,tickStaff,staffMembers} from '../dist/staff.js';
import {tickAutoMatcha} from '../dist/matcha.js';
import {tickAutoMilk} from '../dist/milk.js';
// auds (Dec 12): rat 1 ordered an iced coffee, rat 2 a dirty matcha latte. The shot pulled for rat 1
// must stay rat 1's; the matcha dog starts rat 2's drink in its own cup instead of grabbing it.
function hire(k,round){recruitCandidates(k,round,()=>.999);return hireBase(k,round,200)}
function setup(){
 const k=initialStations();migrateMachines(k);k.stations.push(createMachine('matcha','matcha',{counter:'counter-4'}));
 const layout=initialLayout();layout.push({id:'fridge',kind:'fridge',column:5,row:3,rotation:3});k.fridgePlaced=true;
 for(const [i,job] of ['coffee','matcha'].entries()){const r={phase:'finished',earned:105,shiftsCompleted:i};hire(k,r);assignStaff(k,r,staffMembers(k)[i].id,job)}
 startStaffShift(k,{money:200},layout);
 return{k,layout,customers:{active:0,people:[{phase:'waiting',order:'iced-coffee',items:['iced-coffee']}]}};
}
function step(s){forMachines(s.k,'coffee',v=>{tickCoffee(v,.1);tickAutoMilk(v,.1)});tickAutoMatcha(s.k,.1);tickStaff(s.k,s.customers,.1,[],null,s.layout)}
test("a shot pulled for an earlier iced coffee is never taken for a later dirty matcha",()=>{
 const s=setup(),coffee=s.k.stations.find(m=>m.id==='coffee'),matcha=s.k.stations.find(m=>m.id==='matcha');
 let i=0;for(;i<600&&!coffee.slots.some((x,n)=>x.production?.drinkId&&machineSlotState(coffee,n).output);i++)step(s);
 const iced=s.k.staff.drinks.find(d=>d.recipe==='iced-coffee');assert.equal(coffee.slots[0].production.drinkId,iced.id);
 s.customers.people.push({phase:'waiting',order:'dirty-matcha-latte',items:['dirty-matcha-latte']});
 for(let t=0;t<400;t++){step(s);assert.equal(coffee.slots[0].production?.drinkId,iced.id,'the iced coffee shot left the coffee machine');assert.notEqual(staffMembers(s.k).find(p=>p.job==='matcha').held,'coffee')}
 const dirty=s.k.staff.drinks.find(d=>d.recipe==='dirty-matcha-latte');
 assert.equal(matcha.slots[0].production?.drinkId,dirty.id,'the matcha dog started the dirty matcha in its own cup');
 assert.equal(matcha.slots[0].production.drink,'matcha');
});
