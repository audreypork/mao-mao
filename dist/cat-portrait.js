import * as THREE from 'three';
import {createCatBarista,createDogBarista,createBusinessMouseCustomer} from './character-art.js?v=cat-customiser6';
import {createCupShell,createCupDirt} from './cup-model.js?v=mystery-cup1';
import {applyCatLook,cleanLook} from './cat-customisation.js?v=cat-customiser7';
const cache=new Map();let renderer;
export function catPortrait(value,species='cat'){
 const look=cleanLook(value),key=species+JSON.stringify(look);if(cache.has(key))return cache.get(key);
 renderer??=new THREE.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});renderer.setSize(128,128);renderer.setPixelRatio(1);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;
 const scene=new THREE.Scene();scene.add(new THREE.HemisphereLight('#fff4df','#a9a0a4',2.3));const light=new THREE.DirectionalLight('#fff4e6',3);light.position.set(-3,5,6);scene.add(light);
 const rig=species==='dog'?createDogBarista():createCatBarista();applyCatLook(rig,look);scene.add(rig.model);rig.accessory.update(0);
 const camera=new THREE.PerspectiveCamera(28,1,.1,20);camera.position.set(0,1.75,3.4);camera.lookAt(0,1.35,0);renderer.render(scene,camera);const url=renderer.domElement.toDataURL('image/png');cache.set(key,url);
 const geometries=new Set(),materials=new Set();rig.model.traverse(o=>{if(o.geometry)geometries.add(o.geometry);if(o.material)for(const m of Array.isArray(o.material)?o.material:[o.material])materials.add(m)});for(const g of geometries)g.dispose();for(const m of materials)m.dispose();return url;
}
// The player's cat reading an open book, for the "in training" sign while the shift clock is paused.
const readingCache=new Map();let readingRenderer;
export function catReadingPortrait(value){
 const look=cleanLook(value),key=JSON.stringify(look);if(readingCache.has(key))return readingCache.get(key);
 readingRenderer??=new THREE.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});readingRenderer.setSize(256,256);readingRenderer.setPixelRatio(1);readingRenderer.outputColorSpace=THREE.SRGBColorSpace;readingRenderer.toneMapping=THREE.ACESFilmicToneMapping;
 const scene=new THREE.Scene();scene.add(new THREE.HemisphereLight('#fff4df','#a9a0a4',2.3));const light=new THREE.DirectionalLight('#fff4e6',3);light.position.set(-3,5,6);scene.add(light);
 const rig=createCatBarista();applyCatLook(rig,look);scene.add(rig.model);rig.accessory.update(0);
 // Head tipped down with the eyes lowered, so he reads the book.
 if(rig.head){rig.head.rotation.x=.3;rig.head.traverse(o=>{if(!o.userData.blinkEye)return;for(const shine of o.children)if(shine.material?.color?.getHexString()==='ffffff'){shine.position.y-=.042;shine.position.z+=.012}})}
 for(const [name,side] of [['leftArm',-1],['rightArm',1]]){const arm=rig.limbs[name];arm.rotation.x=-1.25;arm.rotation.z=side*-.35}
 const owned=new Set(),mat=color=>{const m=new THREE.MeshStandardMaterial({color,roughness:.86});owned.add(m);return m};
 const book=new THREE.Group(),width=.3,height=.36;
 for(const side of [-1,1]){
  const half=new THREE.Group();half.rotation.y=-side*.22;book.add(half);
  const cover=new THREE.Mesh(new THREE.BoxGeometry(width,height,.022),mat('#6f8f5e'));cover.position.set(side*width/2,0,-.011);half.add(cover);
  const pages=new THREE.Mesh(new THREE.BoxGeometry(width-.03,height-.03,.03),mat('#fbf5e4'));pages.position.set(side*(width/2-.005),0,.012);half.add(pages);
  for(let i=0;i<4;i++){const line=new THREE.Mesh(new THREE.BoxGeometry(width*.6,.014,.004),mat('#d9cfb8'));line.position.set(side*width*.48,.09-i*.05,.029);half.add(line)}
 }
 const spine=new THREE.Mesh(new THREE.BoxGeometry(.034,height+.004,.03),mat('#5b7a4c'));spine.position.z=-.02;book.add(spine);
 // Pages face the cat, so the player sees the back cover, spine towards them.
 book.position.set(0,.84,.5);book.rotation.set(-.35,Math.PI,0,'YXZ');scene.add(book);
 const camera=new THREE.PerspectiveCamera(30,1,.1,20);camera.position.set(0,1.6,3.4);camera.lookAt(0,1.2,0);readingRenderer.render(scene,camera);const url=readingRenderer.domElement.toDataURL('image/png');readingCache.set(key,url);
 const geometries=new Set(),materials=new Set();scene.traverse(o=>{if(o.geometry)geometries.add(o.geometry);if(o.material)for(const m of Array.isArray(o.material)?o.material:[o.material])materials.add(m)});for(const g of geometries)g.dispose();for(const m of owned)m.dispose();for(const m of materials)if(!owned.has(m))m.dispose();return url;
}

// A Rat customer's face, for the lesson card. Same lighting as the cat portraits.
export function ratPortrait(index=0){
 const key='rat'+index;if(cache.has(key))return cache.get(key);
 renderer??=new THREE.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});renderer.setSize(128,128);renderer.setPixelRatio(1);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;
 const scene=new THREE.Scene();scene.add(new THREE.HemisphereLight('#fff4df','#a9a0a4',2.3));const light=new THREE.DirectionalLight('#fff4e6',3);light.position.set(-3,5,6);scene.add(light);
 const rig=createBusinessMouseCustomer(index);scene.add(rig.model);rig.model.rotation.y=0;
 const box=new THREE.Box3().setFromObject(rig.model),top=box.max.y,head=top-(top-box.min.y)*.22;
 const camera=new THREE.PerspectiveCamera(28,1,.1,20);camera.position.set(0,head+.15,3.2);camera.lookAt(0,head,0);renderer.render(scene,camera);const url=renderer.domElement.toDataURL('image/png');cache.set(key,url);
 rig.model.traverse(o=>{o.geometry?.dispose?.()});return url;
}
// The used mug for the clean-up lesson card: the game's own glass mug with its dirt, seen from a little above.
export function dirtyCupPortrait(){
 if(cache.has('dirty-cup'))return cache.get('dirty-cup');
 renderer??=new THREE.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});renderer.setSize(128,128);renderer.setPixelRatio(1);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;
 const scene=new THREE.Scene();scene.add(new THREE.HemisphereLight('#fff4df','#a9a0a4',2.3));const light=new THREE.DirectionalLight('#fff4e6',3);light.position.set(-3,5,6);scene.add(light);
 const cup=new THREE.Group();cup.add(createCupShell(THREE),createCupDirt(THREE));cup.rotation.y=-.5;scene.add(cup);
 const camera=new THREE.PerspectiveCamera(28,1,.01,5);camera.position.set(0,.5,.86);camera.lookAt(0,.075,0);renderer.render(scene,camera);const url=renderer.domElement.toDataURL('image/png');cache.set('dirty-cup',url);
 cup.traverse(o=>{o.geometry?.dispose?.()});return url;
}
