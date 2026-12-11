import * as THREE from 'three';
import {createBusinessMouseCustomer} from './character-art.js?v=blink-open2';

// The exterminator who visits when a day ends in the red: a rat (auds, Dec 11), built from the game's
// rat customer rig, in a terracotta work shirt and a yellow hard hat.
const shiny=color=>new THREE.MeshStandardMaterial({color,roughness:.38,metalness:.08});
function hardHat(r,color){
 const g=new THREE.Group();g.position.set(0,.3,0);r.head.add(g);
 const dome=new THREE.Mesh(new THREE.SphereGeometry(.4,32,16,0,Math.PI*2,0,Math.PI/2),shiny(color));dome.scale.set(1,1.05,1.2);g.add(dome);
 const brim=new THREE.Mesh(new THREE.CylinderGeometry(.48,.48,.04,32),shiny(color));brim.position.set(0,.01,.06);brim.scale.set(1,1,1.25);g.add(brim);
 const ridge=new THREE.Mesh(new THREE.CapsuleGeometry(.05,.5,6,12),shiny(color));ridge.rotation.x=Math.PI/2;ridge.position.set(0,.4,0);ridge.scale.set(1,1.2,.6);g.add(ridge);
}
export function createExterminatorRat(){const r=createBusinessMouseCustomer(3);r.setShirtColor('#ac604b');r.setPantsColor('#414242');r.setApronColor('#ac604b');hardHat(r,'#e5b54a');
 // auds: ears poking up through the hat looked odd. Tip them out sideways under the brim.
 r.ears?.forEach((ear,i)=>{const side=i?1:-1;ear.rotation.z+=side*-1.05;ear.position.y-=.18;ear.position.x+=side*.03;ear.scale.multiplyScalar(.75)});
 return r}
