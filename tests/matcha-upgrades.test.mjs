import test from 'node:test';
import assert from 'node:assert/strict';
import {initialStations,interactCup} from '../dist/stations.js';
import {initialUpgrades,purchaseUpgrade} from '../dist/upgrades.js';
import {tickAutoMatcha,prepareMatcha} from '../dist/matcha.js';
import {useStation} from '../dist/station-actions.js';
import {takeFridgeMilk} from '../dist/milk.js';
import {chooseMatchaOrder,initialCustomers,tickCustomers} from '../dist/customers.js';
import {iceDrink,drinkName} from '../dist/drinks.js';
import {applyStationPatch,stationPatch} from '../dist/multiplayer-state.js';
import {cupVisualKey} from '../dist/network-performance.js';
import {resetRoundCups} from '../dist/rounds.js';
const target={id:'counter-2',kind:'counter'};
function kitchen(auto=false){
 const s=initialStations();s.upgrades={...initialUpgrades(),matcha:true,matchaAuto:auto};
 s.stations.push({id:'matcha',counter:target.id,rotation:0});s.groceryMilk=1;return s;
}
test('automatic upgrade requires a matcha station and charges once',()=>{
 const u=initialUpgrades(),w={money:200};
 assert.equal(purchaseUpgrade(u,w,'matcha-auto').ok,false);assert.equal(w.money,200);
 assert.equal(purchaseUpgrade(u,w,'matcha',true,true,4).ok,true);
 assert.equal(purchaseUpgrade(u,w,'matcha-auto').ok,true);assert.equal(w.money,120);
 assert.equal(purchaseUpgrade(u,w,'matcha-auto').ok,false);assert.equal(w.money,120);
});
for(const auto of [false,true])test((auto?'automatic':'manual')+' matcha supports milk and a single pickup',()=>{
 const s=kitchen(auto);s.held='clean';assert.equal(useStation(s,target),null);
 assert.equal(useStation(s,target),auto?null:'matcha');
 assert.equal(takeFridgeMilk(s),true);assert.equal(s.groceryMilk,0);
 assert.equal(useStation(s,target),null);assert.equal(s.held,null);assert.equal(s.matcha.drink,'matcha-latte');
 if(auto){assert.equal(tickAutoMatcha(s,3.9),false);assert.equal(s.matcha.poured,undefined);assert.equal(tickAutoMatcha(s,.1),true)}
 else{prepareMatcha(s,'scoop');prepareMatcha(s,'water');for(let i=0;i<13;i++)prepareMatcha(s,'whisk',.08);prepareMatcha(s,'pour')}
 useStation(s,target);assert.equal(s.held,'matcha-latte');assert.equal(s.matcha,null);
 useStation(s,target);assert.equal(s.held,'matcha-latte');assert.equal(s.matcha,null);
});
test('plain automatic matcha works and preserves empty hands while mixing',()=>{
 const s=kitchen(true);s.held='clean';useStation(s,target);
 useStation(s,target);assert.equal(s.held,null);tickAutoMatcha(s,4);useStation(s,target);assert.equal(s.held,'matcha');
});
test('freezer unlocks in round five and chills only prepared drinks',()=>{
 const s=kitchen(),w={money:100};
 assert.equal(purchaseUpgrade(s.upgrades,w,'freezer',true,true,4).ok,false);
 assert.equal(purchaseUpgrade(s.upgrades,w,'freezer',true,true,5).ok,true);assert.equal(w.money,40);
 for(const drink of ['coffee','latte','matcha','matcha-latte']){
  s.held=drink;useStation(s,{kind:'fridge'});assert.equal(s.held,'iced-'+drink);assert.equal(iceDrink(s),false);
  assert.equal(interactCup(s,'bin'),true);assert.equal(s.held,'dirty');
 }
 for(const item of ['milk','dirty','clean',null]){s.held=item;assert.equal(iceDrink(s),false);assert.equal(s.held,item)}
});
test('orders require milk and freezer availability; milk and ice affect correct drink matching',()=>{
 const s=kitchen();s.groceryMilk=0;
 assert.equal(chooseMatchaOrder(s,null,()=>0),'matcha');
 s.groceryMilk=1;assert.equal(chooseMatchaOrder(s,null,()=>0),'matcha-latte');
 s.upgrades.freezer=true;assert.equal(chooseMatchaOrder(s,null,()=>0),'iced-matcha-latte');
 const c=initialCustomers();c.people[0]={phase:'waiting',elapsed:0,order:'iced-matcha-latte'};
 s.loose['order-counter']='matcha-latte';tickCustomers(c,s,.1);assert.equal(c.served,0);
 s.loose['order-counter']='iced-matcha-latte';tickCustomers(c,s,.1);assert.equal(c.served,1);assert.equal(c.money,11);
 assert.equal(drinkName('iced-matcha-latte'),'Iced Milk matcha');
});
test('co-op patches preserve milk matcha and reject invalid recipes',()=>{
 const s=kitchen(true);s.held='clean';useStation(s,target);takeFridgeMilk(s);useStation(s,target);tickAutoMatcha(s,4);
 const guest=kitchen();assert.equal(applyStationPatch(guest,'matcha',stationPatch(s,'matcha')),true);
 assert.equal(guest.matcha.drink,'matcha-latte');
 assert.equal(applyStationPatch(guest,'matcha',{matcha:{...s.matcha,drink:'invalid'}}),false);
 const before=cupVisualKey(guest);guest.matcha.drink='matcha';assert.notEqual(cupVisualKey(guest),before);
 resetRoundCups(guest);assert.equal(guest.matcha,null);
});
