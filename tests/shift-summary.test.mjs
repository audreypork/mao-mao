import test from 'node:test';
import assert from 'node:assert/strict';
import {initialCustomers,tickCustomers} from '../dist/customers.js';
import {phoneHarness} from './helpers/phone-dom.mjs';
import {createShiftSummary,shiftReceipt} from '../dist/shift-summary.js';

test('receipt tracks actual payments by drink, including partial orders and patience pricing',()=>{
 const customers=initialCustomers(),kitchen={loose:{},returns:[]};
 customers.people=Array.from({length:4},()=>({phase:'queued',elapsed:0}));
 customers.people[0]={phase:'waiting',elapsed:0,order:'coffee',items:['coffee','latte'],delivered:0,patience:45};
 kitchen.loose['order-counter']='coffee';tickCustomers(customers,kitchen,0);
 assert.equal(customers.served,0);assert.equal(customers.money,6);
 customers.people[0].elapsed=20;kitchen.loose['order-counter']='latte';tickCustomers(customers,kitchen,0);
 assert.equal(customers.money,12);assert.equal(customers.served,1);
 const receipt=shiftReceipt({earned:12,shiftCosts:20},customers);
 assert.deepEqual(receipt,{rows:[{name:'Black coffee',count:1,earned:6},{name:'Latte',count:1,earned:6}],sales:12,costs:20,profit:-8});
 tickCustomers(customers,kitchen,0);assert.equal(customers.drinkSales.latte.count,1);
 assert.deepEqual(initialCustomers().drinkSales,{});
 assert.deepEqual(shiftReceipt({earned:0},{}).rows,[]);
});

test('fixed drink prices are reflected in payments and shift receipts',()=>{
 for(const [drink,price] of [['iced-latte',8],['matcha',10],['matcha-latte',12],['iced-matcha-latte',12],['dirty-matcha-latte',17],['dirty-iced-matcha-latte',16]])for(const elapsed of [0,20,35]){
  const customers=initialCustomers();customers.people=[{phase:'waiting',elapsed,order:drink,patience:45,delivered:0}];
  const kitchen={loose:{'order-counter':drink},returns:[]};tickCustomers(customers,kitchen,0);
  assert.equal(customers.money,price);assert.equal(customers.drinkSales[drink].earned,price);
 }
});

test('shift results use a visual goal with gentle copy and keep the receipt available',()=>{
 const h=phoneHarness(createShiftSummary);let continued=0;
 try{
  const ui=h.make({onOK:()=>continued++}),summary=ui.phone;
  summary.show({earned:181,shiftCosts:35,target:150,result:'failed'},{});
  assert.equal(ui.nodes.get('#shift-summary-title').textContent,'Not quite today');
  assert.equal(ui.nodes.get('.shift-goal-caption').textContent,'$4 short of the goal');
  assert.equal(ui.nodes.get('.shift-goal-numbers strong').textContent,'$146');
  assert.equal(ui.nodes.get('.shift-details').open,false);
  assert.equal(ui.nodes.get('button').textContent,'Finish shift');
  assert.doesNotMatch(ui.dialog.innerHTML,/Target missed|Retry this target/);
  ui.nodes.get('button').onclick();assert.equal(continued,1);assert.equal(summary.active,false);
  summary.show({earned:170,shiftCosts:20,target:150,result:'passed'},{});
  assert.equal(ui.nodes.get('#shift-summary-title').textContent,'Goal reached!');
  assert.equal(ui.nodes.get('.shift-goal-track').querySelector('span').style.width,'100%');
  assert.equal(ui.nodes.get('button').textContent,'Finish shift');
  summary.close();summary.show({earned:0,shiftCosts:20,target:150,result:'failed'},{});
  assert.equal(ui.nodes.get('.shift-goal-track').querySelector('span').style.width,'0%');
  assert.equal(ui.nodes.get('.shift-goal-caption').textContent,'$170 short of the goal');
 }finally{h.restore()}
});

test('the player cat smiles after a met goal and looks sad after a missed one',()=>{
 const h=phoneHarness(createShiftSummary),played=[];
 try{
  const ui=h.make({onOK(){},getPlayer:()=>({look:{}}),createCelebration:()=>({play:(person,options)=>played.push(options.expression),stop(){}})});
  ui.phone.show({earned:170,shiftCosts:20,target:150,result:'passed'},{});ui.phone.close();
  ui.phone.show({earned:10,shiftCosts:20,target:150,result:'failed'},{});
  assert.deepEqual(played,['happy','sad']);
 }finally{h.restore()}
});
