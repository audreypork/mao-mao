import * as THREE from 'three';
import {staffSpecies} from './staff-roles.js?v=dog-staff1';
import {createCatBarista,createDogBarista} from './character-art.js?v=sad-face3';
import {applyCatLook,cleanLook} from './cat-customisation.js?v=cat-customiser9';
import {createCupShell} from './cup-model.js?v=mystery-cup1';
import {createCupContents} from './cup-contents.js?v=barista-handoff1';

const DURATION=900;
const ease=t=>1-Math.pow(1-t,3);
const clamp=t=>Math.max(0,Math.min(1,t));
const star='<svg viewBox="0 0 200 200" aria-hidden="true"><path d="M100 13 Q105 13 109 23 L130 64 176 71 Q188 73 180 83 L147 117 154 163 Q156 176 144 170 L100 149 56 170 Q44 176 46 163 L53 117 20 83 Q12 73 24 71 L70 64 91 23 Q95 13 100 13Z"/></svg>';

/** A contained hire celebration. The caller owns the surrounding dialog and Continue action. */
export function createHiringCelebration({parent,getLook=person=>person.look,getSpecies=staffSpecies,portrait,profile=false}={}){
 if(!parent)throw new Error('A celebration parent element is required.');
 const href=new URL('./hiring-celebration.css?v=dog-staff2',import.meta.url).href;
 if(![...document.querySelectorAll('link[rel="stylesheet"]')].some(link=>link.href===href)){
  const link=document.createElement('link');link.rel='stylesheet';link.href=href;document.head.append(link);
 }
 const stage=document.createElement('div');stage.className='hiring-celebration'+(profile?' staff-pose':'');stage.hidden=true;
 stage.innerHTML=`${profile?'':`<div class="hiring-celebration__stars" aria-hidden="true"><span class="hiring-celebration__star hiring-celebration__star--sage">${star}</span><span class="hiring-celebration__star hiring-celebration__star--peach">${star}</span><span class="hiring-celebration__star hiring-celebration__star--butter">${star}</span></div>`}<canvas class="hiring-celebration__canvas" aria-hidden="true"></canvas><img class="hiring-celebration__portrait" alt="" hidden>`;
 stage.setAttribute('role','img');parent.append(stage);
 let canvas=stage.querySelector('canvas');const fallback=stage.querySelector('img');
 let renderer=null,scene=null,camera=null,rig=null,cup=null,raf=0,active=false,disposed=false,completed=false,done=null;
 let geometries=new Set(),materials=new Set();
 function release(){
  cancelAnimationFrame(raf);raf=0;
  geometries.forEach(item=>item.dispose());materials.forEach(item=>item.dispose());geometries.clear();materials.clear();
  renderer?.renderLists.dispose();renderer?.dispose();renderer?.forceContextLoss();
  rig=null;cup=null;scene=null;camera=null;renderer=null;
 }
 function stop(){active=false;done=null;release();stage.hidden=true;stage.classList.remove('is-playing','is-settled','is-reduced');fallback.hidden=true;fallback.removeAttribute('src');}
 function resize(){
  if(!active||!renderer)return;
  const rect=stage.getBoundingClientRect(),width=rect.width||300,height=rect.height||300;
  renderer.setSize(width,height,false);camera.aspect=width/height;
  camera.position.set(0,1.2,Math.max(3.55,3.1/camera.aspect));camera.lookAt(0,.92,0);camera.updateProjectionMatrix();
  renderer.render(scene,camera);
 }
 const observer=typeof ResizeObserver==='function'?new ResizeObserver(resize):null;observer?.observe(stage);
 function complete(){if(!active||completed)return;completed=true;stage.classList.add('is-settled');const callback=done;done=null;callback?.();}
 function fallbackPortrait(person){
  canvas.hidden=true;let source;try{source=typeof portrait==='function'?portrait(person):portrait}catch{}
  if(source){fallback.src=source;fallback.hidden=false;}
  // Even without a portrait, the stars and cheer remain a complete, non-blocking celebration.
 }
 function setup(person,prop){
  renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true});renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
  renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.1;
  scene=new THREE.Scene();scene.add(new THREE.HemisphereLight('#fff4df','#a9a0a4',2.3));
  const key=new THREE.DirectionalLight('#fff4e6',3);key.position.set(-3,5,6);scene.add(key);
  const fill=new THREE.DirectionalLight('#dbe8ff',.8);fill.position.set(4,3,-2);scene.add(fill);
  camera=new THREE.PerspectiveCamera(31,1,.1,20);
  rig=getSpecies(person)==='dog'?createDogBarista():createCatBarista();applyCatLook(rig,cleanLook(getLook(person)||{}));rig.setExpression('happy');
  // Character art shares resources with the game. Isolate everything uploaded by this renderer
  // so stopping the celebration cannot dispose materials or geometry in the main scene.
  const geometryCopies=new Map(),materialCopies=new Map();
  rig.model.traverse(mesh=>{
   if(mesh.geometry){if(!geometryCopies.has(mesh.geometry)){const copy=mesh.geometry.clone();geometryCopies.set(mesh.geometry,copy);geometries.add(copy)}mesh.geometry=geometryCopies.get(mesh.geometry)}
   if(mesh.material){const copy=source=>{if(!materialCopies.has(source)){const value=source.clone();materialCopies.set(source,value);materials.add(value)}return materialCopies.get(source)};mesh.material=Array.isArray(mesh.material)?mesh.material.map(copy):copy(mesh.material)}
  });
  const groundGeometry=new THREE.CircleGeometry(.56,48),groundMaterial=new THREE.MeshBasicMaterial({color:prop?'#7a5236':'#b4c3a0',transparent:true,opacity:prop?.22:.35,depthWrite:false});
  geometries.add(groundGeometry);materials.add(groundMaterial);const ground=new THREE.Mesh(groundGeometry,groundMaterial);ground.rotation.x=-Math.PI/2;ground.position.y=.005;ground.scale.y=.7;scene.add(ground);
  // Welcome Polaroid (auds, Dec 11): the new hire poses holding a latte in both paws.
  if(prop){cup=new THREE.Group();const contents=createCupContents(THREE);contents.setCup(prop);cup.add(createCupShell(THREE),contents);
   cup.traverse(o=>{if(o.geometry)geometries.add(o.geometry);if(o.material)materials.add(o.material)});
   cup.scale.setScalar(1.7);cup.position.set(0,.58,.42);cup.rotation.y=-.5;rig.model.add(cup)}
  scene.add(rig.model);rig.accessory?.update(0);resize();
 }
 function pose(progress,reduced=false){
  if(!rig)return;
  const settling=ease(progress),wave=reduced?0:Math.sin(progress*Math.PI*2)*(1-progress);
  rig.model.rotation.y=profile?-.12:-.12*(1-settling);
  rig.body.position.y=0;rig.body.rotation.z=0;
  rig.head.rotation.z=-.055;
  // Rotate the intact shoulder joints gently; do not distort either arm's mesh.
  if(cup){rig.limbs.leftArm.rotation.set(-1.15,0,.32);rig.limbs.rightArm.rotation.set(-1.15,0,-.32)}
  else{rig.limbs.leftArm.rotation.set(-.12,0,-.25-wave*.18);
  rig.limbs.rightArm.rotation.set(-.08,0,.08)}
  rig.tail.rotation.z=.08;
 }
 function play(person,{reducedMotion=false,onComplete,expression='happy',idle=false,prop=null}={}){
  if(disposed)return;
  stop();active=true;completed=false;done=onComplete;stage.hidden=false;
  const freshCanvas=canvas.cloneNode();canvas.replaceWith(freshCanvas);canvas=freshCanvas;canvas.hidden=false;
  stage.setAttribute('aria-label',`${person.name||'Your new teammate'} in a full-body standing pose.`);
  stage.classList.add(reducedMotion?'is-reduced':'is-playing');
  try{setup(person,prop);rig?.setExpression(expression)}catch{release();fallbackPortrait(person)}
  pose(reducedMotion?1:0,reducedMotion);if(renderer)renderer.render(scene,camera);
  if(reducedMotion){complete();if(idle&&renderer)idleLoop();return;}
  const start=performance.now();
  const draw=now=>{
   if(!active)return;const progress=clamp((now-start)/DURATION);pose(progress);
   if(renderer)renderer.render(scene,camera);
   if(progress<1)raf=requestAnimationFrame(draw);else{raf=0;complete();}
  };
  raf=requestAnimationFrame(draw);
 }
 // Profile idle (auds, Dec 11): no breathing, nothing on the body or clothes moves.
 // A slow tail sway plus small head moves so the recruit never stares fixed in one direction.
 function idleLoop(){
  let last=performance.now();
  rig.model.rotation.y=-.5;
  const idle=createProfileIdle(rig,IDLE_STYLE);
  const draw=now=>{if(!active||!rig)return;const dt=(now-last)/1000;last=now;
   idle.update(dt);
   if(renderer)renderer.render(scene,camera);raf=requestAnimationFrame(draw)};
  raf=requestAnimationFrame(draw);
 }
 function dispose(){if(disposed)return;stop();disposed=true;observer?.disconnect();stage.remove();}
 return{play,stop,dispose};
}

