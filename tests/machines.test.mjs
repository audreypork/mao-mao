import test from 'node:test';
import assert from 'node:assert/strict';
import {initialStations,moveStation,tickCoffee,tickAutoSink} from '../dist/stations.js';
import {migrateMachines,bindMachineAliases,createMachine,machineView,forMachines} from '../dist/machines.js';
import {purchaseMachine} from '../dist/machine-shop.js';
import {useStation} from '../dist/station-actions.js';
import {tickAutoMatcha,prepareMatcha} from '../dist/matcha.js';
import {stationPatch,applyStationPatch,makeLease} from '../dist/multiplayer-state.js';
import {initialUpgrades} from '../dist/upgrades.js';
import {initialLayout} from '../dist/layout.js';
import {resetRoundCups,initialRound} from '../dist/rounds.js';
import {initialCustomers} from '../dist/customers.js';
import {createSaveStore} from '../dist/save-games.js';
import {cupVisualKey} from '../dist/network-performance.js';
const fresh=()=>{const s=initialStations();s.upgrades=initialUpgrades();return bindMachineAliases(migrateMachines(s))};
function put(s,id,item){const m=s.stations.find(m=>m.id===id);s.held=item;return useStation(s,{id:m.counter,kind:'counter'})}
const add=(s,type,id,level,counter)=>{s.stations.push(createMachine(type,id,{level,counter}));return machineView(s,id)};
test('two placed coffee machines have independent levels and can work during manual use',()=>{
 const s=fresh(),layout=initialLayout(),other=add(s,'coffee','coffee-2',2,null);
 assert.equal(moveStation(s,layout,'coffee-2','counter-2'),true);
 assert.equal(put(s,'coffee','clean'),null);assert.equal(put(s,'coffee',null),'coffee');
 put(s,'coffee-2','clean');tickCoffee(s,1);
 assert.equal(s.brew.manual,true);assert.equal(s.brew.remaining,2.5);assert.equal(other.brew.remaining,1.5);
 tickCoffee(s,1.5);put(s,'coffee-2',null);assert.equal(s.held,'coffee');assert.ok(s.brew);
});
test('level five coffee, matcha and sinks each run three independent cups',()=>{
 for(const [type,input,output,tick] of [['coffee','clean','coffee',tickCoffee],['matcha','clean','matcha',tickAutoMatcha],['sink','dirty','clean',tickAutoSink]]){
  const s=fresh();add(s,type,type+'-2',5,'counter-2');
  put(s,type+'-2',input);tick(s,1);put(s,type+'-2',input);tick(s,.5);put(s,type+'-2',input);
  const m=s.stations.at(-1);assert.equal(m.slots.filter(slot=>slot.production).length,3);
  put(s,type+'-2',input);assert.equal(s.held,input);
  tick(s,10);for(let i=0;i<3;i++){put(s,type+'-2',null);assert.equal(s.held,output)}
  assert.ok(m.slots.every(slot=>slot.production===null));
 }
});
test('manual matcha and sink target the selected machine',()=>{
 const s=fresh(),matcha=add(s,'matcha','matcha-2',1,'counter-2'),sink=add(s,'sink','sink-2',1,'counter-4');
 put(s,'matcha-2','clean');assert.equal(put(s,'matcha-2',null),'matcha');
 prepareMatcha(matcha,'scoop');prepareMatcha(matcha,'water');for(let i=0;i<14;i++)prepareMatcha(matcha,'whisk',.08);prepareMatcha(matcha,'pour');put(s,'matcha-2',null);assert.equal(s.held,'matcha');
 put(s,'sink-2','dirty');assert.equal(put(s,'sink-2',null),'sink');assert.equal(sink.sinkCup,'dirty');assert.equal(s.sinkCup,null);
});
test('machine purchases and upgrades charge once per level and preserve other machines',()=>{
 const s=fresh(),wallet={money:1000};const result=purchaseMachine(s,wallet,'machine:new:coffee');assert.equal(result.machineId,'coffee-2');
 for(let i=0;i<3;i++)assert.equal(purchaseMachine(s,wallet,'machine:upgrade:coffee-2').ok,true);
 assert.equal(s.stations.at(-1).level,4);assert.equal(s.stations[0].level,1);assert.equal(wallet.money,770);
 assert.equal(purchaseMachine(s,wallet,'machine:upgrade:coffee-2').ok,true);assert.equal(wallet.money,620);
 assert.equal(s.stations.at(-1).level,5);assert.equal(s.stations.at(-1).slots.length,3);
 assert.equal(purchaseMachine(s,wallet,'machine:upgrade:coffee-2').ok,false);assert.equal(wallet.money,620);
});
test('migration preserves placement, production, money, upgrades and legacy speed; is idempotent',()=>{
 const s=initialStations();s.upgrades={...initialUpgrades(),coffee:3,sink:2,matcha:true,matchaAuto:true,matchaSpeed:true};s.stations.push({id:'matcha',counter:'counter-2',rotation:2});
 s.brew={remaining:1,manual:false,prep:4};s.brew2={remaining:0,manual:false,prep:4,drink:'latte'};s.sinkCup='dirty';s.washRemaining=.7;s.matcha={automatic:true,remaining:2,progress:.5,ready:false,step:0};
 migrateMachines(s);const copy=JSON.stringify(s);migrateMachines(s);assert.equal(JSON.stringify(s),copy);bindMachineAliases(s);
 assert.equal(s.stations[0].level,5);assert.equal(s.stations[0].slots.length,3);assert.equal(s.stations.at(-1).rotation,2);assert.equal(s.washRemaining,.7);
 tickCoffee(s,.5);assert.equal(s.brew.remaining,0);assert.equal(s.brew2.drink,'latte');
});
test('save round-trip preserves machine identities, levels and every production slot',()=>{
 const s=fresh();add(s,'coffee','coffee-2',5,'counter-2');put(s,'coffee-2','clean');tickCoffee(s,.7);put(s,'coffee-2','clean');
 const data=new Map(),store=createSaveStore({getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)});
 const game={round:initialRound(),customers:initialCustomers(),layout:initialLayout(),kitchen:s,upgrades:s.upgrades,player:{x:0,z:0,angle:0},look:{fur:'black'}};
 store.save(0,game);const loaded=store.load(0);assert.deepEqual(loaded.kitchen.stations,s.stations);bindMachineAliases(loaded.kitchen);
 assert.equal(machineView(loaded.kitchen,'coffee-2').brew.remaining,1.4500000000000002);resetRoundCups(loaded.kitchen);assert.equal(loaded.kitchen.stations.at(-1).level,5);assert.ok(loaded.kitchen.stations.at(-1).slots.every(slot=>!slot.production));
});
test('remote lease patches and retained progress cannot overwrite another machine',()=>{
 const host=fresh();add(host,'coffee','coffee-2',1,'counter-2');put(host,'coffee','clean');put(host,'coffee-2','clean');
 const guest=JSON.parse(JSON.stringify(host)),view=machineView(guest,'coffee-2');view.brew.prep=3;
 const lease=makeLease('coffee',2,'coffee-2');assert.equal(lease.key,'coffee-2');
 assert.equal(applyStationPatch(host,'coffee',stationPatch(guest,'coffee','coffee-2'),lease.key),true);
 assert.equal(machineView(host,'coffee-2').brew.prep,3);assert.equal(host.brew.prep,0);
 assert.equal(applyStationPatch(host,'sink',{sinkCup:'clean'},'coffee-2'),false);
 assert.equal(applyStationPatch(host,'coffee',{brew:{remaining:Infinity}},'coffee-2'),false);
});
test('leasing one machine does not stop another automatic machine',()=>{
 const s=fresh();add(s,'coffee','coffee-2',2,'counter-2');add(s,'coffee','coffee-3',2,'counter-4');put(s,'coffee-2','clean');put(s,'coffee-3','clean');
 forMachines(s,'coffee',view=>tickCoffee(view,1),'coffee-2');assert.equal(machineView(s,'coffee-2').brew.remaining,2.5);assert.equal(machineView(s,'coffee-3').brew.remaining,1.5);
});
test('visual keys ignore timer changes on additional machines but include completion',()=>{
 const s=fresh();add(s,'coffee','coffee-2',4,'counter-2');put(s,'coffee-2','clean');const key=cupVisualKey(s);tickCoffee(s,.5);assert.equal(cupVisualKey(s),key);tickCoffee(s,2);assert.notEqual(cupVisualKey(s),key);
 machineView(s,'coffee-2').brew.drink='latte';assert.equal(machineView(s,'coffee-2').brew.drink,'latte');
});
test('all four levels have exact slot counts after migration and round reset',()=>{
 for(let level=1;level<=4;level++){
  const s=initialStations();s.upgrades={coffee:level-1,sink:level-1};bindMachineAliases(migrateMachines(s));resetRoundCups(s);
  for(const m of s.stations.filter(m=>m.slots))assert.equal(m.slots.length,Math.min(3,Math.max(1,level-1)));
 }
});
test('duplicate IDs and invalid slot capacities cannot overwrite a saved game',()=>{
 const s=fresh(),data=new Map(),store=createSaveStore({getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)});
 const game={round:initialRound(),customers:initialCustomers(),layout:initialLayout(),kitchen:s,upgrades:s.upgrades,player:{x:0,z:0,angle:0},look:{}};
 store.save(0,game);const before=data.get('purr-game-v1-0');s.stations.push(createMachine('coffee','coffee'));
 assert.throws(()=>store.save(0,game,{overwrite:true}));assert.equal(data.get('purr-game-v1-0'),before);
 s.stations.pop();s.stations[0].slots.push({production:null,remaining:2});assert.throws(()=>store.save(0,game,{overwrite:true}));
});
test('additional machines can be bought into inventory when counters are full',()=>{
 const s=fresh(),layout=[{id:'counter-2',kind:'counter'}],wallet={money:100};
 assert.equal(purchaseMachine(s,wallet,'machine:new:coffee',layout).ok,true);
 assert.equal(purchaseMachine(s,wallet,'machine:new:sink',layout).ok,true);assert.equal(wallet.money,40);assert.equal(s.stations.at(-1).counter,null);
 wallet.money=0;assert.equal(purchaseMachine(s,wallet,'machine:new:sink',layout).ok,false);assert.equal(wallet.money,0);
});

