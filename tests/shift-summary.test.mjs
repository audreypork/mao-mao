import test from 'node:test';
import assert from 'node:assert/strict';
import {initialCustomers,tickCustomers} from '../dist/customers.js';
import {shiftReceipt} from '../dist/shift-summary.js';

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
