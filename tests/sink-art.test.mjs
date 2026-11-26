import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../dist/vendor/three.module.js';
import {stationArt} from '../dist/station-art.js';
const material=new THREE.MeshStandardMaterial();
const M=new Proxy({},{get:()=>material});
const add=(parent)=>{const mesh=new THREE.Mesh(new THREE.BoxGeometry(.01,.01,.01),material);parent.add(mesh);return mesh};
const art=stationArt({THREE,M,group:()=>new THREE.Group(),mat:()=>material,box:(w,h,d,m,x,y,z,p)=>add(p),cylinder:(a,b,h,m,x,y,z,p)=>add(p),pipe:(points,r,m,p)=>add(p)});
test('sink basin dividers match current machine capacity and reset when the level changes',()=>{
 const model=art.station('sink');
 for(const level of [1,2,3,4,5,3,1]){
  art.setLevel(model,level-1);
  assert.equal(model.userData.automatic.visible,level>=2);
  assert.equal(model.userData.dual.visible,level===4);
  assert.equal(model.userData.triple.visible,level===5);
 }
});
