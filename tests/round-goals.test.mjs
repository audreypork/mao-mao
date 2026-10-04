import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {roundCustomerGoal} from '../dist/rounds.js';
import {initialCustomers,tickCustomers} from '../dist/customers.js';
import {initialStations} from '../dist/stations.js';

test('goals ramp gently from five and cap at eight customers',()=>{
 assert.deepEqual([1,2,3,4,5,6,7,20].map(roundCustomerGoal),[5,6,7,8,8,8,8,8]);
});
test('only a successful handoff counts, immediately, even with a full return counter',()=>{
 const customers=initialCustomers(),kitchen=initialStations();
 customers.people[0].phase='waiting';kitchen.returns=['dirty','dirty','dirty'];
 kitchen.loose['order-counter']='matcha';
 tickCustomers(customers,kitchen,.1);assert.equal(customers.served,0);
 kitchen.loose['order-counter']='coffee';
 tickCustomers(customers,kitchen,.1);assert.equal(customers.served,1);
 for(const dt of [1.3,3.1,1.4])tickCustomers(customers,kitchen,dt);
 assert.equal(customers.served,1);
 kitchen.returns=[];tickCustomers(customers,kitchen,.1);
 assert.equal(customers.served,1,'returning the cup must not count twice');
 assert.equal(initialCustomers().served,0,'a fresh round resets progress');
});
test('expired customers do not count toward the goal',()=>{
 const customers=initialCustomers(),kitchen=initialStations();
 customers.people[0].phase='waiting';tickCustomers(customers,kitchen,45);
 assert.equal(customers.served,0);
});
test('HUD follows shared round state, reports success and restores between-round controls',()=>{
 const nodes=new Map(),classes=new Set();
 const node=id=>{if(!nodes.has(id))nodes.set(id,{textContent:'',setAttribute(key,value){this[key]=value},classList:{toggle(){}}});return nodes.get(id)};
 const round={number:2,phase:'playing'},customers={served:2};
 const c=vm.createContext({round,customers,roundCustomerGoal,$:node,
 document:{body:{classList:{toggle:(name,on)=>on?classes.add(name):classes.delete(name)}}}});
 const source=fs.readFileSync(new URL('../dist/game.js',import.meta.url),'utf8');
 vm.runInContext(source.slice(source.indexOf('function updateRoundGoal('),source.indexOf('function updateRoundUI(')),c);
 const update=()=>vm.runInContext('updateRoundGoal()',c);
 update();assert.equal(node('roundGoalCount').textContent,'2 / 6');assert.equal(node('roundGoal').hidden,false);assert.ok(classes.has('round-playing'));
 customers.served=6;update();assert.equal(node('roundGoal')['aria-label'],'6 of 6 customers served');
 round.phase='finished';update();assert.equal(node('roundGoal').hidden,true);assert.equal(classes.has('round-playing'),false);assert.equal(node('roundGoalSummary').textContent,'Serve 7 customers');
 round.number=3;round.phase='playing';customers.served=0;update();assert.equal(node('roundGoalCount').textContent,'0 / 7');
});

test('round three has one two-drink customer, accepts either order, and returns both cups',()=>{
 for(const drinks of [['coffee','latte'],['latte','coffee']]){
  const kitchen=initialStations();kitchen.groceryMilk=4;
  const customers=initialCustomers(kitchen,3);customers.people[0].phase='waiting';
  assert.equal(customers.people.filter(p=>p.orders?.length===2).length,1);
  kitchen.loose['order-counter']=drinks[0];tickCustomers(customers,kitchen,.1);
  assert.equal(customers.served,0);assert.equal(customers.people[0].phase,'waiting');
  kitchen.loose['order-counter']=drinks[0];tickCustomers(customers,kitchen,.1);
  assert.equal(kitchen.loose['order-counter'],drinks[0]);
  kitchen.loose['order-counter']=drinks[1];tickCustomers(customers,kitchen,.1);
  assert.equal(customers.served,1);assert.equal(customers.money,13);
  for(const dt of [1.3,3.1,1.4,.1])tickCustomers(customers,kitchen,dt);
  assert.equal(kitchen.returns.length,2);assert.equal(customers.served,1);
 }
 assert.equal(initialCustomers(initialStations(),2).people.some(p=>p.orders),false);
});
