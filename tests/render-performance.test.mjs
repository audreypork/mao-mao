import {settleTray} from '../dist/tray.js';
import {bindMachineAliases,migrateMachines} from '../dist/machines.js';
import {renderMachineContents} from '../dist/machine-render.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import * as THREE from '../dist/vendor/three.module.js';
import {createCountertopSync} from '../dist/countertop-sync.js';
import {disposeModel} from '../dist/scene-resources.js';
import {cupVisualKey} from '../dist/network-performance.js';
import {initialStations} from '../dist/stations.js';

function counter(x=0,z=0){
 const model=new THREE.Group();model.position.set(x,0,z);
 model.userData.top=new THREE.Object3D();model.userData.cabinet=new THREE.Object3D();return model;
}
const source=fs.readFileSync(new URL('../dist/game.js',import.meta.url),'utf8');
test('counter joins update for drag, rotation, storage and replacement, but skip idle frames',()=>{
 const sync=createCountertopSync(),a=counter(),b=counter(1.55),models=[a,b];
 a.userData.top.position.y=.895;a.userData.cabinet.position.y=.4675;
 assert.equal(sync(models,1.55),true);
 assert.equal(a.userData.top.position.y,.895);assert.equal(a.userData.cabinet.position.y,.4675);
 assert.equal(a.userData.top.scale.x,(.745+.775)/1.49);
 assert.equal(sync(models,1.55),false);
 b.position.y=.13;assert.equal(sync(models,1.55),true);
 assert.equal(a.userData.top.scale.x,1);
 b.position.y=0;a.rotation.y=Math.PI/2;assert.equal(sync(models,1.55),true);
 assert.equal(a.userData.top.scale.z,(.745+.775)/1.49);
 assert.equal(sync([a],1.55),true);assert.equal(a.userData.top.scale.z,1);
 const replacement=counter();assert.equal(sync([replacement],1.55),true);
 assert.equal(sync([replacement],1.6),true);
});
test('cup refresh preserves meshes during prep and rebuilds visible transitions and upgrades',()=>{
 const state=initialStations();state.upgrades={coffee:0,sink:0};bindMachineAliases(migrateMachines(state));
 const models=[],stationModels=new Map(state.stations.map(s=>[s.id,new THREE.Group()]));
 let creations=0,disposals=0;
 const context=vm.createContext({settleTray,traySwap:{setAttribute(){}},actionLabel:()=>'Q',drinkName:()=>'',renderMachineContents,milkJug:()=>new THREE.Group(),countertops:state,cupModels:models,stationModels,mats:{},cupVisualKey,
  disposeModel(m){disposals++;m.removeFromParent()},
  art:{cup(){creations++;return new THREE.Group()}},coffeeSlots:()=>['brew'],sinkSlots:()=>[],
  actor:new THREE.Group(),upgrades:state.upgrades,
 });
 vm.runInContext(source.slice(source.indexOf('let renderedCupShape='),source.indexOf('// Cut both')),context);
 vm.runInContext('refreshCups()',context);assert.equal(creations,3);
 vm.runInContext('refreshCups()',context);assert.equal(creations,3);assert.equal(disposals,0);
 state.brew={remaining:2,manual:true};vm.runInContext('refreshCups()',context);assert.equal(creations,7);
 state.brew.remaining=1;state.brew.prep=3;vm.runInContext('refreshCups()',context);assert.equal(creations,7);
 state.brew.remaining=0;vm.runInContext('refreshCups()',context);assert.equal(creations,11);
 state.upgrades.sink=2;vm.runInContext('refreshCups()',context);assert.equal(creations,15);
 state.stations[1].cups=5;vm.runInContext('refreshCups()',context);assert.equal(creations,21);
});
test('retired models release unique GPU resources once and preserve shared materials and textures',()=>{
 const root=new THREE.Group(),scene=new THREE.Scene();scene.add(root);
 const geometry=new THREE.BoxGeometry(),texture=new THREE.Texture(),sharedTexture=new THREE.Texture();
 const owned=new THREE.MeshBasicMaterial({map:texture,alphaMap:sharedTexture});
 const shared=new THREE.MeshBasicMaterial({map:sharedTexture});
 root.add(new THREE.Mesh(geometry,[owned,shared]),new THREE.Mesh(geometry,owned));
 const counts={geometry:0,owned:0,texture:0,shared:0,sharedTexture:0};
 for(const [name,resource] of Object.entries({geometry,owned,texture,shared,sharedTexture}))resource.addEventListener('dispose',()=>counts[name]++);
 disposeModel(root,new Set([shared]));
 assert.equal(root.parent,null);
 assert.deepEqual(counts,{geometry:1,owned:1,texture:1,shared:0,sharedTexture:0});
});
test('garden ignores unrelated upgrades but updates trees, seating and expansion',()=>{
 const gardenModels=new THREE.Group();let trees=0,chairs=0;
 const upgrades={},outdoor={},GRID={minX:-4.65,minZ:-3.875,size:1.55};
 const context=vm.createContext({gardenModels,upgrades,outdoor,GRID,WALL:.18,FRAME_D:7.93,FRAME_Z:-.09,mats:{},M:{},
  mat(){},box(){},disposeModel(model){model.removeFromParent()},
  gardenTree(){trees++;return new THREE.Group()},gardenChair(){chairs++;return new THREE.Group()},syncGardenDoor(){},
 });
 vm.runInContext(source.slice(source.indexOf('let renderedGardenShape='),source.indexOf('function expandKitchen()')),context);
 assert.equal(trees,2);
 upgrades.coffee=1;vm.runInContext('rebuildGarden()',context);assert.equal(trees,2);
 upgrades.gardenTrees=true;vm.runInContext('rebuildGarden()',context);assert.equal(trees,6);
 upgrades.gardenSeating=true;vm.runInContext('rebuildGarden()',context);assert.equal(chairs,4);
 upgrades.gardenExpansion=true;vm.runInContext('rebuildGarden()',context);assert.equal(outdoor.columns,5);
 assert.equal(gardenModels.children.length,8);
});
