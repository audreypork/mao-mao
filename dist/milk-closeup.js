import {createContextGuidance} from './station-guidance.js?v=barista-handoff1';
import * as THREE from 'three';
import {addCloseupExit} from './closeup-x.js?v=x1';
import {canonicalKey} from './controls.js?v=keys2';
import {createCloseupGlow} from './closeup-glow.js?v=glow1';
import {milkCarton} from './milk-art.js?v=soft1';
import {softBox} from './soft-shapes.js?v=soft1';
import {takeFridgeMilk} from './milk.js?v=ready-milk1';
// Fridge close-up: open the door and click the milk to pick it up.
// Milk is always steamed automatically at the coffee machine, so there is no manual steaming close-up.
export function createMilkCloseup({state,refresh,clearInput,focusGame,onFridgeDoor=()=>{}}){
 const stylesheet=document.createElement('link');stylesheet.rel='stylesheet';stylesheet.href=new URL('./milk.css',import.meta.url).href;document.head.append(stylesheet);
 const root=document.createElement('div');root.className='station-closeup coffee-3d milk-closeup';root.hidden=true;
 root.innerHTML='<section class="coffee-focus" tabindex="-1" role="dialog" aria-modal="true" aria-label="Choose milk"><div class="coffee-scene"><canvas aria-label="Click the milk carton to pick it up."></canvas></div></section>';
 document.body.append(root);const canvas=root.querySelector('canvas'),area=root.querySelector('.coffee-scene'),focusTarget=root.querySelector('section');
 const exitButton=addCloseupExit(root,()=>close());
 const guidance=createContextGuidance(root.querySelector('.coffee-scene'));
 let renderer,glow,scene,camera,active=false,raf,last=0,elapsed=0,carton,door;
 const ray=new THREE.Raycaster(),pointer=new THREE.Vector2();
 function init(){if(renderer)return;renderer=new THREE.WebGLRenderer({canvas,antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.shadowMap.enabled=true;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;scene=new THREE.Scene();glow=createCloseupGlow(THREE);scene.background=new THREE.Color('#eadac0');camera=new THREE.PerspectiveCamera(38,1,.05,40);
 scene.add(new THREE.HemisphereLight('#fff6df','#8b7360',2.7));const sun=new THREE.DirectionalLight('#fff4dc',3.5);sun.position.set(-3,6,4);sun.castShadow=true;scene.add(sun);
 // Same paints as the café-room fridge (game.js buildFridge: M.cream body, M.white door, M.brass handle; station-art.js steel),
 // with soft rounded edges like the coffee and sink close-ups instead of hard boxes.
 const mat=(color,metalness=0,roughness=.65)=>new THREE.MeshStandardMaterial({color,metalness,roughness}),cream=mat('#f5e9cb'),inside=mat('#fbf3e1',0,.8),white=mat('#ffefcf'),steel=mat('#aab8b5',.25,.45),brass=mat('#cba66a',.3,.45);
 const box=(w,h,d,m,x,y,z,parent,r=.06)=>{const a=new THREE.Mesh(softBox(THREE,w,h,d,r),m);a.position.set(x,y,z);a.castShadow=true;a.receiveShadow=true;(parent??scene).add(a);return a};
 carton=milkCarton();carton.scale.setScalar(1.25);carton.position.set(0,1.075,-.2);scene.add(carton);
 const fridge=new THREE.Group();scene.add(fridge);
 // Bright, rounded fridge shell with a light inside so the interior reads clean instead of a dark box.
 box(1.9,2.5,.13,inside,0,1.3,-.7,fridge,.05);for(const x of [-.96,.96])box(.14,2.62,1,cream,x,1.3,-.2,fridge,.06);box(2.06,.14,1,cream,0,2.6,-.2,fridge,.06);box(2.06,.14,1,cream,0,.02,-.2,fridge,.06);
 for(const y of [.42,1.03,1.92])box(1.8,.045,.8,steel,0,y,-.24,fridge,.02);
 const bulb=new THREE.PointLight('#fff4dc',1.2,3.2,1.6);bulb.position.set(0,1.6,.35);fridge.add(bulb);
 door=new THREE.Group();door.position.set(-1.02,0,.36);fridge.add(door);box(2.06,2.66,.16,white,1.03,1.32,0,door,.07);box(.07,.7,.09,brass,1.82,1.4,.13,door,.03);
 }
 function resize(){if(!active||!renderer)return;const r=area.getBoundingClientRect();renderer.setSize(r.width,r.height,false);camera.aspect=r.width/r.height;const target=new THREE.Vector3(0,1.3,0),offset=new THREE.Vector3(.05,.35,4.0).multiplyScalar(Math.max(1,1.5/camera.aspect));camera.position.copy(target).add(offset);camera.lookAt(target);camera.updateProjectionMatrix();camera.updateMatrixWorld()}
 function project(v){const r=canvas.getBoundingClientRect(),p=v.clone().project(camera);return{x:(p.x+1)*r.width/2,y:(1-p.y)*r.height/2}}
 function aim(e){const r=canvas.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(pointer,camera)}
 // Generous click area: a click near the carton counts, not only exactly on it.
 function nearCarton(e){const r=canvas.getBoundingClientRect(),at=project(carton.position.clone().add(new THREE.Vector3(0,.2,0)));return Math.hypot(e.clientX-r.left-at.x,e.clientY-r.top-at.y)<(e.pointerType==='touch'?110:90)}
 function close(){if(active)onFridgeDoor('close');guidance.hide();active=false;root.hidden=true;cancelAnimationFrame(raf);clearInput();refresh();focusGame()}
 function takeMilk(){if(elapsed<.325||!takeFridgeMilk(state))return;guidance.complete();refresh();close()}
 canvas.addEventListener('pointerdown',e=>{if(!active||e.button!==0)return;aim(e);if(ray.intersectObject(carton,true).length||nearCarton(e))takeMilk()});
 window.addEventListener('resize',resize);canvas.addEventListener('contextmenu',e=>e.preventDefault());
 root.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close()}if(canonicalKey(e.key)==='f'||((e.key==='Enter'||e.key===' ')&&e.target===focusTarget)){e.preventDefault();takeMilk()}if(e.key==='Tab'){e.preventDefault();const targets=[focusTarget,exitButton];targets[(targets.indexOf(document.activeElement)+(e.shiftKey?-1:1)+targets.length)%targets.length].focus()}});
 function render(now){if(!active)return;const dt=document.hidden?0:Math.min(.05,(now-last)/1000);last=now;elapsed+=dt;
  door.rotation.y=-Math.min(1,elapsed/.325)*1.8;glow.update(elapsed<.325?[]:[[carton,.8]],now);
  // auds: the glowing carton says it all, no tooltip.
  guidance.hide();
  renderer.render(scene,camera);raf=requestAnimationFrame(render);
 }
 return{get active(){return active},close,open(type='fridge'){if(type!=='fridge')return false;clearInput();guidance.begin('fridge');onFridgeDoor('open');active=true;elapsed=0;root.hidden=false;init();resize();focusTarget.focus();last=performance.now();raf=requestAnimationFrame(render);return true}};
}
