import {chooseMilkPreparation} from '../dist/milk.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {RECIPES,ingredients,addIngredient,missingIngredients,nextStations,availableRecipes} from '../dist/recipes.js';
import {initialStations,interactCup,tickCoffee,tickAutoSink} from '../dist/stations.js';
import {createMachine,migrateMachines,machineView} from '../dist/machines.js';
import {useStation} from '../dist/station-actions.js';
import {prepareMatcha,tickAutoMatcha} from '../dist/matcha.js';
import {takeFridgeMilk,tickAutoMilk,prepareMilk,freshMilk} from '../dist/milk.js';
import {iceDrink} from '../dist/drinks.js';
import {initialCustomers,tickCustomers,nextCustomer} from '../dist/customers.js';
import {stationPatch,applyStationPatch} from '../dist/multiplayer-state.js';
import {initialRound} from '../dist/rounds.js';
import {initialLayout} from '../dist/layout.js';
import {createSaveStore} from '../dist/save-games.js';
function fresh(level=2){const s=initialStations();s.upgrades={coffee:level-1,sink:1};migrateMachines(s);s.stations.push(createMachine('matcha','matcha',{level,counter:'counter-2'}));s.fridgePlaced=true;s.iceDispenserPlaced=true;return s}
const target=id=>({id,kind:'counter'});
function add(s,ingredient){
 if(ingredient==='ice'){assert.equal(iceDrink(s),true);return}
 if(ingredient==='milk'){
  if(ingredients(s.held).includes('ice')){const counter=ingredients(s.held).includes('matcha')?'counter-2':'counter-1';useStation(s,target(counter));takeFridgeMilk(s);useStation(s,target(counter));if(counter==='counter-1')chooseMilkPreparation(machineView(s,'coffee'),'cold');useStation(s,target(counter));return}
  // Stage the one cup on an ordinary counter, then prepare the unlimited milk.
  interactCup(s,'counter-4');assert.equal(takeFridgeMilk(s),true);useStation(s,target('counter-1'));tickAutoMilk(s,3);interactCup(s,'counter-4');useStation(s,target('counter-1'));return;
 }
 const counter=ingredient==='coffee'?'counter-1':'counter-2';useStation(s,target(counter));assert.equal(s.held,null);
 if(ingredient==='coffee'){
  const v=machineView(s,'coffee');if(v.brew.manual){assert.equal(useStation(s,target(counter)),'coffee');v.brew.prep=4;v.brew.manual=false;}tickCoffee(s,3);
 }else{
  const v=machineView(s,'matcha');if(!v.matcha.automatic){assert.equal(useStation(s,target(counter)),'matcha');prepareMatcha(v,'scoop');prepareMatcha(v,'water');for(let i=0;i<13;i++)prepareMatcha(v,'whisk',.08);prepareMatcha(v,'pour');}else tickAutoMatcha(s,4);
 }
 useStation(s,target(counter));assert.ok(s.held);
}
for(const level of [1,2])for(const [recipe,list] of Object.entries(RECIPES))test(`prepare, serve, return and wash ${recipe}, level ${level}`,()=>{
 const s=fresh(level);interactCup(s,'counter-3');assert.equal(s.stations.find(m=>m.id==='cups').cups,2);
 for(const i of list)add(s,i);assert.equal(s.held,recipe);
 const c=initialCustomers(s);c.people=[{phase:'waiting',elapsed:0,order:recipe,patience:45}];interactCup(s,'order-counter');tickCustomers(c,s,0);assert.equal(c.served,1);assert.equal(s.held,null);assert.equal(s.loose['order-counter'],undefined);
 for(const dt of [1.2,3,1.3])tickCustomers(c,s,dt);assert.deepEqual(s.returns,['dirty']);interactCup(s,'return-counter');interactCup(s,'counter-6');tickAutoSink(s,2);interactCup(s,'counter-6');interactCup(s,'counter-3');assert.equal(s.stations.find(m=>m.id==='cups').cups,3);
 assert.ok(s.stations.filter(m=>m.slots).every(m=>m.slots.every(slot=>!slot.production)));assert.deepEqual(s.loose,{});
});
for(const list of [['coffee','matcha','milk'],['matcha','coffee','milk'],['matcha','milk','coffee'],['coffee','ice','matcha','milk']])test('dirty recipe order '+list.join(', '),()=>{const s=fresh();interactCup(s,'counter-3');for(const i of list)add(s,i);assert.equal(s.held,list.includes('ice')?'dirty-iced-matcha-latte':'dirty-matcha-latte')});
test('independent machines and slots retain each partial cup',()=>{
 const s=fresh(4);s.stations.push(createMachine('coffee','coffee-2',{level:4,counter:'counter-5'}));
 for(const counter of ['counter-1','counter-5'])for(const cup of ['matcha','matcha-latte','iced-matcha-latte']){s.held=cup;useStation(s,target(counter));assert.equal(s.held,null)}
 const before=JSON.stringify(s);s.held='matcha';const full=JSON.stringify(s);useStation(s,target('counter-5'));assert.equal(JSON.stringify(s),full);s.held=null;
 tickCoffee(s,3);for(const counter of ['counter-1','counter-5'])for(const expected of ['coffee+matcha','dirty-matcha-latte','dirty-iced-matcha-latte']){useStation(s,target(counter));assert.equal(s.held,expected);s.held=null}
 assert.notEqual(JSON.stringify(s),before);
});
test('invalid additions, occupied counters and two filled cups preserve contents',()=>{
 const s=fresh();for(const cup of ['dirty','milk','invalid']){s.held=cup;const before=JSON.stringify(s);interactCup(s,'counter-2');assert.equal(JSON.stringify(s),before)}
 s.held='latte';assert.equal(addIngredient(s.held,'milk'),null);s.loose['counter-4']='matcha';const before=JSON.stringify(s);interactCup(s,'counter-4');assert.equal(JSON.stringify(s),before);
 s.held='iced-latte';assert.equal(iceDrink(s),false);assert.equal(s.held,'iced-latte');
});
test('planning reports missing ingredients and compatible next stations',()=>{
 assert.deepEqual(ingredients('coffee+matcha'),['coffee','matcha']);assert.deepEqual(missingIngredients('coffee','dirty-iced-matcha-latte'),['matcha','milk','ice']);assert.deepEqual(nextStations('matcha','dirty-matcha-latte'),['coffee','fridge']);assert.equal(missingIngredients('latte','matcha'),null);
});
test('orders use only placed capabilities and never order unfinished combinations',()=>{
 const s=fresh();assert.equal(availableRecipes(s).length,9);
 for(const fridge of [true,false])for(const coffee of [true,false]){s.fridgePlaced=fridge;s.stations[0].counter=coffee?'counter-1':null;const menu=availableRecipes(s),c=initialCustomers(s,5);for(let i=0;i<100;i++){const p=nextCustomer(c,s,null,()=>i/100);for(const item of p.items??[p.order])assert.ok(menu.includes(item),item)}}
});
test('partial recipes survive machine patches and saved games without changing levels',()=>{
 const s=fresh();s.held='matcha-latte';useStation(s,target('counter-1'));const other=fresh();assert.equal(applyStationPatch(other,'coffee',stationPatch(s,'coffee')),true);assert.equal(other.brew.drink,'dirty-matcha-latte');
 const data=new Map(),store=createSaveStore({getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)});s.held='coffee+matcha';
 const game={round:initialRound(),customers:initialCustomers(s),kitchen:s,layout:initialLayout(),upgrades:s.upgrades,player:{x:0,z:0,angle:0},look:{}};store.save(0,game);const loaded=store.load(0);assert.equal(loaded.kitchen.held,'coffee+matcha');assert.deepEqual(loaded.kitchen.stations,s.stations);
});
test('three matcha slots independently enrich partially filled cups',()=>{
 const s=fresh(4);for(const cup of ['coffee','latte','iced-latte']){s.held=cup;useStation(s,target('counter-2'));assert.equal(s.held,null)}
 s.held='coffee';const before=JSON.stringify(s);useStation(s,target('counter-2'));assert.equal(JSON.stringify(s),before);s.held=null;
 tickAutoMatcha(s,4);for(const expected of ['coffee+matcha','dirty-matcha-latte','dirty-iced-matcha-latte']){useStation(s,target('counter-2'));assert.equal(s.held,expected);s.held=null}
});
test('steamed milk cannot be poured into an iced drink',()=>{
 const s=fresh(1),v=machineView(s,'coffee');v.brew={remaining:0,manual:false,prep:5,drink:'coffee+matcha+ice'};v.milk={...freshMilk(),amount:1,steamed:true};
 for(let i=0;i<30;i++)prepareMilk(v,.1,{pouring:true});assert.equal(v.brew.drink,'coffee+matcha+ice');assert.equal(v.milk.poured,0);
});
test('no equipment generates no unmakeable opening ticket or phantom serving',()=>{
 const s=fresh();for(const m of s.stations)m.counter=null;const c=initialCustomers(s);assert.equal(c.people[0].order,null);assert.equal(c.people[0].phase,'queued');tickCustomers(c,s,5);assert.equal(c.served,0);assert.equal(c.money,0);
});