const IDLE_STYLE='look';
const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
// 0 → 1 → 0 over length seconds, eased at both ends.
const pulse=(t,length)=>t<0||t>length?0:Math.sin(Math.PI*t/length)**2;

/** Profile idle for a recruit. style 'look': glances around, soft blink with each glance.
 *  style 'tilt': curious head tilt now and then, no blinking at all. Both: a slow tail sway. */
export function createProfileIdle(rig,style='look',random=Math.random){
 const head=rig.head,tail=rig.tail,ears=(rig.ears??[]).filter(Boolean),setOpen=rig.setExpression?.setOpen;
 const base={hx:head.rotation.x,hy:head.rotation.y,hz:head.rotation.z,tz:tail.rotation.z,ty:tail.rotation.y,ears:ears.map(e=>e.rotation.x)};
 // Glance targets: [yaw, pitch]. Positive yaw turns the face back toward the camera.
 const looks=[[.32,.02],[0,0],[.18,-.08],[-.08,.03],[.3,.06],[0,0]];
 let time=0,from=[0,0],to=[0,0],moveAt=1.4,move=-1,look=0,blink=-1,tilt=-1,tiltAt=2.2,tiltSide=1,flick=-1,flickAt=3+random()*3,flickEar=0;
 const BLINK=.38,MOVE=.7,TILT=2.6;
 return{update(dt){
  dt=Math.max(0,Math.min(dt,.1));time+=dt;
  // Slow, uneven sway: a happy dog at rest, never a fast wag.
  const sway=Math.sin(time*2.2)*.16+Math.sin(time*.8+1.1)*.07;
  tail.rotation.z=base.tz+sway;tail.rotation.y=base.ty+sway*.4;
  if(style==='look'){
   if(move<0&&time>=moveAt){move=0;from=to;look=(look+1)%looks.length;to=looks[look];blink=0}
   let yaw=to[0],pitch=to[1];
   if(move>=0){move+=dt;const k=smooth(move/MOVE);yaw=from[0]+(to[0]-from[0])*k;pitch=from[1]+(to[1]-from[1])*k;if(move>=MOVE){move=-1;moveAt=time+2.6+random()*2.2}}
   head.rotation.y=base.hy+yaw;head.rotation.x=base.hx+pitch;head.rotation.z=base.hz;
   if(blink>=0){blink+=dt;const p=blink/BLINK;setOpen?.(p>=1?1:1-.88*Math.sin(Math.PI*p)**1.5);if(p>=1)blink=-1}
  }else{
   if(tilt<0&&time>=tiltAt){tilt=0;tiltSide=-tiltSide}
   let k=0;if(tilt>=0){tilt+=dt;const t=tilt/TILT;k=t<.25?smooth(t/.25):t<.75?1:1-smooth((t-.75)/.25);if(tilt>=TILT){tilt=-1;tiltAt=time+2.4+random()*2}}
   head.rotation.z=base.hz+tiltSide*.17*k;head.rotation.y=base.hy+.16*k;head.rotation.x=base.hx-.04*k;
   ears.forEach((ear,i)=>{ear.rotation.x=base.ears[i]-.22*k*((i===0)===(tiltSide>0)?1:.4)});
  }
  if(style==='look'){
   if(flick<0&&time>=flickAt){flick=0;flickEar=random()<.5?0:1}
   if(flick>=0){flick+=dt;if(flick>.4){flick=-1;flickAt=time+4+random()*4}}
   ears.forEach((ear,i)=>{ear.rotation.x=base.ears[i]-(i===flickEar?pulse(flick,.4)*.3:0)});
  }
 }};
}