test('steamed milk targets only the selected manual matcha machine and survives a co-op patch',()=>{
 const s=fresh(),a=add(s,'matcha','matcha-a',1,'counter-2'),b=add(s,'matcha','matcha-b',1,'counter-4');
 put(s,'matcha-a','matcha');put(s,'matcha-b','matcha');
 put(s,'matcha-a','milk');assert.equal(a.matcha.drink,'matcha');assert.equal(a.matcha.milkRemaining,3);tickAutoMatcha(s,3);assert.equal(a.matcha.drink,'matcha-latte');
 assert.equal(b.matcha.drink,'matcha');assert.equal(s.milk,null);
 const guest=fresh();add(guest,'matcha','matcha-a',1,'counter-2');
 assert.equal(applyStationPatch(guest,'matcha',stationPatch(s,'matcha','matcha-a'),'matcha-a'),true);
 assert.equal(machineView(guest,'matcha-a').matcha.drink,'matcha-latte');
});

test('level five runs every slot 50% faster without speeding up other machines',()=>{
 for(const [type,input,tick,duration] of [['coffee','clean',tickCoffee,2.5],['matcha','clean',tickAutoMatcha,4],['sink','dirty',tickAutoSink,2]]){
  const s=fresh();add(s,type,type+'-fast',5,'counter-2');add(s,type,type+'-normal',2,'counter-4');
  for(let i=0;i<3;i++){put(s,type+'-fast',input);if(i===0)put(s,type+'-normal',input)}
  tick(s,duration/1.5);
  const fast=s.stations.at(-2),normal=s.stations.at(-1);
  for(let i=0;i<3;i++){
   if(type==='sink'){assert.equal(fast.slots[i].production,'clean');assert.equal(normal.slots[0].production,'dirty')}
   else{assert.equal(fast.slots[i].production.remaining,0);assert.ok(normal.slots[0].production.remaining>0)}
  }
 }
});

