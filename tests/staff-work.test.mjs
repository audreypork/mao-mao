import test from 'node:test';
import assert from 'node:assert/strict';
import {initialLayout,occupied,tileAt,centerOf} from '../dist/layout.js';
import {initialStations,tickCoffee} from '../dist/stations.js';
import {createMachine,migrateMachines,machineView,machineSlotState} from '../dist/machines.js';
import {hireBarista,assignStaff,staffMembers,startStaffShift,endStaffShift,tickStaff} from '../dist/staff.js';
import {tickAutoMilk,addFridgeMilk} from '../dist/milk.js';
import {addMatchaMilk,tickAutoMatcha} from '../dist/matcha.js';
import {isHotDrink} from '../dist/drinks.js';
import {applyStationPatch,stationPatch} from '../dist/multiplayer-state.js';
const round={phase:'finished',earned:105};
function setup(recipe='latte',job='coffee'){
 const k=initialStations();migrateMachines(k);const layout=initialLayout();layout.push({id:'fridge',kind:'fridge',column:1,row:3,rotation:1});k.fridgePlaced=true;
 k.stations.push(createMachine('matcha','matcha',{counter:'counter-2'}));hireBarista(k,round,100);const person=staffMembers(k)[0];assignStaff(k,round,person.id,job);startStaffShift(k,{money:100});
 return{k,layout,person,c:{people:[{phase:'waiting',order:recipe}]}};
}
function step(s,n=1,locks=[]){for(let i=0;i<n;i++){tickCoffee(s.k,.1);tickAutoMilk(s.k,.1);tickAutoMatcha(s.k,.1);tickStaff(s.k,s.c,.1,locks,null,s.layout)}}
function until(s,predicate,max=1000){for(let i=0;i<max;i++){if(predicate())return;step(s)}assert.fail('Timed out: '+JSON.stringify(s.person))}
test('matcha milk has temperature and time, cannot be collected early, and preserves co-op progress',()=>{
 const s=setup('matcha-latte','matcha'),view=machineView(s.k,'matcha');view.matcha={step:3,progress:1,ready:true,poured:true,drink:'matcha'};s.k.held='milk';assert.equal(addMatchaMilk(view),true);
 assert.equal(view.matcha.drink,'matcha');assert.equal(machineSlotState(view.machine,0).output,null);tickAutoMatcha(s.k,1);assert.equal(view.matcha.milkRemaining,2);assert.equal(view.matcha.milkTemperature,35);
 const guest=setup('matcha-latte','matcha').k;assert.equal(applyStationPatch(guest,'matcha',stationPatch(s.k,'matcha'),'matcha'),true);tickAutoMatcha(guest,2);assert.equal(machineView(guest,'matcha').matcha.drink,'matcha-latte');assert.equal(machineView(guest,'matcha').matcha.milkTemperature,65);
});
test('steam is only for hot drinks, including matcha; fridge milk and ice stay cold',()=>{
 for(const cup of ['coffee','latte','matcha','matcha-latte','dirty-matcha-latte'])assert.equal(isHotDrink(cup),true);
 for(const cup of ['clean','dirty','milk',null,'iced-coffee','iced-matcha-latte','cold:latte','cold:matcha-latte'])assert.equal(isHotDrink(cup),false);
 const s=setup();s.k.held='matcha';addFridgeMilk(s.k);assert.equal(s.k.held,'cold:matcha-latte');assert.equal(isHotDrink(s.k.held),false);
});
