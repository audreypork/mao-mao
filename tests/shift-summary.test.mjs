import test from 'node:test';
import assert from 'node:assert/strict';
import {initialCustomers,tickCustomers} from '../dist/customers.js';
import {phoneHarness} from './helpers/phone-dom.mjs';
import {createShiftSummary,shiftReceipt,tallySteps,tallyTimes,recordDrinkSale} from '../dist/shift-summary.js';

test('receipt tracks actual payments by drink, including partial orders and patience pricing',()=>{
 const customers=initialCustomers(),kitchen={loose:{},returns:[]};
 customers.people=Array.from({length:4},()=>({phase:'queued',elapsed:0}));
 customers.people[0]={phase:'waiting',elapsed:0,order:'coffee',items:['coffee','latte'],delivered:0,patience:45};
 kitchen.loose['order-counter']='coffee';tickCustomers(customers,kitchen,0);
 assert.equal(customers.served,0);assert.equal(customers.money,6);
 customers.people[0].elapsed=20;kitchen.loose['order-counter']='latte';tickCustomers(customers,kitchen,0);
 assert.equal(customers.money,12);assert.equal(customers.served,1);
 const receipt=shiftReceipt({earned:12,shiftCosts:20},customers);
 assert.deepEqual(receipt,{rows:[{name:'Black coffee',count:1,earned:6},{name:'Latte',count:1,earned:6}],tips:0,sales:12,costs:20,profit:-8});
 tickCustomers(customers,kitchen,0);assert.equal(customers.drinkSales.latte.count,1);
 assert.deepEqual(initialCustomers().drinkSales,{});
 assert.deepEqual(shiftReceipt({earned:0},{}).rows,[]);
});

test('tips get their own receipt line after the drinks and before wages',()=>{
 const customers=initialCustomers();assert.equal(customers.shiftTips,0);
 recordDrinkSale(customers,'latte',6,1);recordDrinkSale(customers,'latte',6,0);
 assert.deepEqual(customers.drinkSales.latte,{count:2,earned:12});assert.equal(customers.shiftTips,1);
 const receipt=shiftReceipt({earned:13,shiftCosts:5},customers);
 assert.deepEqual(tallySteps(receipt).map(s=>[s.name,s.amount,s.total]),[['Latte','$12',12],['Tips','$1',13],['Wages','−$5',8]]);
});

test('fixed drink prices are reflected in payments and shift receipts',()=>{
 for(const [drink,price] of [['iced-latte',8],['matcha',10],['matcha-latte',12],['iced-matcha-latte',12],['dirty-matcha-latte',17],['dirty-iced-matcha-latte',16]])for(const elapsed of [0,20,35]){
  const customers=initialCustomers();customers.people=[{phase:'waiting',elapsed,order:drink,patience:45,delivered:0}];
  const kitchen={loose:{'order-counter':drink},returns:[]};tickCustomers(customers,kitchen,0);
  assert.equal(customers.money,price);assert.equal(customers.drinkSales[drink].earned,price);
 }
});

test('shift results use a visual goal with gentle copy and no shortfall line',()=>{
 const h=phoneHarness(createShiftSummary);let continued=0;
 try{
  const ui=h.make({onOK:()=>continued++}),summary=ui.phone;
  summary.show({earned:181,shiftCosts:35,target:150,result:'failed'},{});h.advance(10000);
  assert.equal(ui.nodes.get('#shift-summary-title').textContent,'Not quite today');
  assert.equal(ui.nodes.get('.shift-goal-numbers strong').textContent,'$146');
  assert.doesNotMatch(ui.dialog.innerHTML,/short of the goal|shift-goal-caption|Target missed|Retry this target/);
  assert.equal(ui.nodes.get('button').textContent,'Finish shift');
  ui.nodes.get('button').onclick();assert.equal(continued,1);assert.equal(summary.active,false);
  summary.show({earned:170,shiftCosts:20,target:150,result:'passed'},{});h.advance(10000);
  assert.equal(ui.nodes.get('#shift-summary-title').textContent,'Goal reached!');
  assert.equal(ui.nodes.get('.shift-goal-track').querySelector('span').style.width,'100%');
  summary.close();summary.show({earned:0,shiftCosts:20,target:150,result:'failed'},{});h.advance(10000);
  assert.equal(ui.nodes.get('.shift-goal-track').querySelector('span').style.width,'0%');
  assert.equal(ui.nodes.get('.shift-goal-numbers strong').textContent,'−$20');
 }finally{h.restore()}
});

test('the tally adds each drink line in turn, then takes off wages, with a click per line',()=>{
 assert.deepEqual(tallySteps({rows:[{name:'Latte',count:2,earned:12},{name:'Matcha',count:1,earned:10}],costs:5}).map(s=>[s.name,s.amount,s.total]),[['Latte','$12',12],['Matcha','$10',22],['Wages','−$5',17]]);
 assert.deepEqual(tallyTimes([{},{},{},{},{},{},{cost:true}]),[220,305,390,475,725,810,1060]);
 const h=phoneHarness(createShiftSummary),ticks=[];let goals=0;
 try{
  const ui=h.make({onOK(){},onTally:(step,kind)=>ticks.push(kind),onGoal:()=>goals++});
  const customers={drinkSales:{latte:{count:2,earned:12},matcha:{count:1,earned:10}}};
  ui.phone.show({earned:22,shiftCosts:5,target:20,result:'passed'},customers);
  const amount=ui.nodes.get('.shift-goal-numbers strong'),fill=ui.nodes.get('.shift-goal-track').querySelector('span');
  assert.equal(amount.textContent,'$0');assert.deepEqual(ticks,[]);
  h.advance(220);assert.deepEqual(ticks,['sale']);assert.equal(amount.textContent,'$12');assert.equal(fill.style.width,'60%');
  h.advance(85);assert.equal(amount.textContent,'$22');assert.equal(fill.style.width,'100%');assert.equal(goals,1);
  h.advance(250);assert.deepEqual(ticks,['sale','sale','cost']);assert.equal(amount.textContent,'$17');
  ui.phone.close();ui.phone.show({earned:22,shiftCosts:5,target:20,result:'passed'},customers);ui.phone.close();h.advance(5000);
  assert.equal(ticks.length,3);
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
