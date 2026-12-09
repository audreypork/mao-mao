import * as THREE from 'three';
import {createCatBarista,createDogBarista} from './character-art.js?v=barista-handoff1';
import {applyCatLook,cleanLook} from './cat-customisation.js?v=barista-handoff1';
const cache=new Map();let renderer;
export function catPortrait(value,species='cat'){
 const look=cleanLook(value),key=species+JSON.stringify(look);if(cache.has(key))return cache.get(key);
 renderer??=new THREE.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});renderer.setSize(128,128);renderer.setPixelRatio(1);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;
 const scene=new THREE.Scene();scene.add(new THREE.HemisphereLight('#fff4df','#a9a0a4',2.3));const light=new THREE.DirectionalLight('#fff4e6',3);light.position.set(-3,5,6);scene.add(light);
 const rig=species==='dog'?createDogBarista():createCatBarista();applyCatLook(rig,look);scene.add(rig.model);rig.accessory.update(0);
 const camera=new THREE.PerspectiveCamera(28,1,.1,20);camera.position.set(0,1.75,3.4);camera.lookAt(0,1.35,0);renderer.render(scene,camera);const url=renderer.domElement.toDataURL('image/png');cache.set(key,url);
 const geometries=new Set(),materials=new Set();rig.model.traverse(o=>{if(o.geometry)geometries.add(o.geometry);if(o.material)for(const m of Array.isArray(o.material)?o.material:[o.material])materials.add(m)});for(const g of geometries)g.dispose();for(const m of materials)m.dispose();return url;
}
