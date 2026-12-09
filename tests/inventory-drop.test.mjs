import test from 'node:test';
import {COUNTER_TOP,COUNTER_CUP_Y} from '../dist/counter-dimensions.js';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import * as THREE from '../dist/vendor/three.module.js';
import {initialLayout,centerOf,kitchenTileAt,clampedTileAt} from '../dist/layout.js';
import {initialStations,stationPlacement,moveStation} from '../dist/stations.js';
import {inventoryItems} from '../dist/inventory.js';
const source=fs.readFileSync(new URL('../dist/game.js',import.meta.url),'utf8');

test('inventory stations land on the counter under the cursor at different camera angles',()=>{
 for(const yaw of [-.7,0,.7]){
  const layout=initialLayout({unplaced:true}),countertops=initialStations({unplaced:true});
  const target=layout.find(p=>p.id==='counter-1'),c=centerOf(target.column,target.row);
  const camera=new THREE.PerspectiveCamera(45,1.5,.1,100);
  camera.position.set(Math.sin(yaw)*15,15,Math.cos(yaw)*15);camera.lookAt(c.x,0,c.z);camera.updateMatrixWorld();
  const pointer=new THREE.Vector3(c.x,COUNTER_CUP_Y,c.z).project(camera),raycaster=new THREE.Raycaster();
  const floorPoint=(x,y)=>{raycaster.setFromCamera(new THREE.Vector2(x,y),camera);return raycaster.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0,1,0),-.1),new THREE.Vector3())};
  const edit={station:'coffee',candidate:null},model=new THREE.Group();
  const context=vm.createContext({COUNTER_TOP,COUNTER_CUP_Y,THREE,layout,countertops,edit,raycaster,floorPoint,kitchenTileAt,clampedTileAt,centerOf,stationPlacement,
   inventoryDrag:true,freeInventoryPosition:null,purchasePlacement:true,stationModels:new Map([['coffee',model]]),
   clearPlacementConflicts(){},editMessage(){},selectionOutline:new THREE.Group(),
   tileHighlight:{visible:false,position:new THREE.Vector3(),material:new THREE.MeshBasicMaterial()},
  });
  vm.runInContext(source.slice(source.indexOf('function previewStation('),source.indexOf('function nearCounter(')),context);
  vm.runInContext(source.slice(source.indexOf('function previewPurchase('),source.indexOf('function finishPurchasePlacement(')),context);
  context.x=pointer.x;context.y=pointer.y;
  vm.runInContext('previewPurchase(x,y)',context);
  assert.equal(edit.candidate.counter,target.id);
  assert.equal(moveStation(countertops,layout,'coffee',edit.candidate.counter),true);
  assert.equal(inventoryItems(layout,countertops).some(i=>i.id==='coffee'),false);
 }
});

test('floating item actions stay visible without intercepting a drop while dragging',()=>{
 const control={hidden:false,style:{},offsetWidth:120,offsetHeight:28},model=new THREE.Group();
 const camera=new THREE.PerspectiveCamera(45,1.5,.1,100);camera.position.set(0,5,10);camera.lookAt(0,0,0);camera.updateMatrixWorld();
 const context=vm.createContext({resaleValue:()=>0,THREE,camera,storageNoticeItem:null,storageNoticeUntil:0,performance,
  canvas:{getBoundingClientRect:()=>({left:0,top:0,right:900,bottom:600,width:900,height:600})},
  edit:{active:true,dragging:true,station:'coffee'},countertops:{stations:[{id:'coffee',type:'coffee'}]},layout:[],stationModels:new Map([['coffee',model]]),
  phone:null,shop:null,catCustomisation:null,pauseMenu:null,$:id=>id==='itemStorageControl'?control:{}});
 vm.runInContext(source.slice(source.indexOf('function updateItemStorageControl('),source.indexOf('function rotateSelected(')),context);
 vm.runInContext('updateItemStorageControl()',context);
 assert.equal(control.hidden,false);assert.equal(control.style.pointerEvents,'none');
 context.edit.dragging=false;vm.runInContext('updateItemStorageControl()',context);assert.equal(control.style.pointerEvents,'');
});
