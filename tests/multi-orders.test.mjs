import test from 'node:test';
import assert from 'node:assert/strict';
import {initialCustomers,nextCustomer,tickCustomers,customerMood} from '../dist/customers.js';
import {initialStations} from '../dist/stations.js';
import {roundDuration} from '../dist/rounds.js';

function tickets(kitchen,round){const customers=initialCustomers(kitchen,round);return [customers.people[0],...Array.from({length:29},()=>nextCustomer(customers,kitchen,null,()=>.99))]}
test('rounds 1–5 increase pressure, with equipment-gated larger orders',()=>{
 for(let round=1;round<=5;round++){
  const kitchen=initialStations(),single=tickets(kitchen,round);
  assert(single.every(p=>p.totalItems===1));
  assert.equal(single[0].patience,45);
  assert.equal(roundDuration(round),round>=5?120:90);
  kitchen.fridgePlaced=true;
  const stocked=tickets(kitchen,round),every=[5,5,5,4,3][round-1];
  assert.equal(stocked[0].totalItems,1);
  stocked.forEach((p,i)=>assert.equal(p.totalItems,(i+1)%every===0&&(round!==3||i===4)?2:1));
 }
});
test('installed matcha gives one triple on the second ticket only from the $100-target stage',()=>{
 const kitchen=initialStations();kitchen.stations.push({id:'matcha',counter:'counter-2'});kitchen.matchaLesson={drink:'matcha',complete:true,learned:[]};
 for(let round=1;round<=6;round++){
  const orders=tickets(kitchen,round);
  assert.equal(orders.filter(p=>p.totalItems===3).length,round>=5?1:0);
  assert.equal(orders[1].totalItems,round>=5?3:1);
  if(round>=5)assert(orders[1].items.includes('matcha'));
  assert.equal(orders[1].patience,45);
 }
 kitchen.stations.at(-1).counter=null;
 assert(tickets(kitchen,5).every(p=>p.totalItems===1));
});
test('multi orders can request two milk drinks whenever the fridge is placed',()=>{
 const kitchen=initialStations();kitchen.fridgePlaced=true;kitchen.iceLesson={complete:true};kitchen.milkLesson={complete:true};
 const customers=initialCustomers(kitchen,5);customers.nextOrder=2;
 assert.deepEqual(nextCustomer(customers,kitchen,null,()=>.99).items,['latte','latte']);
 customers.nextOrder=5;assert.deepEqual(nextCustomer(customers,kitchen,null,()=>.99).items,['latte','latte']);
});
function setup(){
 const kitchen=initialStations(),customers=initialCustomers(kitchen,5);
 const person={phase:'waiting',elapsed:0,order:'matcha',items:['matcha','coffee','coffee'],totalItems:3,delivered:0,patience:45};
 customers.people=[person];return {kitchen,customers,person};
}
test('mixed orders accept any requested drink, pay per item and return all three cups under backpressure',()=>{
 const {kitchen,customers,person}=setup();
 kitchen.loose['order-counter']='latte';tickCustomers(customers,kitchen,0);assert.equal(customers.money,0);
 for(const [i,drink] of ['coffee','matcha','coffee'].entries()){
  kitchen.loose['order-counter']=drink;tickCustomers(customers,kitchen,0);
  assert.equal(customers.money,[6,16,22][i]);assert.equal(person.items.length,2-i);
  assert.equal(person.phase,i===2?'walking':'waiting');
 }
 tickCustomers(customers,kitchen,1.2);tickCustomers(customers,kitchen,3);
 kitchen.returns=['dirty','dirty','dirty'];tickCustomers(customers,kitchen,1.3);
 assert.equal(person.returned,undefined);
 for(let i=0;i<3;i++){kitchen.returns.pop();tickCustomers(customers,kitchen,0);assert.equal(kitchen.returns.length,3)}
 assert.equal(person.returned,3);assert.equal(customers.served,1);assert.equal(person.phase,'leaving');
});
test('partial-order timeout returns delivered cups without resetting patience or paying for missing drinks',()=>{
 const {kitchen,customers,person}=setup();
 kitchen.loose['order-counter']='coffee';tickCustomers(customers,kitchen,20);
 assert.equal(person.elapsed,20);assert.equal(customerMood(person).remaining,25);
 tickCustomers(customers,kitchen,25);assert.equal(person.phase,'angry');assert.equal(customers.money,5);
 kitchen.returns=['dirty','dirty','dirty'];tickCustomers(customers,kitchen,2);assert.equal(person.phase,'angry');
 // The next rat doesn't wait for the angry one to hand its mug back (auds, Dec 12).
 assert.ok(customers.people.some(p=>p!==person&&['arriving','waiting'].includes(p.phase)));
 kitchen.returns.pop();tickCustomers(customers,kitchen,0);assert.equal(person.returned,1);assert.equal(kitchen.returns.length,3);
 tickCustomers(customers,kitchen,2);assert.equal(customers.served,0);assert.equal(person.phase,'queued');
});

