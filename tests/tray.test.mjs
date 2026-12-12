import test from 'node:test';
import assert from 'node:assert/strict';
import {initialStations} from '../dist/stations.js';
import {migrateMachines,createMachine} from '../dist/machines.js';
import {initialUpgrades,purchaseUpgrade,UPGRADES,upgradeStatus,catalogueItems} from '../dist/upgrades.js';
import {useStation} from '../dist/station-actions.js';
import {swapTrayDrinks} from '../dist/tray.js';
import {resetRoundCups} from '../dist/rounds.js';
import {recoverHeldItem} from '../dist/multiplayer-state.js';
import {initialCustomers,tickCustomers} from '../dist/customers.js';
import {cupVisualKey} from '../dist/network-performance.js';
const target=id=>({id,kind:id==='order-counter'?'order-counter':'counter'});
function kitchen(tray=true){const k=initialStations();k.upgrades={...initialUpgrades(),tray};migrateMachines(k);return k}
test('tray costs $200 once and appears as a purchasable serving upgrade',()=>{
 const u=initialUpgrades(),wallet={money:199},item=UPGRADES.find(p=>p.id==='tray');assert.ok(catalogueItems(u,'Stations').includes(item));
 assert.equal(purchaseUpgrade(u,wallet,'tray').ok,false);assert.equal(wallet.money,199);assert.equal(u.tray,false);
 wallet.money=250;assert.equal(purchaseUpgrade(u,wallet,'tray').ok,true);assert.equal(wallet.money,50);assert.equal(upgradeStatus(u,item),'owned');
 assert.equal(purchaseUpgrade(u,wallet,'tray').ok,false);assert.equal(wallet.money,50);
 assert.equal(JSON.parse(JSON.stringify(u)).tray,true);
});
test('tray picks up two drinks, refuses a third, swaps and serves both without losing cups',()=>{
 const k=kitchen();k.loose={a:'coffee',b:'latte',c:'matcha'};
 useStation(k,target('a'));swapTrayDrinks(k);useStation(k,target('b'));assert.equal(k.held,'latte');assert.equal(k.trayDrink,'coffee');
 useStation(k,target('c'));assert.equal(k.loose.c,'matcha');assert.equal(k.held,'latte');
 const key=cupVisualKey(k);assert.equal(swapTrayDrinks(k),true);assert.notEqual(cupVisualKey(k),key);
 const customers=initialCustomers();customers.people=[{phase:'waiting',elapsed:0,order:'coffee',items:['coffee','latte'],delivered:0,patience:45}];customers.active=0;
 useStation(k,target('order-counter'));assert.equal(k.loose['order-counter'],'coffee');assert.equal(k.held,'latte');assert.equal(k.trayDrink,null);
 tickCustomers(customers,k,0);useStation(k,target('order-counter'));tickCustomers(customers,k,0);
 assert.equal(customers.served,1);assert.equal(customers.money,13);assert.equal(k.held,null);assert.equal(k.trayDrink,null);
});
test('tray collects finished coffee and matcha from separate machines',()=>{
 const k=kitchen();k.held='latte';k.stations[0].slots[0].production={manual:false,remaining:0,drink:'coffee'};
 swapTrayDrinks(k);useStation(k,target('counter-1'));assert.equal(k.held,'coffee');assert.equal(k.trayDrink,'latte');assert.equal(k.stations[0].slots[0].production,null);
 useStation(k,target('empty'));assert.equal(k.held,'latte');assert.equal(k.loose.empty,'coffee');
 const matcha=createMachine('matcha','matcha',{counter:'counter-2'});matcha.slots[0].production={poured:true,drink:'matcha'};k.stations.push(matcha);
 swapTrayDrinks(k);useStation(k,target('counter-2'));assert.equal(k.held,'matcha');assert.equal(k.trayDrink,'latte');assert.equal(matcha.slots[0].production,null);
});
test('without the upgrade hands stay single capacity; tray does not steal unfinished drinks',()=>{
 const k=kitchen(false);k.held='coffee';k.loose.a='latte';useStation(k,target('a'));assert.equal(k.trayDrink,undefined);assert.equal(k.loose.a,'latte');
 k.upgrades.tray=true;
 k.stations[0].slots[0].production={manual:false,remaining:2,drink:'coffee'};useStation(k,target('counter-1'));assert.equal(k.held,'coffee');assert.equal(k.trayDrink,undefined);assert.equal(k.stations[0].slots[0].production.remaining,2);
});
test('tray survives state serialization; shift reset and disconnect recover both slots',()=>{
 const k=kitchen();k.held='latte';k.trayDrink='matcha';const copy=JSON.parse(JSON.stringify(k));assert.equal(copy.trayDrink,'matcha');
 const guest={held:'coffee',trayDrink:'iced-latte'},queue=[];assert.equal(swapTrayDrinks(guest,k.upgrades),true);assert.equal(swapTrayDrinks(guest,k.upgrades),true);recoverHeldItem(k,guest,queue);assert.deepEqual(queue,['coffee','iced-latte']);assert.equal(guest.trayDrink,null);assert.equal(k.held,'latte');
 resetRoundCups(k);assert.equal(k.held,null);assert.equal(k.trayDrink,null);assert.equal(k.upgrades.tray,true);
});

