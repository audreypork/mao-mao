import * as THREE from 'three';
import {staffSpecies} from './staff-roles.js';
import {createCatBarista,createDogBarista} from './character-art.js?v=barista-handoff1';
import {applyCatLook,cleanLook} from './cat-customisation.js?v=barista-handoff1';

const DURATION=1800;
const ease=t=>1-Math.pow(1-t,3);
const clamp=t=>Math.max(0,Math.min(1,t));
const star='<svg viewBox="0 0 200 200" aria-hidden="true"><path d="M100 13 Q105 13 109 23 L130 64 176 71 Q188 73 180 83 L147 117 154 163 Q156 176 144 170 L100 149 56 170 Q44 176 46 163 L53 117 20 83 Q12 73 24 71 L70 64 91 23 Q95 13 100 13Z"/></svg>';

/** A contained hire celebration. The caller owns the surrounding dialog and Continue action. */
export function createHiringCelebration({parent,getLook=person=>person.look,onCheer,portrait}={}){
 if(!parent)throw new Error('A celebration parent element is required.');
 const href=new URL('./hiring-celebration.css',import.meta.url).href;
 if(![...document.querySelectorAll('link[rel="stylesheet"]')].some(link=>link.href===href)){
  const link=document.createElement('link');link.rel='stylesheet';link.href=href;document.head.append(link);
 }
 const stage=document.createElement('div');stage.className='hiring-celebration';stage.hidden=true;
 stage.innerHTML=`<div class="hiring-celebration__stars" aria-hidden="true"><span class="hiring-celebration__star hiring-celebration__star--sage">${star}</span><span class="hiring-celebration__star hiring-celebration__star--peach">${star}</span><span class="hiring-celebration__star hiring-celebration__star--butter">${star}</span><span class="hiring-celebration__spark hiring-celebration__spark--one">${star}</span><span class="hiring-celebration__spark hiring-celebration__spark--two">${star}</span></div><canvas class="hiring-celebration__canvas" aria-hidden="true"></canvas><img class="hiring-celebration__portrait" alt="" hidden><span class="hiring-celebration__cheer" aria-hidden="true">Ya!</span>`;
 stage.setAttribute('role','img');parent.append(stage);
 let canvas=stage.querySelector('canvas');const fallback=stage.querySelector('img');
 let renderer=null,scene=null,camera=null,rig=null,raf=0,active=false,disposed=false,completed=false,done=null;
 let geometries=new Set(),materials=new Set();
 function release(){
  cancelAnimationFrame(raf);raf=0;
  geometries.forEach(item=>item.dispose());materials.forEach(item=>item.dispose());geometries.clear();materials.clear();
  renderer?.renderLists.dispose();renderer?.dispose();renderer?.forceContextLoss();
  rig=null;scene=null;camera=null;renderer=null;
 }
 function stop(){active=false;done=null;release();stage.hidden=true;stage.classList.remove('is-playing','is-settled','is-reduced');fallback.hidden=true;fallback.removeAttribute('src');}
 function resize(){
  if(!active||!renderer)return;
  const rect=stage.getBoundingClientRect(),width=rect.width||300,height=rect.height||300;
  renderer.setSize(width,height,false);camera.aspect=width/height;
  camera.position.set(0,1.25,Math.max(4.8,4.5/camera.aspect));camera.lookAt(0,.92,0);camera.updateProjectionMatrix();
  renderer.render(scene,camera);
 }
 const observer=typeof ResizeObserver==='function'?new ResizeObserver(resize):null;observer?.observe(stage);
 function complete(){if(!active||completed)return;completed=true;stage.classList.add('is-settled');const callback=done;done=null;callback?.();}
 function fallbackPortrait(person){
  canvas.hidden=true;let source;try{source=typeof portrait==='function'?portrait(person):portrait}catch{}
  if(source){fallback.src=source;fallback.hidden=false;}
  // Even without a portrait, the stars and cheer remain a complete, non-blocking celebration.
 }
 function setup(person){
  renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true});renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
  renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.1;
  scene=new THREE.Scene();scene.add(new THREE.HemisphereLight('#fff4df','#a9a0a4',2.3));
  const key=new THREE.DirectionalLight('#fff4e6',3);key.position.set(-3,5,6);scene.add(key);
  const fill=new THREE.DirectionalLight('#dbe8ff',.8);fill.position.set(4,3,-2);scene.add(fill);
  camera=new THREE.PerspectiveCamera(31,1,.1,20);
  rig=staffSpecies(person)==='dog'?createDogBarista():createCatBarista();applyCatLook(rig,cleanLook(getLook(person)||{}));rig.setExpression('happy');
  // Character art shares resources with the game. Isolate everything uploaded by this renderer
  // so stopping the celebration cannot dispose materials or geometry in the main scene.
  const geometryCopies=new Map(),materialCopies=new Map();
  rig.model.traverse(mesh=>{
   if(mesh.geometry){if(!geometryCopies.has(mesh.geometry)){const copy=mesh.geometry.clone();geometryCopies.set(mesh.geometry,copy);geometries.add(copy)}mesh.geometry=geometryCopies.get(mesh.geometry)}
   if(mesh.material){const copy=source=>{if(!materialCopies.has(source)){const value=source.clone();materialCopies.set(source,value);materials.add(value)}return materialCopies.get(source)};mesh.material=Array.isArray(mesh.material)?mesh.material.map(copy):copy(mesh.material)}
  });
  // Bend the lower arm gently inward: elbow out, paw resting on the hip.
  rig.limbs.rightArm.traverse(mesh=>{const positions=mesh.geometry?.attributes.position;if(!positions)return;
   for(let i=0;i<positions.count;i++){const t=clamp(-positions.getY(i)/.39),bend=clamp((t-.4)/.6),amount=bend*bend;positions.setXYZ(i,positions.getX(i)-.13*amount,positions.getY(i)+.12*amount,positions.getZ(i)+.10*amount)}
   positions.needsUpdate=true;mesh.geometry.computeVertexNormals();
  });
  scene.add(rig.model);rig.accessory?.update(0);resize();
 }
 function pose(progress,reduced=false){
  if(!rig)return;
  const spin=ease(clamp(progress/.76)),finish=ease(clamp((progress-.48)/.38)),bounce=reduced?0:Math.sin(Math.PI*clamp(progress/.85));
  rig.model.rotation.y=reduced?0:Math.PI*2*spin;
  rig.body.position.y=bounce*.16;rig.body.rotation.z=(1-finish)*Math.sin(progress*Math.PI*4)*.07;
  rig.head.rotation.z=-.085*finish;
  rig.limbs.leftArm.rotation.set(-.25*finish,0,-.4-1.95*finish);
  rig.limbs.rightArm.rotation.set(-.13,0,.08);
  rig.tail.rotation.z=reduced?.12:Math.sin(progress*Math.PI*8)*.13;
  // Legs stay planted relative to the body; no trouser deformation or blink is needed
  // for this short happy pose, so the original rig's shared animation buffers stay untouched.
 }
 function play(person,{reducedMotion=false,onComplete}={}){
  if(disposed)return;
  stop();active=true;completed=false;done=onComplete;stage.hidden=false;
  const freshCanvas=canvas.cloneNode();canvas.replaceWith(freshCanvas);canvas=freshCanvas;canvas.hidden=false;
  stage.setAttribute('aria-label',`${person.name||'Your new teammate'} is celebrating joining the café.`);
  stage.classList.add(reducedMotion?'is-reduced':'is-playing');
  try{setup(person)}catch{release();fallbackPortrait(person)}
  pose(reducedMotion?1:0,reducedMotion);if(renderer)renderer.render(scene,camera);
  let cheered=false;const cheer=()=>{if(cheered)return;cheered=true;try{onCheer?.(person)}catch{/* Audio must never prevent the visual celebration. */}};
  if(reducedMotion){cheer();complete();return;}
  const start=performance.now();
  const draw=now=>{
   if(!active)return;const progress=clamp((now-start)/DURATION);pose(progress);if(progress>=.72)cheer();
   if(renderer)renderer.render(scene,camera);
   if(progress<1)raf=requestAnimationFrame(draw);else{raf=0;complete();}
  };
  raf=requestAnimationFrame(draw);
 }
 function dispose(){if(disposed)return;stop();disposed=true;observer?.disconnect();stage.remove();}
 return{play,stop,dispose};
}
