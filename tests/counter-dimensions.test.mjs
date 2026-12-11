import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import * as THREE from '../dist/vendor/three.module.js';
import * as dimensions from '../dist/counter-dimensions.js';
import {softBox,softSlab} from '../dist/soft-shapes.js';
import {moveCharacter} from '../dist/player-movement.js';
import {initialLayout,collisionBounds,centerOf,occupied,GRID} from '../dist/layout.js';
import {staffPath} from '../dist/staff.js';
test('all counter meshes share the midpoint top with cups above it',()=>{
 const source=fs.readFileSync(new URL('../dist/game.js',import.meta.url),'utf8'),material=new THREE.MeshBasicMaterial();
 const context=vm.createContext({...dimensions,THREE,softBox,softSlab,group:()=>new THREE.Group(),M:{cream:material,olive:material,oliveDark:material,woodDark:material,brass:material},counterPaint:{main:material,dark:material},mat:()=>material,
 box(w,h,d,m,x,y,z,parent){const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);mesh.position.set(x,y,z);parent.add(mesh);return mesh}});
 vm.runInContext(source.slice(source.indexOf('function buildCounter()'),source.indexOf('function buildFridge()')),context);
 for(const call of ['buildCounter()',"buildOrderCounter('order-counter')","buildOrderCounter('return-counter')"]){const model=vm.runInContext(call,context);assert.ok(Math.abs(new THREE.Box3().setFromObject(model).max.y-(.78+1.14)/2)<1e-7)}
 assert.ok(dimensions.COUNTER_CUP_Y>dimensions.COUNTER_TOP);
});
test('player movement and worker paths keep body clearance from counters',()=>{
 const layout=initialLayout(),bounds=collisionBounds(layout),free=(x,z)=>dimensions.clearOfFurniture(x,z,bounds);
 const at=centerOf(2,1),result=moveCharacter(at,0,-5,free);assert.ok(free(result.x,result.z));assert.ok(result.z>=bounds[0].maxZ+dimensions.CHARACTER_RADIUS);
 for(let row=0;row<GRID.rows;row++)for(let column=0;column<GRID.columns;column++){if(occupied(layout,column,row))continue;const path=staffPath(layout,at,{column,row});if(!path)continue;let previous=at;for(const point of path){for(let t=0;t<=1;t+=.05)assert.ok(free(previous.x+(point.x-previous.x)*t,previous.z+(point.z-previous.z)*t));previous=point}}
 assert.ok(dimensions.CUSTOMER_LANE_X+dimensions.CHARACTER_RADIUS< dimensions.LEFT_WALL_X-.62/2);
});
