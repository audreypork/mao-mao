import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../dist/vendor/three.module.js';
import {createTrouserAnimation} from '../dist/trouser-animation.js';
import {createSteam,animateSteam} from '../dist/drink-steam.js';

test('cached trouser deformation matches bind-pose rotation through walking, sitting and emotes',()=>{
 const geometry=new THREE.BufferGeometry();
 const base=[-.14,.1,.03,.14,.2,-.03,-.1,.29,.02,.1,.35,.01];
 geometry.setAttribute('position',new THREE.Float32BufferAttribute(base,3));
 geometry.setAttribute('normal',new THREE.Float32BufferAttribute(base.flatMap((_,i)=>i%3===0?[0,0,1]:[]),3));
 const mesh=new THREE.Mesh(geometry),leftLeg=new THREE.Group(),rightLeg=new THREE.Group();
 leftLeg.position.set(-.135,.34,0);rightLeg.position.set(.135,.34,0);
 const update=createTrouserAnimation(THREE,mesh,{leftLeg,rightLeg});
 for(const angle of [0,.4,-.4,-Math.PI/2,0]){
  leftLeg.rotation.set(angle,.1*angle,-.2*angle,'ZYX');rightLeg.rotation.set(-angle,.2*angle,.1*angle);
  update();
  for(let i=0;i<base.length/3;i++){
   const bind=new THREE.Vector3().fromArray(new Float32Array(base),i*3),limb=bind.x<0?leftLeg:rightLeg;
   const weight=1-THREE.MathUtils.smoothstep(bind.y,.12,.30);
   const expected=bind.clone().lerp(bind.clone().sub(limb.position).applyEuler(limb.rotation).add(limb.position),weight);
   assert.ok(expected.distanceTo(new THREE.Vector3().fromBufferAttribute(geometry.attributes.position,i))<1e-7);
   const normal=new THREE.Vector3(0,0,1),expectedNormal=normal.clone().lerp(normal.clone().applyEuler(limb.rotation),weight).normalize();
   assert.ok(expectedNormal.distanceTo(new THREE.Vector3().fromBufferAttribute(geometry.attributes.normal,i))<1e-7);
  }
  const version=geometry.attributes.position.version;update();assert.equal(geometry.attributes.position.version,version);
 }
});

test('steam skips hidden ancestors and resumes at the current time',()=>{
 const scene=new THREE.Group(),holder=new THREE.Group(),steam=createSteam(THREE);scene.add(holder);holder.add(steam);
 animateSteam(scene,.5);const before=steam.children[0].position.clone();holder.visible=false;
 animateSteam(scene,1);assert.deepEqual(steam.children[0].position,before);
 holder.visible=true;animateSteam(scene,1);assert.notDeepEqual(steam.children[0].position,before);
});

test('indexed trousers preserve triangle positions, normals and shading seams exactly',async()=>{
 const {indexTrousers}=await import('../dist/index-trousers.js');
 const geometry=new THREE.BufferGeometry();
 const positions=[0,0,0,1,0,0,0,1,0,0,0,0,0,1,0,1,0,0];
 const normals=[0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,1,0];
 geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geometry.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));
 indexTrousers(THREE,geometry);assert.equal(geometry.attributes.position.count,4);
 for(let i=0;i<6;i++)for(const [name,values] of [['position',positions],['normal',normals]]){
  const actual=new THREE.Vector3().fromBufferAttribute(geometry.attributes[name],geometry.index.getX(i));
  assert.deepEqual(actual.toArray(),values.slice(i*3,i*3+3));
 }
});
