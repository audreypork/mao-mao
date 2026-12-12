import test from 'node:test';
import assert from 'node:assert/strict';
import {createMachine,forMachines} from '../dist/machines.js';
import {tickAutoMilk} from '../dist/milk.js';
import {syncStaffOrders} from '../dist/staff-orders.js';
// auds (Dec 12): the coffee machine held a dirty matcha base for an ICED dirty matcha and a coffee for a hot latte.
// The milk steamed for the latte went into the dirty matcha base, so neither cup matched any order.
function kitchen(){
 const machine=createMachine('coffee','coffee',{level:4,counter:'counter-1'});assert.equal(machine.slots.length,2);
 machine.slots[0].production={remaining:0,manual:false,drink:'coffee+matcha',drinkId:'drink-1'};
 machine.slots[1].production={remaining:0,manual:false,drink:'coffee',drinkId:'drink-2',staffOwner:'staff-1',staffToken:7};
 machine.milk={type:'regular',amount:1,temperature:65,texture:1,steamed:true,poured:0,remaining:0,targetRecipe:'latte',targetToken:7};
 return{stations:[machine],loose:{},staff:{drinks:[{id:'drink-1',recipe:'dirty-iced-matcha-latte'},{id:'drink-2',recipe:'latte'}]},machine};
}
test('steamed milk goes into the latte it was steamed for, not the iced dirty matcha base beside it',()=>{
 const k=kitchen();forMachines(k,'coffee',v=>tickAutoMilk(v,.1));
 assert.equal(k.machine.slots[0].production.drink,'coffee+matcha');
 assert.equal(k.machine.slots[1].production.drink,'latte');
});
test('without a latte to take it, steamed milk never goes into a cup meant for an iced drink',()=>{
 const k=kitchen();k.machine.slots[1].production=null;forMachines(k,'coffee',v=>tickAutoMilk(v,.1));
 assert.equal(k.machine.slots[0].production.drink,'coffee+matcha');assert.ok(k.machine.milk);
});
test('a hot-milk cup is never matched to an iced order',()=>{
 const k={stations:[createMachine('coffee','coffee',{level:4,counter:'counter-1'})],loose:{'counter-3':'dirty-matcha-latte'}};
 const customers={active:0,people:[{phase:'waiting',order:'dirty-iced-matcha-latte',items:['dirty-iced-matcha-latte']}]};
 const [drink]=syncStaffOrders(k,customers,[],null);assert.equal(drink.location,null);
});
