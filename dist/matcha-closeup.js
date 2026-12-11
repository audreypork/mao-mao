import {applyCanvasFont} from './fonts.js?v=fonts1';
import {createCupContents,visibleCup} from './cup-contents.js?v=mystery-cup1';
import {createCupShell} from './cup-model.js?v=mystery-cup1';
import {createSteam,animateSteam} from './drink-steam.js?v=barista-handoff1';
import {cupGlass} from './cup-glass.js?v=barista-handoff1';
import {drinkColor,isHotDrink} from './drinks.js?v=matcha-heart2';
import {createContextGuidance} from './station-guidance.js?v=barista-handoff1';
import * as THREE from 'three';
import {addCloseupExit} from './closeup-x.js?v=x1';
import {createCloseupGlow} from './closeup-glow.js?v=glow1';
import {prepareMatcha,finishMatcha} from './matcha.js?v=milk-first1';
import {roundRect,softBox,softCyl} from './soft-shapes.js?v=soft1';
export function createMatchaCloseup({state,refresh,clearInput,focusGame,onWhisk=()=>{}}){
 const root=document.createElement('div');root.className='station-closeup coffee-3d matcha-closeup';root.hidden=true;
 root.innerHTML='<section class="coffee-focus" tabindex="-1" role="dialog" aria-modal="true" aria-label="Matcha station"><div class="coffee-scene"><canvas aria-label="Matcha bowl and bamboo whisk. Drag back and forth over the bowl to whisk."></canvas><div class="coffee-drop" aria-hidden="true"></div></div><p class="coffee-instruction" role="status" hidden></p></section>';
 document.body.append(root);addCloseupExit(root,()=>close());const canvas=root.querySelector('canvas'),drop=root.querySelector('.coffee-drop'),focusTarget=root.querySelector('section'),message=root.querySelector('p');
 message.hidden=true;
 const guidance=createContextGuidance(root.querySelector('.coffee-scene'));
 let active=false,glow,renderer,scene,camera,tea,whisk,powder,cupFill,raf,last=0,drag=null,phase=0,bowlGroup,cupGroup,scoop,jug,bowlSteam,cupSteam;
 // auds (Dec 11): the bowl starts as clear water and whisks into matcha green (not yellow to green).
 const waterTea=new THREE.Color('#a9d3e3'),readyTea=new THREE.Color('#5c8c33');
 const ray=new THREE.Raycaster(),point=new THREE.Vector2(),plane=new THREE.Plane(new THREE.Vector3(0,1,0),-.37);
 function init(){if(renderer)return;renderer=new THREE.WebGLRenderer({canvas,antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;scene=new THREE.Scene();glow=createCloseupGlow(THREE);scene.background=new THREE.Color('#eadac0');camera=new THREE.PerspectiveCamera(35,1,.1,20);camera.position.set(.22,2.15,4.0);camera.lookAt(.12,.22,0);scene.add(new THREE.HemisphereLight('#fff7df','#8a9674',2.5));const light=new THREE.DirectionalLight('#fff5df',3);light.position.set(-3,6,4);light.castShadow=true;light.shadow.mapSize.set(1024,1024);scene.add(light);
  // Same paints as the café-room matcha station (station-art.js: steel tray, cream mat, sage bowl, olive tin with brass lid)
  // and the same cream counter as the coffee and sink close-ups.
  const mat=(color,metalness=0,roughness=.65)=>new THREE.MeshStandardMaterial({color,metalness,roughness});const cream=mat('#f5e9cb'),green=mat('#809c43'),olive=mat('#668571'),sage=mat('#89a08a'),brass=mat('#cba66a',.3,.45),bamboo=mat('#cfad73'),steel=mat('#aab8b5',.6,.3);
  function mesh(geometry,material,x=0,y=0,z=0,parent=scene){const m=new THREE.Mesh(geometry,material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
  const rbox=(w,h,d,m,x,y,z,r=.04)=>mesh(softBox(THREE,w,h,d,r),m,x,y,z),rcyl=(r1,r2,h,m,x,y,z,r=.02)=>mesh(softCyl(THREE,r1,r2,h,r),m,x,y,z);
  mesh(new THREE.BoxGeometry(8,.16,5),cream,0,-.1,0);mesh(new THREE.BoxGeometry(8,4,.12),mat('#e1c99e'),0,1.8,-1.4);
  // Rounded steel tray with a soft raised lip (the room station's tray) under everything.
  {const lip=roundRect(new THREE.Shape(),3.1,1.55,.16);lip.holes.push(roundRect(new THREE.Path(),2.98,1.43,.11));const g=new THREE.ExtrudeGeometry(lip,{depth:.02,bevelEnabled:true,bevelThickness:.018,bevelSize:.018,bevelSegments:4,curveSegments:10});g.rotateX(-Math.PI/2);mesh(g,steel,.2,-.005,.04)}
  rbox(3.06,.03,1.51,steel,.2,-.005,.04,.012);
  const bowl=[[.0,.05],[.32,.05],[.52,.16],[.64,.42],[.61,.44],[.55,.19],[.29,.09],[0,.09]].map(([x,y])=>new THREE.Vector2(x,y));const bowlMesh=mesh(new THREE.LatheGeometry(bowl,64),sage,-.25,.05,.16);
  tea=mesh(new THREE.CylinderGeometry(.54,.54,.008,64),new THREE.MeshStandardMaterial({color:'#a9d3e3',roughness:.25,transparent:true,opacity:.5,depthWrite:false}),-.25,.36,.16);powder=mesh(new THREE.SphereGeometry(1,24,16),green,-.25,.18,.16);powder.scale.set(.22,.08,.22);
  const tin=rcyl(.20,.20,.43,olive,-1,.25,-.4,.03);rcyl(.215,.215,.05,brass,-1,.475,-.4,.02);
  const kettleParts=[],charcoal=mat('#333f3b');
  const kettleMesh=(geometry,material,x,y,z)=>{const part=mesh(geometry,material,x,y,z);kettleParts.push(part);return part};
  kettleMesh(softCyl(THREE,.25,.28,.05,.02),charcoal,.90,.075,-.4);
  kettleMesh(softCyl(THREE,.19,.25,.39,.05),cream,.90,.29,-.4);
  kettleMesh(softCyl(THREE,.20,.20,.04,.018),charcoal,.90,.50,-.4);
  kettleMesh(new THREE.SphereGeometry(.04,16,12),charcoal,.90,.54,-.4);
  const spoutPath=new THREE.CatmullRomCurve3([new THREE.Vector3(.69,.19,-.4),new THREE.Vector3(.48,.22,-.4),new THREE.Vector3(.45,.47,-.4),new THREE.Vector3(.36,.49,-.4)]);
  kettleMesh(new THREE.TubeGeometry(spoutPath,24,.034,12,false),cream,0,0,0);
  const handlePath=new THREE.CatmullRomCurve3([new THREE.Vector3(1.08,.45,-.4),new THREE.Vector3(1.28,.43,-.4),new THREE.Vector3(1.30,.20,-.4),new THREE.Vector3(1.10,.15,-.4)]);
  kettleMesh(new THREE.TubeGeometry(handlePath,24,.035,12,false),charcoal,0,0,0);
  const displayCanvas=document.createElement('canvas');displayCanvas.width=128;displayCanvas.height=64;const ctx=displayCanvas.getContext('2d');ctx.fillStyle='#23332d';ctx.fillRect(0,0,128,64);ctx.fillStyle='#bfe8ad';applyCanvasFont(ctx,'body',40);ctx.textAlign='center';ctx.fillText('80°',64,46);
  const screen=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(displayCanvas)});
  kettleMesh(new THREE.PlaneGeometry(.16,.08),screen,.90,.31,-.163);
  kettleMesh(new THREE.SphereGeometry(.025,16,12),charcoal,.90,.20,-.153);
  // Compact milk steamer built into the matcha station.
  rbox(.28,.48,.26,cream,1.45,.29,-.30,.05);rcyl(.07,.07,.04,charcoal,1.45,.55,-.30,.015);
  const wandPath=new THREE.CatmullRomCurve3([new THREE.Vector3(1.45,.48,-.14),new THREE.Vector3(1.45,.48,.08),new THREE.Vector3(1.38,.26,.16)]);mesh(new THREE.TubeGeometry(wandPath,20,.024,12,false),steel);rcyl(.12,.09,.19,steel,1.38,.15,.16,.015);
  const cupMesh=createCupShell(THREE,cupGlass(THREE));cupMesh.scale.setScalar(1.8);cupMesh.position.set(.9,.08,.48);scene.add(cupMesh);cupFill=createCupContents(THREE);cupFill.scale.setScalar(1.8);cupFill.position.set(.9,.08,.48);scene.add(cupFill);
  whisk=new THREE.Group();scene.add(whisk);mesh(softCyl(THREE,.047,.055,.37,.02,24),bamboo,0,.45,0,whisk);
  for(let i=0;i<20;i++){const a=i/20*Math.PI*2,points=[[.04,.28],[.15,.17],[.17,.05],[.10,.02]].map(([r,y])=>new THREE.Vector3(Math.cos(a)*r,y,Math.sin(a)*r));mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),16,.008,6,false),bamboo,0,0,0,whisk)}

  function regroup(objects,position){const g=new THREE.Group();g.position.copy(position);scene.add(g);scene.updateMatrixWorld(true);objects.forEach(o=>g.attach(o));return g}
  bowlGroup=regroup([bowlMesh,tea,powder],new THREE.Vector3(-.25,.36,.16));cupGroup=regroup([cupMesh,cupFill],new THREE.Vector3(.9,.20,.48));jug=regroup(kettleParts,new THREE.Vector3(.9,.26,-.4));
  bowlSteam=createSteam(THREE,{height:.5,width:.3});bowlSteam.position.y=.06;bowlGroup.add(bowlSteam);cupSteam=createSteam(THREE);cupSteam.position.y=.18;cupGroup.add(cupSteam);
  scoop=new THREE.Group();scoop.position.set(-1,.54,-.18);scene.add(scoop);const stem=mesh(new THREE.CapsuleGeometry(.018,.29,4,12),bamboo,0,.09,0,scoop);stem.rotation.z=-.45;const spoon=mesh(new THREE.SphereGeometry(1,24,12),bamboo,.075,-.06,0,scoop);spoon.scale.set(.072,.026,.047);const load=mesh(new THREE.SphereGeometry(1,20,12),green,.075,-.038,0,scoop);load.scale.set(.050,.023,.033);scoop.userData.load=load;
  for(const obj of [cupFill,bowlSteam,cupSteam])obj.traverse(o=>o.userData.noGlow=true);
  for(const obj of [scoop,jug,whisk,bowlGroup,cupGroup])obj.userData.home=obj.position.clone();whisk.userData.home.set(-.90,.10,.48);whisk.position.copy(whisk.userData.home);
 }
 function resize(){if(!renderer)return;const r=canvas.getBoundingClientRect();renderer.setSize(r.width,r.height,false);camera.aspect=r.width/r.height;camera.zoom=Math.min(1,camera.aspect*1.15);camera.updateProjectionMatrix()}
 function expected(){const m=state.matcha;return !m?null:m.ready?(m.poured?cupGroup:bowlGroup):m.step===0?scoop:m.step===1?jug:whisk}
 function target(){const m=state.matcha;return m?.ready?(m.poured?new THREE.Vector3(.15,.12,.95):cupGroup.userData.home.clone().add(new THREE.Vector3(0,.14,0))):new THREE.Vector3(-.25,.40,.16)}
 // Give the bowl a generous pour target, shared by the hint and release check.
 function dropRadius(){return state.matcha?.ready?(state.matcha.poured?170:140):100}
 function project(p){const v=p.clone().project(camera),r=canvas.getBoundingClientRect();return{x:(v.x+1)*r.width/2,y:(1-v.y)*r.height/2}}
 function sync(){const m=state.matcha;message.textContent=!m?'Place a clean cup at this station':m.ready?(m.poured?'Drag your cup towards you to take it':'Drag the bowl to the cup'):m.step===0?'Add matcha into the bowl':m.step===1?'Pour water into bowl':m.whiskPlaced?'Whisk matcha':'Whisk matcha';powder.visible=!!m&&m.step===1;tea.visible=!!m&&m.step>=2&&!m.poured;{const t=Math.min(1,(m?.progress??0)*1.4);tea.material.color.copy(waterTea).lerp(readyTea,t);tea.material.opacity=.5+.5*t;tea.material.roughness=.25+.4*t}cupFill.setCup(visibleCup('matcha',m));scoop.userData.load.visible=!!m&&m.step===0;drop.hidden=true;if(!drag){whisk.position.copy(m?.whiskPlaced&&!m.ready?new THREE.Vector3(-.25,.32,.16):whisk.userData.home)}}
 // The whisking sound plays while the whisk is moving in the bowl and fades out shortly after it stops.
 let whiskQuiet=0;
 function whiskSound(moving){clearTimeout(whiskQuiet);onWhisk(moving);if(moving)whiskQuiet=setTimeout(()=>onWhisk(false),160)}
 function advance(amount){if(prepareMatcha(state,'whisk',amount)){if(state.matcha.ready){resetDrag();refresh()}sync()}}
 function aim(e){const r=canvas.getBoundingClientRect();point.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(point,camera)}
 function bowlPoint(e){aim(e);const p=ray.ray.intersectPlane(plane,new THREE.Vector3());return p&&Math.hypot(p.x+.25,p.z-.16)<.52?p:null}
 function resetDrag(){whiskSound(false);if(drag){drag.object.position.copy(drag.home);drag.object.rotation.set(0,0,0);drag=null}drop.classList.remove('near')}
 canvas.onpointerdown=e=>{if(drag||!active)return;const object=expected();if(!object)return;aim(e);scene.updateMatrixWorld(true);const r0=canvas.getBoundingClientRect(),at0=project(object.position);if(!ray.intersectObject(object,true).length&&Math.hypot(e.clientX-r0.left-at0.x,e.clientY-r0.top-at0.y)>(e.pointerType==='touch'?96:80))return;const stirring=object===whisk&&state.matcha.whiskPlaced;const dragPlane=new THREE.Plane().setFromNormalAndCoplanarPoint(camera.getWorldDirection(new THREE.Vector3()),object.position);const hit=ray.ray.intersectPlane(dragPlane,new THREE.Vector3());if(!hit)return;drag={id:e.pointerId,object,home:object.position.clone(),plane:dragPlane,offset:object.position.clone().sub(hit),start:{x:e.clientX,y:e.clientY},stirring,p:stirring?bowlPoint(e):null};canvas.setPointerCapture(e.pointerId)};
 canvas.onpointermove=e=>{if(!drag||drag.id!==e.pointerId)return;if(drag.stirring){const p=bowlPoint(e);if(!p){drag.p=null;return}if(drag.p){const distance=p.distanceTo(drag.p);phase+=distance*8;if(distance>.002&&!state.matcha?.ready)whiskSound(true);advance(Math.min(.035,distance*.12))}if(drag){drag.p=p;whisk.position.set(p.x,.32,p.z);whisk.rotation.z=Math.sin(phase)*.1}return}aim(e);const p=ray.ray.intersectPlane(drag.plane,new THREE.Vector3());if(p)drag.object.position.copy(p).add(drag.offset);const at=project(drag.object.position),to=project(target());const near=Math.hypot(at.x-to.x,at.y-to.y)<dropRadius();drop.classList.toggle('near',near);if(drag.object===whisk&&state.matcha?.step===2&&near){state.matcha.whiskPlaced=true;drag.stirring=true;drag.home.set(-.25,.32,.16);drag.p=bowlPoint(e);whisk.position.set(drag.p?.x??-.25,.32,drag.p?.z??.16);sync()}};
 canvas.onpointerup=e=>{if(!drag||drag.id!==e.pointerId)return;const d=drag,to=project(target()),at=project(d.object.position),valid=!d.stirring&&Math.hypot(at.x-to.x,at.y-to.y)<dropRadius()&&Math.hypot(e.clientX-d.start.x,e.clientY-d.start.y)>12;resetDrag();if(valid){const m=state.matcha;if(d.object===cupGroup&&m.milkRemaining>0)return;if(d.object===scoop)prepareMatcha(state,'scoop');else if(d.object===jug)prepareMatcha(state,'water');else if(d.object===whisk)m.whiskPlaced=true;else if(d.object===bowlGroup){prepareMatcha(state,'pour');guidance.complete();refresh();close();return}else if(d.object===cupGroup){if(state.held){message.textContent='Free your hands before taking the matcha';return}state.held=state.matcha.drink??'matcha';state.matcha=null;refresh();close();return}}sync()};
 canvas.onpointercancel=canvas.onlostpointercapture=()=>{resetDrag();if(active)sync()};
 function stop(){resetDrag();if(active)sync()}window.addEventListener('blur',stop);document.addEventListener('visibilitychange',stop);
 function close(){if(state.matcha?.poured)guidance.complete();guidance.hide();stop();active=false;root.hidden=true;cancelAnimationFrame(raf);clearInput();focusGame()}
 root.onkeydown=e=>{if(e.key==='Escape'){e.stopPropagation();close()}if(e.key==='Tab'){e.preventDefault();focusTarget.focus()}};
 function draw(now){if(!active)return;last=now;const at=project(target());drop.style.left=at.x+'px';drop.style.top=at.y+'px';const pouring=state.matcha?.ready&&!state.matcha.poured;const object=expected();
  // Glow the thing to grab; while dragging, glow where it goes (brighter once it's close enough to drop). No glow while whisking.
  const m=state.matcha;let lit=[];const goal=!m||(m.step===2&&m.whiskPlaced&&!m.ready)?null:m.ready?(m.poured?null:cupGroup):bowlGroup;if(goal){const held=drag&&!drag.stirring?project(drag.object.position):null;lit=[[goal,held&&Math.hypot(held.x-at.x,held.y-at.y)<dropRadius()?1:.7]]}glow.update(lit,now);if(object)guidance.show(message.textContent,project(object.position.clone().add(new THREE.Vector3(0,.18,0))));else guidance.hide();bowlSteam.visible=!!state.matcha&&state.matcha.step>=2&&!state.matcha.poured;cupSteam.visible=!!state.matcha?.poured&&isHotDrink(state.matcha.drink??'matcha');animateSteam(scene,now/1000);renderer.render(scene,camera);raf=requestAnimationFrame(draw)}
 new ResizeObserver(resize).observe(canvas);
 return{get active(){return active},close,open(){
  // auds (Dec 11): no "drag your cup towards you" step: a finished matcha goes straight into your paws.
  if(state.matcha?.poured){if(finishMatcha(state))refresh();return}
  guidance.begin('matcha');clearInput();active=true;root.hidden=false;init();resize();sync();focusTarget.focus();last=performance.now();raf=requestAnimationFrame(draw)}};
}