export function createStaffPose(options){return createHiringCelebration({...options,profile:true})}

/** The player's own cat arm, rendered once as an image, for holding the hiring phone (auds, Dec 11).
 *  Arm only (fur paw + shirt sleeve), straightened and pointing up-left; 600x600 px, transparent. */
export function renderPlayerPaw(look){
 let renderer;const geometries=new Set(),materials=new Set();
 try{
  const canvas=document.createElement('canvas');canvas.width=canvas.height=600;
  renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:true});renderer.setPixelRatio(1);renderer.setSize(600,600,false);
  renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.1;
  const scene=new THREE.Scene();scene.add(new THREE.HemisphereLight('#fff4df','#a9a0a4',2.3));const key=new THREE.DirectionalLight('#fff4e6',3);key.position.set(-3,5,6);scene.add(key);
  const rig=createCatBarista();applyCatLook(rig,cleanLook(look||{}));
  // Isolate shared character resources so disposing this renderer cannot touch the main scene.
  rig.model.traverse(mesh=>{if(mesh.geometry){mesh.geometry=mesh.geometry.clone();geometries.add(mesh.geometry)}if(mesh.material){const copy=m=>{const c=m.clone();materials.add(c);return c};mesh.material=Array.isArray(mesh.material)?mesh.material.map(copy):copy(mesh.material)}});
  const arm=rig.limbs.rightArm;arm.userData.straighten?.(1);
  const keep=new Set();arm.traverse(o=>keep.add(o));rig.model.traverse(o=>{if(o.isMesh&&!keep.has(o))o.visible=false});
  arm.rotation.set(0,0,3.14);scene.add(rig.model);rig.model.updateMatrixWorld(true);
  const centre=new THREE.Box3().setFromObject(arm).getCenter(new THREE.Vector3());
  const camera=new THREE.OrthographicCamera(-.4,.4,.4,-.4,.1,20);camera.position.set(centre.x,centre.y,centre.z+5);camera.lookAt(centre);
  renderer.render(scene,camera);return canvas.toDataURL('image/png');
 }catch{return ''}
 finally{geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());renderer?.dispose();renderer?.forceContextLoss()}
}
