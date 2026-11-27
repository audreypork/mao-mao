import test from 'node:test';
import assert from 'node:assert/strict';
import {initialStations,interactCup,cupAction} from '../dist/stations.js';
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
 s.stations.push({id:'matcha',counter:target.id,rotation:0});s.fridgePlaced=true;s.iceDispenserPlaced=true;return s;
}
test('automatic upgrade requires a matcha station and charges once',()=>{
 const u=initialUpgrades(),w={money:200};
 assert.equal(purchaseUpgrade(u,w,'matcha-auto',true,true,80).ok,false);assert.equal(w.money,200);
 assert.equal(purchaseUpgrade(u,w,'matcha',true,true,60).ok,true);
 assert.equal(purchaseUpgrade(u,w,'matcha-auto',true,true,80).ok,true);assert.equal(w.money,130);
 assert.equal(purchaseUpgrade(u,w,'matcha-auto',true,true,80).ok,false);assert.equal(w.money,130);
});
test('automatic matcha accepts milk once and produces a milk matcha',()=>{
 const s=kitchen(true);s.held='clean';useStation(s,target);
 takeFridgeMilk(s);useStation(s,target);assert.equal(s.held,null);assert.equal(s.matcha.drink,'matcha-latte');
 s.held='milk';useStation(s,target);assert.equal(s.held,'milk');s.held=null;
 tickAutoMatcha(s,4);useStation(s,target);assert.equal(s.held,'matcha-latte');assert.equal(s.matcha,null);
});
test('manual matcha rejects milk without consuming it and still makes plain matcha',()=>{
 const s=kitchen();s.held='clean';useStation(s,target);takeFridgeMilk(s);useStation(s,target);
 assert.equal(s.held,'milk');assert.equal(s.matcha.drink,'matcha');assert.match(cupAction(s,target.id),/cold milk/);
 s.held=null;prepareMatcha(s,'scoop');prepareMatcha(s,'water');for(let i=0;i<13;i++)prepareMatcha(s,'whisk',.08);prepareMatcha(s,'pour');useStation(s,target);assert.equal(s.held,'matcha');
});
for(const drink of ['matcha','iced-matcha'])test('return '+drink+' to add milk without brewing again',()=>{
 const s=kitchen(true);s.held=drink;assert.equal(cupAction(s,target.id),'Put matcha back');useStation(s,target);
 assert.equal(s.held,null);assert.equal(s.matcha.poured,true);assert.equal(s.matcha.drink,drink);
 s.held='matcha';useStation(s,target);assert.equal(s.held,'matcha');assert.equal(s.matcha.drink,drink);s.held=null;
 takeFridgeMilk(s);useStation(s,target);useStation(s,target);assert.equal(s.held,drink+'-latte');assert.equal(s.matcha,null);
});
test('coffee station adds prepared milk to matcha without adding coffee',()=>{
 for(const drink of ['matcha']){const s=kitchen(true);s.held=drink;s.milk={steamed:true,amount:1};
 useStation(s,{id:'counter-1',kind:'counter'});assert.equal(s.held,drink+'-latte');assert.equal(s.milk,null);}
});
test('milk matcha can be served with manual equipment',()=>{
 const s=kitchen(),c=initialCustomers();c.people[0]={phase:'waiting',elapsed:0,order:'matcha-latte'};
 s.loose['order-counter']='matcha-latte';tickCustomers(c,s,.1);assert.equal(c.served,1);assert.equal(s.loose['order-counter'],undefined);
});
test('plain automatic matcha can be taken back while mixing',()=>{
 const s=kitchen(true);s.held='clean';useStation(s,target);
 useStation(s,target);assert.equal(s.held,'clean');assert.equal(s.matcha,null);useStation(s,target);tickAutoMatcha(s,4);useStation(s,target);assert.equal(s.held,'matcha');
});
test('ice dispenser chills coffee and cold-milk drinks',()=>{
 const s=kitchen(),w={money:100};
 assert.equal(purchaseUpgrade(s.upgrades,w,'freezer',true,true,4).ok,false);
 assert.equal(purchaseUpgrade(s.upgrades,w,'freezer',true,true,5).ok,false);assert.equal(w.money,100);
 for(const drink of ['coffee','cold:latte','matcha','cold:matcha-latte']){
  s.held=drink;useStation(s,{kind:'ice-dispenser'});assert.equal(s.held,'iced-'+drink.replace('cold:',''));assert.equal(iceDrink(s),false);
  assert.equal(interactCup(s,'bin'),true);assert.equal(s.held,'dirty');
 }
 for(const item of ['milk','dirty','clean',null]){s.held=item;assert.equal(iceDrink(s),false);assert.equal(s.held,item)}
});
test('fridge unlocks milk recipes independently of matcha automation',()=>{
 const s=kitchen();s.fridgePlaced=false;
 assert.equal(chooseMatchaOrder(s,null,()=>0),'matcha');
 s.fridgePlaced=true;s.iceDispenserPlaced=true;assert.equal(chooseMatchaOrder(s,null,()=>0),'matcha');
 s.upgrades.matchaAuto=true;assert.equal(chooseMatchaOrder(s,null,()=>0),'matcha');
 const c=initialCustomers();c.people[0]={phase:'waiting',elapsed:0,order:'iced-matcha-latte'};
 s.loose['order-counter']='matcha-latte';tickCustomers(c,s,.1);assert.equal(c.served,0);
 s.loose['order-counter']='iced-matcha-latte';tickCustomers(c,s,.1);assert.equal(c.served,1);assert.equal(c.money,12);
 assert.equal(drinkName('iced-matcha-latte'),'Iced matcha latte');
});
test('co-op patches preserve milk matcha and reject invalid recipes',()=>{
 const s=kitchen(true);s.held='clean';useStation(s,target);takeFridgeMilk(s);useStation(s,target);tickAutoMatcha(s,4);
 const guest=kitchen();assert.equal(applyStationPatch(guest,'matcha',stationPatch(s,'matcha')),true);
 assert.equal(guest.matcha.drink,'matcha-latte');
 assert.equal(applyStationPatch(guest,'matcha',{matcha:{...s.matcha,drink:'invalid'}}),false);
 const before=cupVisualKey(guest);guest.matcha.drink='matcha';assert.notEqual(cupVisualKey(guest),before);
 resetRoundCups(guest);assert.equal(guest.matcha,null);
});