test('owned machines appear first with current levels and only the next benefit',async()=>{
 const {machineCatalogue}=await import('../dist/machine-shop.js');const s=fresh();
 s.upgrades.matcha=true;add(s,'matcha','matcha',5,'counter-2');
 for(let level=1;level<=5;level++){
  s.stations[0].level=level;const items=machineCatalogue(s),coffee=items.find(i=>i.id==='machine:upgrade:coffee');
  assert.equal(items[0].ownedMachine,true);assert.equal(coffee.currentLevel,level);assert.equal(coffee.title,'Coffee machine');
  assert.equal(coffee.description,['Makes coffee','Makes coffee automatically','Works 50% faster','Brew 2 coffees at once','Brew 3 coffees at once'][level-1]);
  assert.equal(items.filter(i=>i.id.includes('speed')).length,0);
  assert.equal(items.find(i=>i.id==='machine:upgrade:matcha').maxed,true);
 }
 const wallet={money:1000};assert.equal(purchaseMachine(s,wallet,'machine:upgrade:matcha').ok,false);assert.equal(wallet.money,1000);
});

test('milk steaming shares the whole machine speed at every level',async()=>{
 const {startAutoMilk,tickAutoMilk}=await import('../dist/milk.js');
 for(const level of [1,2,3,4,5]){
  const s=fresh(),upgraded=add(s,'coffee','coffee-fast',level,'counter-2');
  s.held='milk';startAutoMilk(machineView(s,'coffee'));s.held='milk';startAutoMilk(upgraded);
  tickAutoMilk(s,1);assert.equal(upgraded.milk.remaining,level>=3?1.5:2);assert.equal(s.milk.remaining,2);
  tickAutoMilk(s,1);assert.equal(upgraded.milk.steamed,level>=3);assert.equal(s.milk.steamed,false);assert.equal(s.milk.remaining,1);
 }
});

