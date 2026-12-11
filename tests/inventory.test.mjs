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
 assert.equal(occupied(layout,5,0)?.id,'bin');assert.equal(occupied(layout,1,4),undefined);assert.equal(occupied(layout,0,4),undefined);assert.equal(collisionBounds(layout).length,layout.length);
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
 assert.deepEqual(applyKitchenEdit(layout,kitchen,{type:'store',itemType:'piece',id:'counter-1'}),{ok:false,reason:'Storage is no longer available. Place or sell this item.'});
 assert.equal(JSON.stringify({layout,kitchen}),before);
 kitchen.loose['counter-2']='clean';
 assert.equal(applyKitchenEdit(layout,kitchen,{type:'store',itemType:'piece',id:'counter-2'}).ok,false);
 assert.equal(kitchen.loose['counter-2'],'clean');
 assert.equal(applyKitchenEdit(layout,kitchen,{type:'store',itemType:'piece',id:'order-counter'}).ok,false);
});

test('storage commands cannot remove placed equipment from the map',()=>{
 const layout=initialLayout(),kitchen=initialStations(),before=JSON.stringify({layout,kitchen});
 for(const [itemType,id] of [['station','coffee'],['piece','counter-2'],['piece','bin']])assert.equal(applyKitchenEdit(layout,kitchen,{type:'store',itemType,id}).ok,false);
 assert.equal(JSON.stringify({layout,kitchen}),before);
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
 try{assert.deepEqual(kitchenTileAt(minX+6*size,minZ),{column:6,row:0});assert.equal(kitchenTileAt(minX+7*size,minZ),null);assert.deepEqual(kitchenTileAt(minX,minZ+5*size),{column:0,row:5});assert.equal(kitchenTileAt(minX,minZ+6*size),null)}finally{setKitchenExpanded(false)}
});


test('unresolved placement blocks every shift, including loaded and retried rounds',()=>{
 const layout=initialLayout(),kitchen=initialStations();layout.find(p=>p.id==='counter-2').stored=true;kitchen.stations.find(s=>s.id==='coffee').counter=null;
 assert.equal(kitchenReady(layout,kitchen,{number:0,phase:'ready'}),false);
 for(const round of [{number:1,phase:'finished'},{number:1,phase:'ready',retrying:true},{number:4,phase:'ready'}])assert.equal(kitchenReady(layout,kitchen,JSON.parse(JSON.stringify(round))),false);
});
test('the garden doorway square stays clear and old saves are moved out of it',async()=>{
 const {initialLayout,validatePlacement,clearDoorway,DOOR_TILE}=await import('../dist/layout.js');
 const layout=initialLayout();
 assert.equal(validatePlacement(layout,'bin',DOOR_TILE.column,DOOR_TILE.row),'Keep the doorway clear.');
 const old=initialLayout();old.find(p=>p.id==='bin').column=0;
 assert.equal(clearDoorway(old),'bin');
 const bin=old.find(p=>p.id==='bin');
 assert.ok(!(bin.column===DOOR_TILE.column&&bin.row===DOOR_TILE.row));
 assert.equal(clearDoorway(old),null);
});