// Cold milk must work with the base station, without visiting the steam wand.
test('manual iced matcha uses fridge milk without steaming',()=>{
 const s=kitchen();s.held='clean';useStation(s,target);
 prepareMatcha(s,'scoop');prepareMatcha(s,'water');
 for(let i=0;i<13;i++)prepareMatcha(s,'whisk',.08);
 prepareMatcha(s,'pour');useStation(s,target);
 useStation(s,{kind:'ice-dispenser'});assert.equal(s.held,'iced-matcha');
 useStation(s,target);assert.equal(s.matcha.poured,true);
 assert.equal(takeFridgeMilk(s),true);
 assert.equal(cupAction(s,target.id),'Add cold milk to iced matcha');
 useStation(s,target);assert.equal(s.held,null);
 useStation(s,target);assert.equal(s.held,'iced-matcha-latte');
 assert.equal(s.milk,null);assert.equal(s.brew,null);
});

test('manual matcha needs half as much whisk movement while automatic timing is unchanged',()=>{
 const manual=kitchen();manual.held='clean';useStation(manual,target);prepareMatcha(manual,'scoop');prepareMatcha(manual,'water');
 for(let i=0;i<12;i++)prepareMatcha(manual,'whisk',.04);
 assert.equal(manual.matcha.ready,false);prepareMatcha(manual,'whisk',.02);assert.equal(manual.matcha.ready,true);
 const automatic=kitchen(true);automatic.held='clean';useStation(automatic,target);tickAutoMatcha(automatic,1);
 assert.equal(automatic.matcha.progress,.25);assert.ok(!automatic.matcha.poured);
 tickAutoMatcha(automatic,1);assert.ok(!automatic.matcha.poured);tickAutoMatcha(automatic,2);assert.equal(automatic.matcha.poured,true);
});
