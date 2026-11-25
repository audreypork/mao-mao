import {chooseMilkPreparation} from '../dist/milk.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {initialStations,tickCoffee,tickAutoSink} from '../dist/stations.js';
import {useStation} from '../dist/station-actions.js';
import {startAutoMilk,tickAutoMilk} from '../dist/milk.js';
import {resetRoundCups} from '../dist/rounds.js';
import {initialUpgrades,purchaseUpgrade,UPGRADES,upgradeStatus} from '../dist/upgrades.js';
import {stationPatch,applyStationPatch} from '../dist/multiplayer-state.js';
import {cupVisualKey} from '../dist/network-performance.js';
const fresh=(level=2)=>({...initialStations(),upgrades:{coffee:level,sink:level,cups:3}});
const coffee={id:'counter-1',kind:'counter'},sink={id:'counter-6',kind:'counter'};
function put(s,target,item){s.held=item;useStation(s,target)}
test('double espresso brews independently, refuses a third cup, and can refill an empty slot',()=>{
 const s=fresh();put(s,coffee,'clean');tickCoffee(s,1);put(s,coffee,'clean');
 assert.equal(s.brew.remaining,1.5);assert.equal(s.brew2.remaining,2.5);
 put(s,coffee,'clean');assert.equal(s.held,'clean');s.held=null;
 tickCoffee(s,1.5);useStation(s,coffee);assert.equal(s.held,'coffee');assert.equal(s.brew,null);assert.equal(s.brew2.remaining,1);
 put(s,coffee,'clean');tickCoffee(s,1);assert.equal(s.brew.remaining,1.5);assert.equal(s.brew2.remaining,0);
 useStation(s,coffee);assert.equal(s.held,'coffee');assert.equal(s.brew2,null);assert.equal(s.brew.remaining,1.5);
});
test('single automatic tiers still refuse a second cup',()=>{
 const s=fresh(1);put(s,coffee,'clean');put(s,coffee,'clean');assert.equal(s.held,'clean');assert.equal(s.brew2,null);
 put(s,sink,'dirty');put(s,sink,'dirty');assert.equal(s.held,'dirty');assert.equal(s.sinkCup2,null);
});
test('two washes finish independently, allow collection while washing, and retain occupied clean slots',()=>{
 const s=fresh();put(s,sink,'dirty');tickAutoSink(s,1);put(s,sink,'dirty');put(s,sink,'dirty');assert.equal(s.held,'dirty');s.held=null;
 tickAutoSink(s,1);assert.equal(s.sinkCup,'clean');assert.equal(s.sinkCup2,'dirty');assert.equal(s.washRemaining2,1);
 useStation(s,sink);assert.equal(s.held,'clean');put(s,sink,'dirty');tickAutoSink(s,1);
 assert.equal(s.sinkCup,'dirty');assert.equal(s.sinkCup2,'clean');useStation(s,sink);assert.equal(s.held,'clean');assert.equal(s.sinkCup2,null);
 tickAutoSink(s,1);put(s,sink,'dirty');tickAutoSink(s,2);put(s,sink,'dirty');assert.equal(s.held,'dirty');assert.equal(s.sinkCup,'clean');assert.equal(s.sinkCup2,'clean');
});
test('double espresso still uses one jug and one serving for one latte',()=>{
 const s=fresh();put(s,coffee,'clean');put(s,coffee,'clean');put(s,coffee,'milk');assert.equal(s.held,null);
 put(s,coffee,'milk');assert.equal(s.held,'milk');s.held=null;tickCoffee(s,2.5);tickAutoMilk(s,3);
 assert.equal(s.brew.drink,'latte');assert.notEqual(s.brew2.drink,'latte');assert.equal(s.milk,null);
 s.held='milk';assert.equal(startAutoMilk(s),true);tickAutoMilk(s,3);assert.equal(s.brew2.drink,'latte');assert.equal(s.milk,null);
});
test('ready second coffee combines with milk while the first still brews',()=>{
 const s=fresh();put(s,coffee,'clean');put(s,coffee,'clean');s.brew2.remaining=0;
 put(s,coffee,'milk');chooseMilkPreparation(s,'steam');tickAutoMilk(s,3);assert.equal(s.brew2.drink,'latte');assert.equal(s.brew.remaining,2.5);
 useStation(s,coffee);assert.equal(s.held,'latte');assert.equal(s.brew2,null);
});
test('new capacity tiers require the automatic upgrade and cannot charge twice',()=>{
 for(const key of ['coffee','sink']){const u=initialUpgrades(),wallet={money:100},item=UPGRADES.find(x=>x.id===key+'2');
 assert.equal(upgradeStatus(u,item),'locked');assert.equal(purchaseUpgrade(u,wallet,item.id).ok,false);assert.equal(wallet.money,100);
 assert.equal(purchaseUpgrade(u,wallet,key+'1').ok,true);assert.equal(upgradeStatus(u,item),'buy');assert.equal(purchaseUpgrade(u,wallet,item.id).ok,true);assert.equal(u[key],2);assert.equal(wallet.money,0);
 assert.equal(purchaseUpgrade(u,wallet,item.id).ok,false);assert.equal(wallet.money,0);
 }
});
test('both slots survive network serialization and reset between rounds',()=>{
 const s=fresh();put(s,coffee,'clean');put(s,coffee,'clean');put(s,sink,'dirty');put(s,sink,'dirty');tickCoffee(s,.5);tickAutoSink(s,.5);
 const guest=JSON.parse(JSON.stringify(s));assert.equal(applyStationPatch(guest,'coffee',stationPatch(s,'coffee')),true);assert.equal(applyStationPatch(guest,'sink',stationPatch(s,'sink')),true);
 assert.equal(guest.brew2.remaining,2);assert.equal(guest.washRemaining2,1.5);const key=cupVisualKey(guest);guest.brew2.remaining=0;assert.notEqual(cupVisualKey(guest),key);
 assert.equal(applyStationPatch(guest,'coffee',{brew2:{remaining:Infinity}}),false);
 resetRoundCups(guest);assert.equal(guest.brew2,null);assert.equal(guest.sinkCup2,null);assert.equal(guest.washRemaining2,2);assert.equal(guest.upgrades.coffee,2);
});