test('tray collects two empty cups and loads them into separate machines',()=>{
 const k=kitchen();k.stations.push(createMachine('coffee','coffee-2',{counter:'counter-2'}));
 useStation(k,target('counter-3'));useStation(k,target('counter-3'));
 assert.equal(k.held,null,'F with a clean cup at the stack puts the left cup back');assert.equal(k.stations[1].cups,3);
 useStation(k,target('counter-3'));assert.equal(swapTrayDrinks(k),true);useStation(k,target('counter-3'));
 assert.equal(k.held,'clean');assert.equal(k.trayDrink,'clean');assert.equal(k.stations[1].cups,1);
 useStation(k,target('counter-1'));assert.equal(k.held,'clean');assert.equal(k.trayDrink,null);assert.ok(k.stations[0].slots[0].production);
 useStation(k,target('counter-2'));assert.equal(k.held,null);assert.ok(k.stations.at(-1).slots[0].production);
});
test('tray carries mixed empty/full cups and collects washed cups',()=>{
 const k=kitchen();k.held='latte';swapTrayDrinks(k);useStation(k,target('counter-3'));
 assert.equal(k.held,'clean');assert.equal(k.trayDrink,'latte');assert.equal(k.stations[1].cups,2);
 useStation(k,target('empty'));assert.equal(k.held,'latte');assert.equal(k.loose.empty,'clean');
 const sink=k.stations.find(s=>s.type==='sink');sink.slots[0].production='clean';
 swapTrayDrinks(k);useStation(k,target('counter-6'));assert.equal(k.held,'clean');assert.equal(k.trayDrink,'latte');assert.equal(sink.slots[0].production,null);
});
test('tray collects two dirty cups from returns and washes them without losing either',()=>{
 const k=kitchen();k.returns=['dirty','dirty'];useStation(k,target('return-counter'));swapTrayDrinks(k);useStation(k,target('return-counter'));
 assert.equal(k.held,'dirty');assert.equal(k.trayDrink,'dirty');assert.equal(k.returns.length,0);
 useStation(k,target('counter-6'));assert.equal(k.held,'dirty');assert.equal(k.trayDrink,null);assert.equal(k.stations.find(s=>s.type==='sink').slots[0].production,'dirty');
 useStation(k,target('spare-counter'));assert.equal(k.held,null);assert.equal(k.loose['spare-counter'],'dirty');
});
test('swap with one cup sets it aside so a second thing can be picked up, and swaps back',async()=>{
 const {settleTray}=await import('../dist/tray.js');
 const k=kitchen();k.held='latte';k.loose={a:'coffee'};
 assert.equal(swapTrayDrinks(k),true);assert.equal(k.held,null);assert.equal(k.trayDrink,'latte');assert.equal(k.trayParked,true);
 settleTray(k);assert.equal(k.held,null,'stays set aside until swapped back');
 useStation(k,target('b'));assert.equal(k.held,null);assert.equal(k.trayDrink,'latte');
 useStation(k,target('a'));assert.equal(k.held,'coffee');assert.equal(k.trayDrink,'latte');assert.equal(k.trayParked,false);
 const k2=kitchen();k2.held='latte';swapTrayDrinks(k2);assert.equal(swapTrayDrinks(k2),true);assert.equal(k2.held,'latte');assert.equal(k2.trayDrink,null);assert.equal(k2.trayParked,false);
 const k3=kitchen(false);k3.held='latte';assert.equal(swapTrayDrinks(k3),false);assert.equal(k3.held,'latte');
 const k4=kitchen();k4.held='latte';swapTrayDrinks(k4);resetRoundCups(k4);assert.equal(k4.trayParked,false);assert.equal(k4.trayDrink,null);
});

test('F uses the left cup first: a clean cup goes into a free machine slot even when a ready drink could be picked up',()=>{
 const k=kitchen();k.stations[0]=createMachine('coffee','coffee',{counter:'counter-1',level:4});k.stations[0].slots[0].production={manual:false,remaining:0,drink:'coffee'};
 assert.equal(k.stations[0].slots.length,2);
 k.held='clean';useStation(k,target('counter-1'));
 assert.equal(k.held,null,'left cup went into the machine');assert.equal(k.trayDrink??null,null);
 assert.equal(k.stations[0].slots[0].production.drink,'coffee','ready drink stays');assert.ok(k.stations[0].slots[1].production);
});
test('F never grabs onto the right side by itself: with a cup on the left it only uses that cup',()=>{
 const k=kitchen();k.stations[0].slots[0].production={manual:false,remaining:0,drink:'coffee'};
 k.held='clean';useStation(k,target('counter-1'));
 assert.equal(k.held,'clean');assert.equal(k.trayDrink??null,null);assert.equal(k.stations[0].slots[0].production.drink,'coffee');
 const k2=kitchen();k2.loose={a:'coffee',b:'latte'};useStation(k2,target('a'));useStation(k2,target('a'));
 assert.equal(k2.held,null,'second F at the now-empty counter puts the cup back');assert.equal(k2.loose.a,'coffee');
});
