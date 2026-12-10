import {createCupContents} from './cup-contents.js?v=mystery-cup1';
import {createCupShell} from './cup-model.js?v=mystery-cup1';
import {addIngredient} from './recipes.js?v=barista-handoff1';
import {cupGlass} from './cup-glass.js?v=barista-handoff1';
import {createContextGuidance} from './station-guidance.js?v=barista-handoff1';
import * as THREE from 'three';
import {createCloseupGlow} from './closeup-glow.js?v=glow1';
import {milkCarton,milkJug} from './milk-art.js?v=barista-handoff1';
import {milkState,milkStep,prepareMilk,canSteam,canPourMilk,takeFridgeMilk,milkCoffeeTarget} from './milk.js?v=ready-milk1';
export function createMilkCloseup({state,refresh,clearInput,focusGame,onFridgeDoor=()=>{}}){
 const stylesheet=document.createElement('link');stylesheet.rel='stylesheet';stylesheet.href=new URL('./milk.css',import.meta.url).href;document.head.append(stylesheet);
 const root=document.createElement('div');root.className='station-closeup coffee-3d milk-closeup';root.hidden=true;
 root.innerHTML='<section class="coffee-focus" tabindex="-1" role="dialog" aria-modal="true" aria-label="Milk station"><div class="coffee-scene"><button class="milk-exit" type="button">Exit fridge</button><canvas aria-label="Drag the milk carton over the jug, then hold the jug under the steam wand. Move it up and down to texture the milk. Pour steamed milk into espresso."></canvas><div class="coffee-drop" aria-hidden="true"></div><div class="milk-gauge" role="meter" aria-label="Milk temperature" aria-valuemin="20" aria-valuemax="80"><div class="milk-scale"><span></span><i></i></div><output>20°</output></div><div class="milk-fill" role="progressbar" aria-label="Milk preparation" aria-valuemin="0" aria-valuemax="100"><i></i></div><div class="milk-feedback" role="status"></div></div></section>';
 document.body.append(root);const canvas=root.querySelector('canvas'),area=root.querySelector('.coffee-scene'),focusTarget=root.querySelector('section'),ring=root.querySelector('.coffee-drop'),gauge=root.querySelector('.milk-gauge'),bar=root.querySelector('.milk-fill'),feedback=root.querySelector('.milk-feedback');
 const exitButton=root.querySelector('.milk-exit');exitButton.onclick=close;
 const guidance=createContextGuidance(root.querySelector('.coffee-scene'));
 let renderer,glow,wandMesh,cupShell,scene,camera,active=false,mode='fridge',raf,last=0,elapsed=0,drag=null,room,machine,jug,carton,cup,coffee,door,fridge,stream,steam,near=false,scalded=0,pourMotion=null;
 const ray=new THREE.Raycaster(),pointer=new THREE.Vector2(),jugHome=new THREE.Vector3(-.52,.08,.58),cartonHome=new THREE.Vector3(-1.2,.04,.12),wand=new THREE.Vector3(.95,.67,.65),pourTarget=new THREE.Vector3(.12,.76,.74);
 function init(){if(renderer)return;renderer=new THREE.WebGLRenderer({canvas,antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.shadowMap.enabled=true;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;scene=new THREE.Scene();glow=createCloseupGlow(THREE);scene.background=new THREE.Color('#eadac0');camera=new THREE.PerspectiveCamera(38,1,.05,40);
 scene.add(new THREE.HemisphereLight('#fff6df','#8b7360',2.7));const sun=new THREE.DirectionalLight('#fff4dc',3.5);sun.position.set(-3,6,4);sun.castShadow=true;scene.add(sun);
 const mat=(color,metalness=0)=>new THREE.MeshStandardMaterial({color,metalness,roughness:metalness?.25:.65}),cream=mat('#f7eed8'),steel=mat('#b8c9c7',.7),sage=mat('#668571'),dark=mat('#344c46'),red=mat('#c65c3d');
 const box=(w,h,d,m,x,y,z,parent)=>{const a=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);a.position.set(x,y,z);a.castShadow=true;a.receiveShadow=true;(parent??scene).add(a);return a};
 room=new THREE.Group();scene.add(room);box(5,.15,2.8,cream,0,-.08,.2,room);box(5,3,.12,mat('#e1c99e'),0,1.5,-1,room);
 machine=new THREE.Group();room.add(machine);box(1.5,1.5,.65,red,.48,.90,-.35,machine);box(1.6,.15,1.1,steel,.48,.08,.05,machine);box(1.4,.07,.65,dark,.48,.19,.34,machine);box(.4,.16,.38,steel,.22,1.15,.12,machine);
 for(let i=0;i<11;i++)box(.035,.02,.57,steel,-.12+i*.11,.24,.34,machine);
 const path=new THREE.CatmullRomCurve3([new THREE.Vector3(.99,1.38,-.12),new THREE.Vector3(1.2,1.2,.35),new THREE.Vector3(.95,1,.65)]);wandMesh=new THREE.Mesh(new THREE.TubeGeometry(path,30,.028,12,false),steel);machine.add(wandMesh);
 const knob=new THREE.Mesh(new THREE.CylinderGeometry(.12,.12,.08,24),dark);knob.rotation.x=Math.PI/2;knob.position.set(1.03,1.35,.02);machine.add(knob);
 jug=milkJug();room.add(jug);carton=milkCarton();carton.scale.setScalar(1.6);scene.add(carton);
 cup=new THREE.Group();room.add(cup);cup.position.set(.22,.25,.42);const shell=cupShell=createCupShell(THREE,cupGlass(THREE));shell.scale.setScalar(1.95);cup.add(shell);coffee=createCupContents(THREE);coffee.scale.setScalar(1.95);cup.add(coffee);
 stream=new THREE.Mesh(new THREE.CylinderGeometry(.017,.021,1,12),mat('#fff5dd'));scene.add(stream);stream.visible=false;
 steam=new THREE.Group();scene.add(steam);for(let i=0;i<15;i++){const p=new THREE.Mesh(new THREE.SphereGeometry(.027,10,8),new THREE.MeshBasicMaterial({color:'#fffdf3',transparent:true,opacity:.45,depthWrite:false}));steam.add(p)}
 fridge=new THREE.Group();scene.add(fridge);box(1.9,2.5,.13,cream,0,1.3,-.7,fridge);for(const x of [-.96,.96])box(.12,2.6,1,cream,x,1.3,-.2,fridge);box(2,.12,1,cream,0,2.6,-.2,fridge);box(2,.12,1,cream,0,.02,-.2,fridge);for(const y of [.6,1.3,2])box(1.8,.055,.85,steel,0,y,-.18,fridge);
 door=new THREE.Group();door.position.set(-1,0,.36);fridge.add(door);box(2.02,2.65,.15,cream,1,1.32,0,door);box(.06,.7,.1,mat('#cba66a',.6),1.8,1.4,.13,door);
 }
 function resize(){if(!active||!renderer)return;cancelDrag();const r=area.getBoundingClientRect();renderer.setSize(r.width,r.height,false);camera.aspect=r.width/r.height;const target=new THREE.Vector3(mode==='fridge'?-.18:0,mode==='fridge'?1.35:.78,.1),offset=new THREE.Vector3(.05,mode==='fridge'?.4:1.9,mode==='fridge'?4.2:3.8).multiplyScalar(Math.max(1,1.5/camera.aspect));camera.position.copy(target).add(offset);camera.lookAt(target);camera.updateProjectionMatrix();camera.updateMatrixWorld()}
 function project(v){const r=canvas.getBoundingClientRect(),p=v.clone().project(camera);return{x:(p.x+1)*r.width/2,y:(1-p.y)*r.height/2}}
 function aim(e){const r=canvas.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(pointer,camera)}
 // Generous grab area: a click near the item counts, not only exactly on it.
 function near2(e,object){const r=canvas.getBoundingClientRect(),at=project(object.position.clone().add(new THREE.Vector3(0,.2,0)));return Math.hypot(e.clientX-r.left-at.x,e.clientY-r.top-at.y)<(e.pointerType==='touch'?110:90)}
 function cancelDrag(){const id=drag?.id;drag=null;near=false;if(id!==undefined&&canvas.hasPointerCapture(id))canvas.releasePointerCapture(id)}
 function close(){if(active&&mode==='fridge')onFridgeDoor('close');guidance.hide();active=false;pourMotion=null;cancelDrag();root.hidden=true;cancelAnimationFrame(raf);clearInput();refresh();focusGame()}
 function takeMilk(){if(mode!=='fridge'||elapsed<.325||!takeFridgeMilk(state))return;guidance.complete();refresh();close()}
 canvas.addEventListener('pointerdown',e=>{if(!active||e.button!==0||drag||pourMotion)return;aim(e);if(mode==='fridge'){if(carton.visible&&(ray.intersectObject(carton,true).length||near2(e,carton)))takeMilk();return}
 const object=milkStep(state)==='fill'?carton:jug;if(!ray.intersectObject(object,true).length&&!near2(e,object))return;e.preventDefault();const plane=new THREE.Plane().setFromNormalAndCoplanarPoint(camera.getWorldDirection(new THREE.Vector3()),object.position),hit=ray.ray.intersectPlane(plane,new THREE.Vector3());if(!hit)return;drag={id:e.pointerId,object,plane,offset:object.position.clone().sub(hit)};canvas.setPointerCapture(e.pointerId)});
 canvas.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;aim(e);const hit=ray.ray.intersectPlane(drag.plane,new THREE.Vector3());if(hit)drag.object.position.copy(hit).add(drag.offset)});
 canvas.addEventListener('pointerup',()=>{if(drag&&near&&['fill','pour'].includes(milkStep(state)))pourMotion={object:drag.object,position:drag.object.position.clone(),step:milkStep(state)};cancelDrag()});
 for(const event of ['pointercancel','lostpointercapture'])canvas.addEventListener(event,()=>cancelDrag());window.addEventListener('blur',cancelDrag);window.addEventListener('resize',resize);canvas.addEventListener('contextmenu',e=>e.preventDefault());
 root.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close()}if(mode==='fridge'&&(e.key.toLowerCase()==='f'||((e.key==='Enter'||e.key===' ')&&e.target===focusTarget))){e.preventDefault();takeMilk()}if(e.key==='Tab'){e.preventDefault();const targets=mode==='fridge'?[focusTarget,exitButton]:[exitButton];targets[(targets.indexOf(document.activeElement)+(e.shiftKey?-1:1)+targets.length)%targets.length].focus()}});
 function render(now){if(!active)return;const dt=document.hidden?0:Math.min(.05,(now-last)/1000);last=now;elapsed+=dt;scalded=Math.max(0,scalded-dt);const milk=milkState(state),step=milkStep(state);room.visible=mode!=='fridge';fridge.visible=mode==='fridge';gauge.hidden=mode==='fridge'||step==='fill';bar.hidden=mode==='fridge';ring.hidden=mode==='fridge';steam.visible=false;stream.visible=false;
 if(mode==='fridge'){glow.update(elapsed<.325?[]:[[carton,.8]],now);carton.scale.setScalar(1.1);door.rotation.y=-Math.min(1,elapsed/.325)*1.8;carton.position.set(0,1.33,-.07);carton.rotation.set(0,0,0);carton.visible=true}
 else{
  carton.scale.setScalar(1.6);
  if(drag?.object!==carton&&pourMotion?.object!==carton){carton.position.copy(cartonHome);carton.rotation.set(0,0,0)}if(drag?.object!==jug&&pourMotion?.object!==jug){jug.position.copy(jugHome);jug.rotation.set(0,0,0)}
  if(pourMotion)pourMotion.object.position.copy(pourMotion.position);
  const target=step==='fill'?jugHome.clone().add(new THREE.Vector3(.1,.7,0)):step==='steam'?wand:pourTarget;
  const at=project(target),held=drag?project(drag.object.position):pourMotion?project(pourMotion.position):null;near=!!held&&Math.hypot(held.x-at.x,held.y-at.y)<(step==='steam'?120:110);
  ring.hidden=true;
  // Glow the thing to grab; while dragging, glow where it goes (brighter once it's close enough).
  {const tgt=step==='fill'?jug:step==='steam'?wandMesh:canPourMilk(state)?cupShell:null;glow.update(pourMotion?[]:[[tgt,near?1:.7]],now)}
  if(near&&step==='fill'){carton.rotation.z=-.95;drawStream(carton.position.clone().add(new THREE.Vector3(-.12,.55,0)),jugHome.clone().add(new THREE.Vector3(0,.3,0)))}
  const depth=held?THREE.MathUtils.clamp(.5+(at.y-held.y)/180,0,1):.5,steaming=near&&step==='steam';
  if(steaming){steam.visible=true;steam.children.forEach((p,i)=>{const t=(elapsed*.7+i/15)%1;p.position.set(jug.position.x+Math.sin(i*2.4+elapsed)*.10,jug.position.y+.4+t*.45,jug.position.z+Math.cos(i*2.4)*.08);p.scale.setScalar(.6+t);p.material.opacity=(1-t)*.5})}
  const pouring=near&&step==='pour'&&canPourMilk(state);if(pouring){jug.rotation.z=-.85;drawStream(jug.position.clone().add(new THREE.Vector3(-.20,.25,0)),new THREE.Vector3(.22,.54,.42))}
  const result=prepareMilk(state,dt,{filling:near&&step==='fill',steaming,depth,pouring});if(result==='scalded'){scalded=1.5;pourMotion=null;cancelDrag()}if(result==='done'){guidance.complete();refresh();close();return}if(step!==milkStep(state)){pourMotion=null;cancelDrag()}
  jug.userData.foam.visible=milk.texture>.1;jug.userData.liquid.visible=milk.amount>0;jug.userData.liquid.position.y=.05+milk.amount*.25;jug.userData.liquid.rotation.y=elapsed*(steaming?4:0);cup.visible=canPourMilk(state);const targetDrink=milkCoffeeTarget(state)?.drink??'clean';coffee.setCup(milk.poured>0?(addIngredient(targetDrink,'milk')??targetDrink):targetDrink);
  const pct=step==='fill'?milk.amount:step==='steam'?Math.min((milk.temperature-20)/40,milk.texture/.85):milk.poured;bar.querySelector('i').style.width=Math.min(100,pct*100)+'%';bar.setAttribute('aria-valuenow',String(Math.round(pct*100)));
  gauge.querySelector('i').style.bottom=((milk.temperature-20)/60*100)+'%';gauge.querySelector('output').textContent=Math.round(milk.temperature)+'°';gauge.setAttribute('aria-valuenow',String(Math.round(milk.temperature)));gauge.classList.toggle('good',steaming&&depth>=.25&&depth<=.75);gauge.classList.toggle('hot',milk.temperature>70);
 }
 if(mode==='fridge'&&elapsed<.325)guidance.hide();
 else if(mode==='fridge')guidance.show('Click the milk to pick it up.',project(carton.position.clone().add(new THREE.Vector3(0,.38,0))));
 else if(pourMotion)guidance.hide();
 else{const step=milkStep(state),source=step==='fill'?carton:jug;guidance.show(step==='fill'?'Drag the carton over the jug to fill it.':step==='steam'?'Hold the jug under the wand. Adjust its height; aim for the green temperature range.':canPourMilk(state)?'Drag the jug over your espresso to pour.':'Milk is ready. Make an espresso, then return here to pour.',project(source.position.clone().add(new THREE.Vector3(0,.35,0))))}
 feedback.textContent=scalded?'↻':mode==='milk'&&milkStep(state)==='pour'&&!canPourMilk(state)?'☕': '';renderer.render(scene,camera);raf=requestAnimationFrame(render)
 }
 function drawStream(from,to){stream.visible=true;stream.position.copy(from).add(to).multiplyScalar(.5);stream.scale.y=from.distanceTo(to);stream.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),to.clone().sub(from).normalize())}
 return{get active(){return active},close,open(type='milk'){if(type==='milk'&&(!state.milkSupply||!canSteam(state)))return false;clearInput();mode=type;exitButton.textContent=mode==='fridge'?'Exit fridge':'Back to café';guidance.begin(mode);if(mode==='fridge')onFridgeDoor('open');active=true;elapsed=0;root.hidden=false;root.querySelector('section').setAttribute('aria-label',mode==='fridge'?'Choose milk':'Steam milk');init();resize();focusTarget.focus();last=performance.now();raf=requestAnimationFrame(render);return true}};
}
