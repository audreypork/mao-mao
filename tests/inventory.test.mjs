import test from 'node:test';
import assert from 'node:assert/strict';
import {initialLayout,occupied,collisionBounds,rotatePiece,validatePlacement} from '../dist/layout.js';
import {initialStations,stationPlacement} from '../dist/stations.js';
import {applyKitchenEdit} from '../dist/cooperation.js';
import {inventoryItems,kitchenReady} from '../dist/inventory.js';
const fresh=()=>({layout:initialLayout({unplaced:true}),kitchen:initialStations({unplaced:true})});
test('arrival inventory is unplaced, non-colliding and blocks opening until all four are placed',()=>{
 const {layout,kitchen}=fresh();
 assert.deepEqual(inventoryItems(layout,kitchen).map(i=>i.id),['counter-2','cups','coffee','sink']);
 assert.equal(occupied(layout,3,0),undefined);assert.equal(collisionBounds(layout).length,layout.length-1);
 assert.equal(kitchenReady(layout,kitchen),false);
 assert.equal(applyKitchenEdit(layout,kitchen,{type:'piece',id:'counter-2',column:3,row:2,rotation:1}).ok,true);
 for(const [id,counter] of [['cups','counter-2'],['coffee','counter-1'],['sink','counter-6']]){
  assert.equal(kitchenReady(layout,kitchen),false);
  assert.equal(applyKitchenEdit(layout,kitchen,{type:'station',id,counter,rotation:1}).ok,true);
 }
 assert.equal(kitchenReady(layout,kitchen),true);assert.equal(collisionBounds(layout).length,layout.length);
});
test('unplaced items cannot bypass occupancy or fridge clearance rules',()=>{
 const {layout,kitchen}=fresh();
 assert.ok(stationPlacement(kitchen,layout,'cups','counter-2'));
 for(const [column,row] of [[1,0],[1,1],[-1,0]]){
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
