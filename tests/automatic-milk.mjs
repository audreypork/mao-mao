import test from 'node:test';
import assert from 'node:assert/strict';
import {takeFridgeMilk,returnFridgeMilk,tickAutoMilk} from '../dist/milk.js';
import {useStation} from '../dist/station-actions.js';
import {initialStations,interactCup,tickCoffee} from '../dist/stations.js';
import {coffeeOutput,outputArt} from '../dist/station-output.js';
const coffee={id:'counter-1',kind:'counter'};
test('fridge pickup uses one serving, cannot create free milk, and returns restore it',()=>{
 const s=initialStations();assert.equal(takeFridgeMilk(s),false);s.groceryMilk=10;assert.equal(takeFridgeMilk(s),true);assert.equal(s.groceryMilk,9);assert.equal(takeFridgeMilk(s),false);assert.equal(returnFridgeMilk(s),true);assert.equal(s.groceryMilk,10);assert.equal(returnFridgeMilk(s),false);
});
test('milk steams without coffee and waits in the silver jug; fresh coffee then becomes milk coffee',()=>{
 const s=initialStations();s.groceryMilk=2;takeFridgeMilk(s);useStation(s,coffee);assert.equal(s.held,null);assert.equal(s.milk.remaining,3);tickAutoMilk(s,3);assert.equal(s.milk.steamed,true);assert.equal(coffeeOutput(s),'milk');
 s.upgrades={coffee:1};s.held='clean';useStation(s,coffee);tickCoffee(s,2.5);tickAutoMilk(s,0);assert.equal(s.brew.drink,'latte');assert.equal(coffeeOutput(s),'latte');assert.equal(s.milk,null);interactCup(s,coffee.id);assert.equal(s.held,'latte');assert.equal(s.groceryMilk,1);
});
test('steaming next to finished espresso combines automatically; another milk cannot overwrite the jug',()=>{
 const s=initialStations();s.groceryMilk=3;s.brew={manual:false,remaining:0,drink:'coffee'};takeFridgeMilk(s);useStation(s,coffee);assert.equal(coffeeOutput(s),'coffee');takeFridgeMilk(s);useStation(s,coffee);assert.equal(s.held,'milk');tickAutoMilk(s,3);assert.equal(s.brew.drink,'latte');assert.equal(s.milk,null);assert.equal(s.held,'milk');
});
test('milk steams alongside extraction and cannot convert unfinished espresso or an existing latte',()=>{
 const s=initialStations();s.groceryMilk=1;s.brew={manual:true,remaining:2.5};takeFridgeMilk(s);useStation(s,coffee);tickAutoMilk(s,3);assert.equal(s.brew.drink,undefined);assert.equal(s.milk.steamed,true);s.brew={manual:false,remaining:0,drink:'latte'};tickAutoMilk(s,1);assert.equal(s.milk.steamed,true);
});
test('drink output art shows a jug or mug instead of a check',()=>{for(const kind of ['milk','coffee','latte','matcha']){assert.match(outputArt(kind),/<svg/);assert.doesNotMatch(outputArt(kind),/✓/)}assert.notEqual(outputArt('coffee'),outputArt('latte'))});
