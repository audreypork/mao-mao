import {chooseMilkPreparation} from '../dist/milk.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {takeFridgeMilk,returnFridgeMilk,tickAutoMilk} from '../dist/milk.js';
import {useStation} from '../dist/station-actions.js';
import {initialStations,interactCup,tickCoffee} from '../dist/stations.js';
import {coffeeOutput,outputArt} from '../dist/station-output.js';
const coffee={id:'counter-1',kind:'counter'};
test('fridge pickup uses one serving, cannot create free milk, and returns restore it',()=>{
 const s=initialStations();assert.equal(takeFridgeMilk(s),false);s.fridgePlaced=true;assert.equal(takeFridgeMilk(s),true);assert.equal(s.groceryMilk,undefined);assert.equal(takeFridgeMilk(s),false);assert.equal(returnFridgeMilk(s),true);assert.equal(s.groceryMilk,undefined);assert.equal(returnFridgeMilk(s),false);
});
test('milk steams without coffee and waits in the silver jug; fresh coffee then becomes milk coffee',()=>{
 const s=initialStations();s.fridgePlaced=true;takeFridgeMilk(s);useStation(s,coffee);assert.equal(s.held,null);assert.equal(s.milk.remaining,3);tickAutoMilk(s,3);assert.equal(s.milk.steamed,true);assert.equal(coffeeOutput(s),'milk');
 s.upgrades={coffee:1};s.held='clean';useStation(s,coffee);tickCoffee(s,2.5);tickAutoMilk(s,0);assert.equal(s.brew.drink,'latte');assert.equal(coffeeOutput(s),'latte');assert.equal(s.milk,null);interactCup(s,coffee.id);assert.equal(s.held,'latte');assert.equal(s.groceryMilk,undefined);
});
test('steaming next to finished espresso combines automatically; another milk cannot overwrite the jug',()=>{
 const s=initialStations();s.fridgePlaced=true;s.brew={manual:false,remaining:0,drink:'coffee'};takeFridgeMilk(s);assert.equal(useStation(s,coffee),'milk');assert.equal(chooseMilkPreparation(s,'steam'),true);assert.equal(coffeeOutput(s),'coffee');takeFridgeMilk(s);useStation(s,coffee);assert.equal(s.held,'milk');tickAutoMilk(s,3);assert.equal(s.brew.drink,'latte');assert.equal(s.milk,null);assert.equal(s.held,'milk');
});
test('milk steams alongside extraction and cannot convert unfinished espresso or an existing latte',()=>{
 const s=initialStations();s.fridgePlaced=true;s.brew={manual:true,remaining:2.5};takeFridgeMilk(s);useStation(s,coffee);tickAutoMilk(s,3);assert.equal(s.brew.drink,undefined);assert.equal(s.milk.steamed,true);s.brew={manual:false,remaining:0,drink:'latte'};tickAutoMilk(s,1);assert.equal(s.milk.steamed,true);
});
test('drink output art shows a jug or mug instead of a check',()=>{for(const kind of ['milk','coffee','latte','matcha']){assert.match(outputArt(kind),/<svg/);assert.doesNotMatch(outputArt(kind),/✓/)}assert.notEqual(outputArt('coffee'),outputArt('latte'))});

test('coffee taken before steaming finishes can be returned and becomes milk coffee automatically',()=>{
 const s=initialStations();s.brew={remaining:0,manual:false,drink:'coffee'};s.milk={amount:1,remaining:2,steamed:false};
 useStation(s,coffee);assert.equal(s.held,'coffee');assert.equal(s.brew,null);
 tickAutoMilk(s,1);useStation(s,coffee);
 assert.equal(s.held,null);assert.equal(s.brew.drink,'coffee');assert.equal(s.brew.remaining,0);assert.equal(s.milk.remaining,1);
 tickAutoMilk(s,1);assert.equal(s.brew.drink,'latte');assert.equal(s.milk,null);
 useStation(s,coffee);assert.equal(s.held,'latte');
});
test('one action combines held coffee with ready milk and does not use another serving',()=>{
 const s=initialStations();s.held='coffee';s.fridgePlaced=true;s.milkSupply=true;s.milk={amount:1,remaining:0,steamed:true};
 useStation(s,coffee);assert.equal(s.held,'latte');assert.equal(s.brew,null);assert.equal(s.milk,null);assert.equal(s.milkSupply,false);assert.equal(s.groceryMilk,undefined);
 useStation(s,coffee);assert.equal(s.held,'latte');assert.equal(s.brew,null);
});
test('returning coffee preserves occupied machines and allows storage without milk',()=>{
 const s=initialStations();s.held='coffee';s.brew={remaining:1,manual:false,drink:'coffee'};s.milk={amount:1,remaining:1,steamed:false};
 const before=JSON.stringify(s);useStation(s,coffee);assert.equal(JSON.stringify(s),before);
 s.brew=null;s.milk=null;useStation(s,coffee);assert.equal(s.held,null);assert.equal(s.brew.drink,'coffee');assert.equal(s.brew.remaining,0);
 useStation(s,coffee);assert.equal(s.held,'coffee');assert.equal(s.brew,null);
});
