import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {initialLayout} from '../dist/layout.js';
import {initialStations,moveStation} from '../dist/stations.js';
import {migrateMachines} from '../dist/machines.js';
import {initialUpgrades} from '../dist/upgrades.js';
import {inventoryItems,kitchenReady} from '../dist/inventory.js';
import {purchaseMachine,sellMachine,resaleValue} from '../dist/machine-shop.js';
import {GRID,validatePlacement} from '../dist/layout.js';
import {stationPlacement} from '../dist/stations.js';
import {roomFor,noRoomMessage} from '../dist/placement-return.js';
const placementHelpers={roomFor,noRoomMessage,GRID,validatePlacement,stationPlacement};
const source=fs.readFileSync(new URL('../dist/game.js',import.meta.url),'utf8');
function scene(){const kitchen=initialStations();kitchen.upgrades=initialUpgrades();migrateMachines(kitchen);return{kitchen,layout:initialLayout(),wallet:{money:500}}}
test('new purchases must be placed or sold, with full refund and no storage action',()=>{
 for(const type of ['coffee','counter','bin']){
  const {kitchen,layout,wallet}=scene(),before=wallet.money,result=purchaseMachine(kitchen,wallet,'machine:new:'+type,layout);
  assert.equal(result.ok,true);assert.equal(kitchenReady(layout,kitchen,{number:8}),false);assert.ok(inventoryItems(layout,kitchen).some(i=>i.id===result.machineId));
  assert.equal(sellMachine(kitchen,wallet,result.machineId,layout).ok,true);assert.equal(wallet.money,before);assert.equal(kitchenReady(layout,kitchen),true);
 }
});
test('an occupied counter cannot be sold or lose its station',()=>{
 const {kitchen,layout,wallet}=scene();assert.equal(sellMachine(kitchen,wallet,'counter-1',layout).ok,false);assert.equal(wallet.money,500);assert.equal(kitchen.stations.find(s=>s.id==='coffee').counter,'counter-1');
});
test('legacy pending items go straight to placement after reload without opening a drawer',()=>{
 const {kitchen,layout}=scene();kitchen.stations.find(s=>s.id==='coffee').counter=null;const loaded=JSON.parse(JSON.stringify({kitchen,layout})),nodes=new Map(),held=[];
 const context=vm.createContext({...placementHelpers,layout:loaded.layout,countertops:loaded.kitchen,inventoryItems,resaleValue,inventoryOpen:true,document:{body:{classList:{contains:()=>false,toggle(){}}}},resize(){},
  edit:{active:true,dragging:false},round:{number:8,phase:'ready'},catCustomisation:null,phone:null,shop:null,multiplayer:null,shiftSummary:null,matchaUnlock:null,pauseMenu:null,purchasePlacement:false,
  $:id=>{if(!nodes.has(id))nodes.set(id,{classList:{toggle(){}}});return nodes.get(id)},canvas:{getBoundingClientRect:()=>({left:0,top:0,width:900,height:600})},holdInventoryItem:item=>held.push(item.id)});
 vm.runInContext(source.slice(source.indexOf('function updateInventory(){'),source.indexOf('const planning=')),context);vm.runInContext('updateInventory()',context);
 assert.deepEqual(held,['coffee']);assert.equal(context.inventoryOpen,false);assert.equal(nodes.get('placementPrompt').hidden,false);assert.equal(nodes.get('placementName').textContent,'Place coffee machine');
 assert.equal(moveStation(loaded.kitchen,loaded.layout,'coffee','counter-1'),true);vm.runInContext('updateInventory()',context);assert.equal(nodes.get('placementPrompt').hidden,true);
});
test('inventory drawer is absent and the I action is Sell',()=>{
 const html=fs.readFileSync(new URL('../dist/index.html',import.meta.url),'utf8');assert.doesNotMatch(html,/id="openInventory"/);assert.match(html,/Sell selected item \(I\)/);assert.match(html,/id="sellPlacement"/);assert.match(html,/aria-label="Set up your café"/);assert.doesNotMatch(html,/>Inventory</);
});
test('setup tray completes once and does not return for later purchases',()=>{
 const {kitchen,layout}=scene(),nodes=new Map(),round={number:0,phase:'ready'},classes=new Set();
 const context=vm.createContext({...placementHelpers,layout,countertops:kitchen,inventoryItems,resaleValue,inventoryOpen:false,round,
  edit:{active:true,dragging:false},catCustomisation:null,phone:null,shop:null,multiplayer:null,shiftSummary:null,matchaUnlock:null,pauseMenu:null,purchasePlacement:false,
  document:{body:{classList:{contains:k=>classes.has(k),toggle:(k,v)=>v?classes.add(k):classes.delete(k)}}},resize(){},
  $:id=>{if(!nodes.has(id))nodes.set(id,{children:[],classList:{toggle(){}}});return nodes.get(id)},canvas:{getBoundingClientRect:()=>({left:0,top:0,width:900,height:600})},holdInventoryItem(){},updateSelection(){}});
 vm.runInContext(source.slice(source.indexOf('function updateInventory(){'),source.indexOf('const planning=')),context);vm.runInContext('updateInventory()',context);
 assert.equal(round.setupPlacementComplete,true);assert.equal(nodes.get('starterInventory').hidden,true);
 purchaseMachine(kitchen,{money:100},'machine:new:coffee',layout);vm.runInContext('updateInventory()',context);
 assert.equal(nodes.get('starterInventory').hidden,true);assert.equal(nodes.get('placementPrompt').hidden,false);
});
