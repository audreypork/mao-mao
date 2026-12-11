import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {createPlacementReturn,afterUnlock,roomFor,noRoomMessage} from '../dist/placement-return.js';
import {createMatchaUnlock} from '../dist/matcha-unlock.js';
import {GRID,initialLayout,validatePlacement} from '../dist/layout.js';
import {initialStations,stationPlacement} from '../dist/stations.js';
import {inventoryItems,kitchenReady} from '../dist/inventory.js';
import {deliverFriendFridge} from '../dist/friend-gift.js';

const source=fs.readFileSync(new URL('../dist/game.js',import.meta.url),'utf8');
const helpers={grid:GRID,validatePlacement,stationPlacement};

test('Upgrades reopens once, only after the item is placed and nothing is in the way',()=>{
 const r=createPlacementReturn();
 assert.equal(r.due({placing:false,blocked:false}),false,'nothing owed yet');
 r.start();
 assert.equal(r.due({placing:true,blocked:false}),false);
 assert.equal(r.due({placing:false,blocked:true}),false);
 assert.equal(r.pending,true);
 assert.equal(r.due({placing:false,blocked:false}),true);
 assert.equal(r.due({placing:false,blocked:false}),false,'only once');
 r.start();r.cancel();assert.equal(r.due({placing:false,blocked:false}),false,'opening Upgrades by hand clears it');
});

test('after the unlock celebration the reward is placed first, otherwise Upgrades opens',()=>{
 const calls=[];
 assert.equal(afterUnlock({pendingItems:1,startPlacing:()=>calls.push('place'),openUpgrades:()=>calls.push('upgrades')}),'place');
 assert.equal(afterUnlock({pendingItems:0,startPlacing:()=>calls.push('place'),openUpgrades:()=>calls.push('upgrades')}),'upgrades');
 assert.deepEqual(calls,['place','upgrades']);
});

test('the celebration reports when its last Continue is pressed',()=>{
 const old=globalThis.document,nodes=new Map();let done=0;
 const dialog={open:false,dataset:{},querySelectorAll:()=>[],setAttribute(){},querySelector(key){if(!nodes.has(key))nodes.set(key,{});return nodes.get(key)},showModal(){this.open=true},close(){this.open=false}};
 globalThis.document={createElement:()=>dialog,body:{append(){}}};
 try{
  const ui=createMatchaUnlock({portrait:id=>id,onDone:()=>done++});
  assert.equal(ui.show({phase:'finished',earned:120,pendingMachineGifts:{fridge:true,'ice-dispenser':true}}),true);
  const button=nodes.get('button');
  button.onclick();assert.equal(done,0,'more unlocks still to show');
  button.onclick();assert.equal(done,0);
  button.onclick();assert.equal(done,1);assert.equal(ui.active,false);
 }finally{if(old===undefined)delete globalThis.document;else globalThis.document=old}
});

test('an unlocked fridge waits to be placed and has room in a normal café',()=>{
 const layout=initialLayout(),kitchen=initialStations(),round={phase:'finished',earned:25};
 assert.equal(deliverFriendFridge(layout,round,kitchen).delivered,true);
 const item=inventoryItems(layout,kitchen).find(i=>i.id==='fridge');
 assert.ok(item);assert.equal(kitchenReady(layout,kitchen),false);
 assert.equal(roomFor({item,layout,kitchen,...helpers}),true);
});

test('a full café is reported instead of holding an item that cannot go anywhere',()=>{
 const layout=initialLayout(),kitchen=initialStations();
 for(let column=0;column<GRID.columns;column++)for(let row=0;row<GRID.rows;row++)if(!layout.some(p=>!p.stored&&p.column===column&&p.row===row))layout.push({id:'filler-'+column+'-'+row,kind:'counter',column,row,rotation:0});
 layout.push({id:'fridge',kind:'fridge',column:1,row:0,rotation:0,stored:true});
 const fridge={id:'fridge',type:'piece',title:'Fridge'};
 assert.equal(roomFor({item:fridge,layout,kitchen,...helpers}),false);
 assert.match(noRoomMessage(fridge),/Make room for the fridge/);
 const station={id:'matcha',type:'station',title:'Matcha station'};
 const busy={...kitchen,stations:[...kitchen.stations,{id:'matcha',counter:null}]};
 for(const p of layout.filter(p=>p.kind==='counter'&&!busy.stations.some(s=>s.counter===p.id)))busy.stations.push({id:'s-'+p.id,counter:p.id});
 assert.equal(roomFor({item:station,layout,kitchen:busy,...helpers}),false);
 assert.match(noRoomMessage(station),/Free up a counter for the matcha station/);
});

test('game: shift end celebrates first, then places, then returns to Upgrades',()=>{
 assert.match(source,/createShiftSummary\(\{onOK:\(\)=>\{const next=\(\)=>\{if\(!matchaUnlock\?\.show\(round\)\)openUpgradeShop\(\)\};if\(!visitExterminator\(next\)\)next\(\)\}[,}]/,'the exterminator (if due) comes before the unlock and Upgrades');
 assert.match(source,/onDone:\(\)=>afterUnlock\(/);
 assert.match(source,/placementReturn\.start\(\);openPurchasedInventory/);
 assert.match(source,/busy:[^,]*placementReturn\.pending/,'Clover waits until the item is placed');
 const opened=[];
 const context=vm.createContext({placementReturn:createPlacementReturn(),kitchenReady,layout:initialLayout(),countertops:initialStations(),round:{phase:'finished'},purchasePlacement:false,edit:{dragging:false},
  phone:null,shop:{active:false},matchaUnlock:null,shiftSummary:null,pauseMenu:null,saveMenu:null,catCustomisation:null,openUpgradeShop:()=>opened.push('shop')});
 vm.runInContext(source.slice(source.indexOf('function returnToUpgradesAfterPlacement('),source.indexOf('function updateRoundUI(')),context);
 context.placementReturn.start();context.purchasePlacement=true;
 vm.runInContext('returnToUpgradesAfterPlacement()',context);assert.deepEqual(opened,[]);
 context.purchasePlacement=false;
 vm.runInContext('returnToUpgradesAfterPlacement()',context);vm.runInContext('returnToUpgradesAfterPlacement()',context);
 assert.deepEqual(opened,['shop']);
});