test('stocked milk and installed matcha cannot generate triples before the $100-target stage',()=>{
 const kitchen=initialStations();kitchen.fridgePlaced=true;
 kitchen.stations.push({id:'matcha',counter:'counter-2'});
 for(const round of [1,2,3,4]){
  const orders=tickets(kitchen,round);
  assert(orders.every(p=>p.totalItems<=2));
  assert(orders.some(p=>p.totalItems===2));
 }
});

 test('round 3 issues at most one double even when milk arrives late, and resets on retry',()=>{
 const kitchen=initialStations(),customers=initialCustomers(kitchen,3);
 for(let i=0;i<9;i++)assert.equal(nextCustomer(customers,kitchen).totalItems,1);
 kitchen.fridgePlaced=true;
 const orders=Array.from({length:30},()=>nextCustomer(customers,kitchen));
 assert.equal(orders.filter(p=>p.totalItems===2).length,1);
 assert.equal(tickets(kitchen,3).filter(p=>p.totalItems===2).length,1);
 });

test('$80-target orders contain at most two drinks and one dirty matcha, hot or iced',()=>{
 const kitchen=initialStations();kitchen.fridgePlaced=true;kitchen.iceDispenserPlaced=true;kitchen.upgrades={...kitchen.upgrades,matchaAuto:true};kitchen.stations.push({id:'matcha',counter:'counter-2'});
 for(const temperature of [.1,.9]){
  const c=initialCustomers(kitchen,4);c.nextOrder=3;let calls=0;
  const p=nextCustomer(c,kitchen,null,()=>++calls%2===1?.99:temperature);
  assert.equal(p.totalItems,2);assert.equal(p.items.filter(drink=>drink.startsWith('dirty-')).length,1);
  assert.equal(p.items[0],temperature<.35?'dirty-iced-matcha-latte':'dirty-matcha-latte');
 }
});

test('before the $200 shifts, 2 and 3 cup orders never hold more than one dirty matcha (hot or iced)',()=>{
 const kitchen=initialStations();kitchen.fridgePlaced=true;kitchen.iceDispenserPlaced=true;kitchen.upgrades={...kitchen.upgrades,matchaAuto:true};kitchen.stations.push({id:'matcha',counter:'counter-2'});
 kitchen.matchaLesson={learned:['matcha-latte','matcha','dirty-matcha-latte']};
 const dirty=d=>d.startsWith('dirty-');
 for(let round=1;round<=7;round++)for(const r of [.99,.6,.1])for(let ticket=1;ticket<=12;ticket++){
  const c=initialCustomers(kitchen,round);c.nextOrder=ticket;
  const p=nextCustomer(c,kitchen,null,()=>r);
  if(p.items)assert(p.items.filter(dirty).length<=1,'round '+round+': '+p.items.join(', '));
 }
 // Randomised sweep over many seeds.
 let seed=1;const rand=()=>(seed=(seed*16807)%2147483647)/2147483647;
 for(let round=5;round<=7;round++)for(let n=0;n<300;n++){
  const c=initialCustomers(kitchen,round);c.nextOrder=n%6;
  const p=nextCustomer(c,kitchen,null,rand);
  if(p.items)assert(p.items.filter(dirty).length<=1,'round '+round+': '+p.items.join(', '));
 }
});
