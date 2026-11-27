import test from 'node:test';
import assert from 'node:assert/strict';
import {GRID,kitchenTileAt,setKitchenExpanded,initialLayout,occupied,collisionBounds,rotatePiece,validatePlacement} from '../dist/layout.js';
import {initialStations,stationPlacement} from '../dist/stations.js';
import {applyKitchenEdit} from '../dist/cooperation.js';
import {deliverFriendFridge} from '../dist/friend-gift.js';
const deliverFridge=(layout,round)=>deliverFriendFridge(layout,round).delivered??false;
import {inventoryItems,kitchenReady} from '../dist/inventory.js';
const fresh=()=>({layout:initialLayout({unplaced:true}),kitchen:initialStations({unplaced:true})});
test('arrival inventory is unplaced, non-colliding and blocks opening until all three stations are placed',()=>{
 const {layout,kitchen}=fresh();
 assert.deepEqual(layout.filter(p=>p.kind==='counter').map(p=>[p.column,p.row]),[[0,0],[1,0],[2,0],[3,0],[4,0]]);
 assert.deepEqual(inventoryItems(layout,kitchen).map(i=>i.id),['cups','coffee','sink']);
 assert.equal(occupied(layout,0,4)?.id,'bin');assert.equal(collisionBounds(layout).length,layout.length);
 assert.equal(kitchenReady(layout,kitchen),false);
 assert.equal(applyKitchenEdit(layout,kitchen,{type:'piece',id:'bin',column:5,row:4,rotation:1}).ok,true);
 for(const [id,counter] of [['cups','counter-2'],['coffee','counter-1'],['sink','counter-6']]){
  assert.equal(kitchenReady(layout,kitchen),false);
  assert.equal(applyKitchenEdit(layout,kitchen,{type:'station',id,counter,rotation:1}).ok,true);
 }
 assert.equal(kitchenReady(layout,kitchen),true);assert.equal(collisionBounds(layout).length,layout.length);
});
test('unplaced items cannot bypass occupancy or fridge clearance rules',()=>{
 const {layout,kitchen}=fresh();
 deliverFridge(layout,{number:2,phase:'finished',earned:25});Object.assign(layout.find(p=>p.id==='fridge'),{stored:false,column:5,row:0});
 layout.find(p=>p.id==='counter-2').stored=true;
 assert.ok(stationPlacement(kitchen,layout,'cups','counter-2'));
 for(const [column,row] of [[5,0],[5,1],[-1,0]]){
  assert.ok(validatePlacement(layout,'counter-2',column,row));
  assert.equal(applyKitchenEdit(layout,kitchen,{type:'piece',id:'counter-2',column,row,rotation:0}).ok,false);
 }
 assert.equal(inventoryItems(layout,kitchen).length,4);
 assert.equal(applyKitchenEdit(layout,kitchen,{type:'station',id:'coffee',counter:'counter-1',rotation:0}).ok,true);
 assert.equal(applyKitchenEdit(layout,kitchen,{type:'station',id:'sink',counter:'counter-1',rotation:0}).ok,false);
});
test('bin rotates through all orientations locally and through shared edits',()=>{
 const {layout,kitchen}=fresh(),bin=layout.find(p=>p.id==='bin');
 for(let turn=1;turn<=4;turn++){assert.equal(rotatePiece(layout,'bin').ok,true);assert.equal(bin.rotation,turn%4)}
 assert.equal(applyKitchenEdit(layout,kitchen,{type:'piece',id:'bin',column:4,row:4,rotation:3}).ok,true);
 assert.equal(bin.rotation,3);assert.equal(bin.column,4);
 assert.equal(rotatePiece(layout,'order-counter').ok,false);
});

test('occupied counters cannot be stored together with their contents',()=>{
 const layout=initialLayout(),kitchen=initialStations();
 const before=JSON.stringify({layout,kitchen});
 assert.deepEqual(applyKitchenEdit(layout,kitchen,{type:'store',itemType:'piece',id:'counter-1'}),{ok:false,reason:'Remove the item on top before storing this counter.'});
 assert.equal(JSON.stringify({layout,kitchen}),before);
 kitchen.loose['counter-2']='clean';
 assert.equal(applyKitchenEdit(layout,kitchen,{type:'store',itemType:'piece',id:'counter-2'}).ok,false);
 assert.equal(kitchen.loose['counter-2'],'clean');
 assert.equal(applyKitchenEdit(layout,kitchen,{type:'store',itemType:'piece',id:'order-counter'}).ok,false);
});

