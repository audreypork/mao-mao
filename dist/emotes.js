import * as THREE from 'three';
// Local poses leave the gameplay root, held items and collision position intact.
export function createEmotes(rig){
 const {body,head,limbs}=rig,arm=limbs.rightArm;
 const fingers=new THREE.Group();arm.add(fingers);fingers.visible=false;
 const hand=arm.children[1];
 for(const side of [-1,1]){const finger=new THREE.Mesh(new THREE.CapsuleGeometry(.033,.15,4,12),hand.material);finger.position.set(.086+side*.053,-.465,.04);finger.rotation.z=side*-.24;fingers.add(finger)}
 let kind=null,elapsed=0;
 function cancel(){kind=null;elapsed=0;fingers.visible=false;body.position.set(0,0,0);body.rotation.set(0,0,0);head.rotation.set(0,0,0);for(const limb of Object.values(limbs))limb.rotation.set(0,0,0)}
 return {get active(){return kind!==null},start(name){cancel();kind=name},cancel,update(dt){
  if(!kind)return false;elapsed+=dt;const duration=kind==='peace'?3:4;
  if(elapsed>=duration){cancel();return false}
  const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
  const strength=smooth(elapsed/.3)*smooth((duration-elapsed)/.45);
  if(kind==='peace'){arm.rotation.z=2.8*strength;arm.rotation.x=-.2*strength;head.rotation.z=-.13*strength;body.rotation.z=-.07*strength;fingers.visible=strength>.5}
  else{body.rotation.x=-Math.PI/2*strength;body.position.y=.40*strength;limbs.leftArm.rotation.z=-1.1*strength;limbs.rightArm.rotation.z=1.1*strength;limbs.leftLeg.rotation.z=.18*strength;limbs.rightLeg.rotation.z=-.18*strength;head.rotation.z=.2*strength}
  return true;
 }};
}
