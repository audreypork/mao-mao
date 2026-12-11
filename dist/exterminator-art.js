import * as THREE from 'three';
import {createCatBarista} from './character-art.js?v=sad-face3';

// The exterminator cat who visits when a day ends in the red.
// Built from the game's own cat rig, plus one new prop: a rat net.
const soft=color=>new THREE.MeshStandardMaterial({color,roughness:.72,metalness:0});
const shiny=color=>new THREE.MeshStandardMaterial({color,roughness:.38,metalness:.08});
function cyl(parent,mat,r1,r2,h,x,y,z){const m=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,24),mat);m.position.set(x,y,z);m.castShadow=true;parent.add(m);return m}

function net(r){
 const g=new THREE.Group();g.position.set(.38,.1,.15);g.rotation.z=.05;r.body.add(g);
 cyl(g,soft('#b0835a'),.025,.025,1.4,0,.5,0);
 const ring=new THREE.Mesh(new THREE.TorusGeometry(.26,.025,10,32),shiny('#caa35c'));ring.position.set(0,1.38,0);g.add(ring);
 const bag=new THREE.Mesh(new THREE.SphereGeometry(.25,24,16,0,Math.PI*2,Math.PI/2,Math.PI/2),new THREE.MeshStandardMaterial({color:'#f7efe0',roughness:.9,transparent:true,opacity:.75,side:THREE.DoubleSide}));bag.position.set(0,1.38,0);bag.rotation.x=Math.PI/2;bag.scale.set(1,1,1.5);g.add(bag);
}

// Mittens: black cat, mustard overalls, beanie, rat net over the shoulder.
export function createExterminatorCat(){const r=createCatBarista();r.setFurColors(['#454951','#30333b','#92949b']);r.setShirtColor('#e9d8b8');r.setPantsColor('#caa35c');r.setApronColor('#caa35c');r.setShoesColor('#493b32');r.accessory.set('beanie');r.setBodySize(40);net(r);return r}