test('reordered tiers have one, one, one, two and three slots with speed from level three',async()=>{
 const {slotCount,machineSpeed}=await import('../dist/machines.js');
 for(let level=1;level<=5;level++){
  assert.equal(slotCount(level),[1,1,1,2,3][level-1]);assert.equal(machineSpeed(createMachine('coffee','test',{level})),level>=3?1.5:1);
 }
});
test('previous machine saves retain capacity and cup progress after tier migration',()=>{
 const s=fresh();s.machineVersion=1;
 for(const [id,level,count] of [['old-double',3,2],['old-triple',4,3]]){
  const m=createMachine('coffee',id,{level:5,counter:null});m.level=level;m.slots=m.slots.slice(0,count);m.slots[0].production={remaining:1.2,manual:false,prep:4};s.stations.push(m);
 }
 const data=new Map(),store=createSaveStore({getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)});
 store.save(0,{round:initialRound(),customers:initialCustomers(),layout:initialLayout(),kitchen:s,upgrades:s.upgrades,player:{x:0,z:0,angle:0},look:{}});
 const loaded=store.load(0);assert.equal(loaded.kitchen.machineVersion,2);
 for(const [id,level,count] of [['old-double',4,2],['old-triple',5,3]]){
  const m=loaded.kitchen.stations.find(m=>m.id===id);assert.equal(m.level,level);assert.equal(m.slots.length,count);assert.equal(m.slots[0].production.remaining,1.2);
 }
 const before=JSON.stringify(loaded.kitchen);migrateMachines(loaded.kitchen);assert.equal(JSON.stringify(loaded.kitchen),before);
});

test('owned matcha stations can buy $60 automation without an $80 profit record',async()=>{
 const {machineCatalogue}=await import('../dist/machine-shop.js');
 const s=fresh();s.upgrades.matcha=true;add(s,'matcha','matcha',1,'counter-2');s.matchaSold=10;
 const item=machineCatalogue(s,4,60).find(i=>i.id==='machine:upgrade:matcha');assert.ok(!item.locked);assert.equal(item.price,60);
 const wallet={money:39};assert.equal(purchaseMachine(s,wallet,item.id,null,4,60).ok,false);assert.equal(wallet.money,39);
 wallet.money=60;assert.equal(purchaseMachine(s,wallet,item.id,null,4,60).ok,true);assert.equal(wallet.money,0);assert.equal(s.stations.at(-1).level,2);
});

test('the first matcha upgrade stays locked until 10 matcha drinks are sold by hand',async()=>{
 const {machineCatalogue}=await import('../dist/machine-shop.js');
 const s=fresh();s.upgrades.matcha=true;add(s,'matcha','matcha',1,'counter-2');
 const find=()=>machineCatalogue(s,4,60).find(i=>i.id==='machine:upgrade:matcha');
 assert.equal(find().locked,'Sell 10 more matchas');
 const wallet={money:500};assert.equal(purchaseMachine(s,wallet,find().id,null,4,60).ok,false);assert.equal(wallet.money,500);
 s.matchaSold=9;assert.equal(find().locked,'Sell 1 more matcha');
 s.matchaSold=10;assert.equal(find().locked,undefined);assert.equal(purchaseMachine(s,wallet,find().id,null,4,60).ok,true);
 assert.equal(find().locked,undefined,'later matcha levels are never locked');
});

test('automatic coffee and matcha return original cups without affecting other slots or machines',()=>{
 for(const [type,input,tick] of [['coffee','cold:matcha-latte',tickCoffee],['matcha','iced-coffee',tickAutoMatcha]]){
  const s=fresh();add(s,type,type+'-a',5,'counter-2');add(s,type,type+'-b',2,'counter-4');
  put(s,type+'-a','clean');put(s,type+'-a',input);put(s,type+'-b','clean');tick(s,.2);
  const a=s.stations.at(-2),b=s.stations.at(-1),other=JSON.stringify(b);
  put(s,type+'-a',null);assert.equal(s.held,input);assert.equal(a.slots[1].production,null);assert.ok(a.slots[0].production);assert.equal(JSON.stringify(b),other);
  tick(s,10);put(s,type+'-a',null);assert.equal(s.held,type);assert.equal(a.slots[0].production,null);
 }
});
test('automatic coffee allows taking back milk while it steams',()=>{
 const s=fresh();add(s,'coffee','coffee-a',2,'counter-2');put(s,'coffee-a','milk');
 assert.ok(machineView(s,'coffee-a').milk);put(s,'coffee-a',null);assert.equal(s.held,'milk');assert.equal(machineView(s,'coffee-a').milk,null);
});
