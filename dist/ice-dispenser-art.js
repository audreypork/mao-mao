import * as THREE from 'three';
import {softBox} from './soft-shapes.js?v=soft1';
// Rounded ice machine (same soft edges as the coffee machine and fridge): cream body, dark dispensing nook, brass tray and nozzle, rounded icy cubes.
export function iceDispenserArt({group,box,M}){
 const g=group(),soft=(w,h,d,m,x,y,z,r)=>{const o=box(w,h,d,m,x,y,z,g);o.geometry.dispose();o.geometry=softBox(THREE,w,h,d,r);return o};
 const ice=new THREE.MeshStandardMaterial({color:'#d6edf0',roughness:.2,metalness:.05});
 soft(1.25,1.65,1.1,M.cream,0,.9,0,.12);
 soft(1.0,.62,.06,M.black,0,1.05,.56,.06);soft(.75,.07,.38,M.brass,0,.74,.65,.03);
 soft(.2,.13,.2,M.brass,0,1.29,.62,.05);
 for(const [x,ry] of [[-.18,.3],[.03,-.2],[.21,.5]]){const c=soft(.14,.14,.14,ice,x,.85,.66,.045);c.rotation.y=ry}
 return g;
}
