import * as THREE from 'three';
import {createCatBarista} from './character-art.js?v=cat-customiser6';
import {applyCatLook,cleanLook} from './cat-customisation.js?v=cat-customiser7';

// The start-shift mug: the player's own cat peeks out of it (rendered once per look).
const W=300,H=200;let renderer,lastKey='';
function render(look){
 renderer??=new THREE.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});renderer.setSize(W,H);renderer.setPixelRatio(1);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;
 const scene=new THREE.Scene();scene.add(new THREE.HemisphereLight('#fff4df','#a9a0a4',2.3));const light=new THREE.DirectionalLight('#fff4e6',3);light.position.set(-3,5,6);scene.add(light);
 const rig=createCatBarista();applyCatLook(rig,look);scene.add(rig.model);rig.accessory.update(0);
 const camera=new THREE.PerspectiveCamera(26,W/H,.1,20);camera.position.set(0,1.34,2.05);camera.lookAt(0,1.33,0);
 const urls={};for(const face of ['sparkle','happy']){rig.setExpression(face);renderer.render(scene,camera);urls[face]=renderer.domElement.toDataURL('image/png')}
 rig.model.traverse(o=>{o.geometry?.dispose();for(const m of [o.material].flat())m?.dispose?.()});return urls;
}
export function setMugCat(button,value){
 const look=cleanLook(value),key=JSON.stringify(look);if(!button||key===lastKey)return;lastKey=key;
 try{const urls=render(look);button.style.setProperty('--mug-cat',`url(${urls.sparkle})`);button.style.setProperty('--mug-cat-happy',`url(${urls.happy})`)}catch(error){console.warn('Mug cat unavailable',error)}
}

// The same rising wisps as a hot drink in the café (drink-steam.js), drawn above the mug.
export function startMugSteam(button){
 const canvas=button?.querySelector('.start-mug-steam');if(!canvas)return;
 let steamRenderer;try{steamRenderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true})}catch{return}
 const w=120,h=110;steamRenderer.setPixelRatio(Math.min(devicePixelRatio,2));steamRenderer.setSize(w,h,false);
 const scene=new THREE.Scene(),scale=.42/(h*.8);
 const camera=new THREE.OrthographicCamera(-w/2*scale,w/2*scale,h*scale,0,-1,1);
 import('./drink-steam.js?v=barista-handoff1').then(({createSteam,animateSteam})=>{
  const steam=createSteam(THREE);steam.position.y=.02;scene.add(steam);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const frame=now=>{requestAnimationFrame(frame);if(!button.offsetParent||button.disabled)return;animateSteam(scene,reduced.matches?1.2:now/1000);steamRenderer.render(scene,camera)};
  requestAnimationFrame(frame);
 });
}
