import test from 'node:test';
import assert from 'node:assert/strict';
import {freshMilk,tickAutoMilk} from '../dist/milk.js';
import {initialStations,tickCoffee} from '../dist/stations.js';
import {createMachine,migrateMachines} from '../dist/machines.js';
import {addIngredient} from '../dist/recipes.js';
for(const drink of ['coffee','matcha','coffee+matcha'])test('prepared milk pours into finished '+drink+' regardless of old recipe or worker reservation',()=>{
 const s={brew:{drink,manual:false,remaining:1},milk:{...freshMilk(),amount:1,steamed:true,targetRecipe:'dirty-matcha-latte',targetToken:'old-worker'}};
 assert.equal(tickAutoMilk(s,0),false);assert.equal(s.brew.drink,drink);s.brew.remaining=0;assert.equal(tickAutoMilk(s,0),true);assert.equal(s.brew.drink,addIngredient(drink,'milk'));assert.equal(s.milk,null);assert.equal(tickAutoMilk(s,1),false);
});
test('prepared milk survives reload and waits for extraction on its own machine only',()=>{
 let s=initialStations();migrateMachines(s);s.stations.push(createMachine('coffee','coffee-2',{counter:'counter-2'}));s.stations[0].milk={...freshMilk(),amount:1,steamed:true};s.stations[0].slots[0].production={drink:'coffee',manual:false,remaining:2.5};s.stations.at(-1).slots[0].production={drink:'coffee',manual:false,remaining:0};
 s=JSON.parse(JSON.stringify(s));tickAutoMilk(s,0);assert.ok(s.stations[0].milk);tickCoffee(s,3);tickAutoMilk(s,0);assert.equal(s.stations[0].slots[0].production.drink,'latte');assert.equal(s.stations.at(-1).slots[0].production.drink,'coffee');
});
test('milk waits if the cup is absent, iced, already milky or still being prepared',()=>{
 for(const brew of [null,{drink:'iced-coffee',remaining:0,manual:false},{drink:'latte',remaining:0,manual:false},{drink:'coffee',remaining:0,manual:true}]){const s={brew,milk:{...freshMilk(),amount:1,steamed:true}};assert.equal(tickAutoMilk(s,1),false);assert.ok(s.milk)}
});