test('stations and empty counters can be stored separately and placed again',()=>{
 const layout=initialLayout(),kitchen=initialStations();
 const coffee=kitchen.stations.find(s=>s.id==='coffee');coffee.rotation=2;
 assert.equal(applyKitchenEdit(layout,kitchen,{type:'store',itemType:'station',id:'coffee'}).ok,true);
 assert.equal(coffee.counter,null);assert.equal(coffee.rotation,2);
 assert.equal(applyKitchenEdit(layout,kitchen,{type:'store',itemType:'piece',id:'counter-1'}).ok,true);
 assert.deepEqual(new Set(inventoryItems(layout,kitchen).map(i=>i.id)),new Set(['counter-1','coffee']));
 assert.equal(kitchenReady(layout,kitchen),false);
 assert.equal(applyKitchenEdit(layout,kitchen,{type:'piece',id:'counter-1',column:2,row:0,rotation:0}).ok,true);
 assert.equal(applyKitchenEdit(layout,kitchen,{type:'station',id:'coffee',counter:'counter-1',rotation:2}).ok,true);
 assert.equal(kitchenReady(layout,kitchen),true);
});

test('stored fridges do not reserve floor space or block placement',()=>{
 const layout=initialLayout(),kitchen=initialStations();
 deliverFridge(layout,{number:2,phase:'finished',earned:25});Object.assign(layout.find(p=>p.id==='fridge'),{stored:false,column:5,row:0});
 layout.find(p=>p.id==='counter-2').stored=true;
 assert.equal(applyKitchenEdit(layout,kitchen,{type:'store',itemType:'piece',id:'fridge'}).ok,true);
 assert.equal(validatePlacement(layout,'counter-2',1,1),null);
 assert.equal(inventoryItems(layout,kitchen).find(i=>i.id==='fridge').art,'fridge');
 assert.equal(applyKitchenEdit(layout,kitchen,{type:'store',itemType:'station',id:'missing'}).ok,false);
});

test('fridge arrives once with the Clover call and can be placed away from an occupied starting tile',()=>{
 const layout=initialLayout(),kitchen=initialStations();
 assert.equal(layout.some(p=>p.kind==='fridge'),false);
 for(const round of [{number:0,phase:'planning'},{number:1,phase:'finished'},{number:2,phase:'playing'}])assert.equal(deliverFridge(layout,round),false);
 assert.equal(applyKitchenEdit(layout,kitchen,{type:'piece',id:'counter-2',column:1,row:0,rotation:0}).ok,true);
 assert.equal(deliverFridge(layout,{number:2,phase:'finished',earned:25}),true);
 assert.equal(kitchenReady(layout,kitchen),false);
 assert.equal(validatePlacement(layout,'fridge',1,0),'That square is already taken.');
 assert.equal(applyKitchenEdit(layout,kitchen,{type:'piece',id:'fridge',column:3,row:0,rotation:0}).ok,true);
 assert.equal(kitchenReady(layout,kitchen),true);
 assert.equal(deliverFridge(layout,{number:3,phase:'finished'}),false);
 assert.equal(layout.filter(p=>p.kind==='fridge').length,1);
});

test('inventory snapping only targets tiles inside the current kitchen bounds',()=>{
 const {minX,minZ,size}=GRID;
 assert.deepEqual(kitchenTileAt(minX,minZ),{column:0,row:0});
 assert.equal(kitchenTileAt(minX-.01,minZ),null);
 assert.equal(kitchenTileAt(minX,minZ-.01),null);
 assert.equal(kitchenTileAt(minX+6*size,minZ),null);
 assert.equal(kitchenTileAt(minX,minZ+5*size),null);
 assert.deepEqual(kitchenTileAt(minX+6*size-.01,minZ+5*size-.01),{column:5,row:4});
 setKitchenExpanded(true);
 try{assert.deepEqual(kitchenTileAt(minX+7*size,minZ),{column:7,row:0});assert.equal(kitchenTileAt(minX+8*size,minZ),null)}finally{setKitchenExpanded(false)}
});


test('only the initial setup requires an empty inventory, including after loading or retrying',()=>{
 const layout=initialLayout(),kitchen=initialStations();layout.find(p=>p.id==='counter-2').stored=true;kitchen.stations.find(s=>s.id==='coffee').counter=null;
 assert.equal(kitchenReady(layout,kitchen,{number:0,phase:'ready'}),false);
 for(const round of [{number:1,phase:'finished'},{number:1,phase:'ready',retrying:true},{number:4,phase:'ready'}])assert.equal(kitchenReady(layout,kitchen,JSON.parse(JSON.stringify(round))),true);
});
