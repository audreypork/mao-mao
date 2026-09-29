import {createContextGuidance} from './station-guidance.js?v=per-game1';
import * as THREE from 'three';
export function createSinkCloseup({state,refresh,clearInput,focusGame}){
 const root=document.createElement('div');root.className='station-closeup coffee-3d';root.hidden=true;
 root.innerHTML='<section class="coffee-focus" role="dialog" aria-modal="true" aria-label="Wash cup"><header><button class="coffee-exit" aria-label="Return to kitchen">×</button></header><div class="coffee-scene"><canvas aria-label="Soap the sponge, scrub the cup, then plunge the cup into the water"></canvas><div class="coffee-drop" hidden></div></div></section>';
 document.body.append(root);const canvas=root.querySelector('canvas'),exit=root.querySelector('button'),ring=root.querySelector('.coffee-drop');
 const guidance=createContextGuidance(root.querySelector('.coffee-scene'));
 let active=false,renderer,scene,camera,cup,sponge,stream,bubbles,spongeSuds,soapPump,soapStream,ripples,dirtyInside,dirtyLiquid,drag=null,raf,last,plunging=false,soapTime=0,cleanTime=0;
 const home=new THREE.Vector3(-.48,.02,.48),spongeHome=new THREE.Vector3(1.52,.12,.58),rinseSpot=new THREE.Vector3(.35,-.12,.35),soapSpot=new THREE.Vector3(1.52,.22,-.20),ray=new THREE.Raycaster();
 const scrubbed=()=>state.washDetail?.marks.every(n=>n<=0);
 const project=v=>{const p=v.clone().project(camera);return{x:(p.x+1)*canvas.clientWidth/2,y:(1-p.y)*canvas.clientHeight/2}};
 function aim(e){const r=canvas.getBoundingClientRect();ray.setFromCamera(new THREE.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),camera)}
 function init(){if(renderer)return;renderer=new THREE.WebGLRenderer({canvas,antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;
  scene=new THREE.Scene();scene.background=new THREE.Color('#eadac0');camera=new THREE.PerspectiveCamera(38,1,.1,30);scene.add(new THREE.HemisphereLight('#fff5df','#677e85',3));const sun=new THREE.DirectionalLight('#fff2d6',3);sun.position.set(-3,6,4);scene.add(sun);
  const mat=(color,metalness=0,roughness=.5)=>new THREE.MeshStandardMaterial({color,metalness,roughness});const cream=mat('#fff1d6'),steel=mat('#a7bebc',.7,.25),blue=mat('#438daf'),brown=mat('#70452e',0,.24),yellow=mat('#e4c363'),green=mat('#607f60');
  function mesh(g,m,x,y,z,parent=scene){const o=new THREE.Mesh(g,m);o.position.set(x,y,z);parent.add(o);return o}
  const box=(w,h,d,m,x,y,z,p)=>mesh(new THREE.BoxGeometry(w,h,d),m,x,y,z,p);
  box(6,3,.12,mat('#e1c99e'),0,1,-1.6);box(6,.14,1,cream,0,-.07,-1.35);box(6,.14,1,cream,0,-.07,1.65);box(1.65,.14,2,cream,-2.18,-.07,.15);box(1.65,.14,2,cream,2.18,-.07,.15);
  box(2.7,.1,2,steel,0,-.90,.15);box(.09,.9,2,steel,-1.32,-.43,.15);box(.09,.9,2,steel,1.32,-.43,.15);box(2.7,.9,.09,steel,0,-.43,-.81);box(2.7,.9,.09,steel,0,-.43,1.11);
  const waterMat=mat('#369bc0',.1,.2);waterMat.transparent=true;waterMat.opacity=.55;waterMat.depthWrite=false;box(2.55,.015,1.80,waterMat,0,-.14,.15);
  const pipe=new THREE.CatmullRomCurve3([new THREE.Vector3(.35,0,-1),new THREE.Vector3(.35,.9,-1),new THREE.Vector3(.35,1.05,-.6),new THREE.Vector3(.35,.85,-.12)]);mesh(new THREE.TubeGeometry(pipe,40,.045,12,false),steel,0,0,0);mesh(new THREE.CylinderGeometry(.13,.16,.07,32),steel,.35,.04,-1);
  const streamMat=mat('#89dcf0');streamMat.transparent=true;streamMat.opacity=.6;stream=mesh(new THREE.CylinderGeometry(.025,.04,.99,16),streamMat,.35,.355,-.12);
  cup=new THREE.Group();scene.add(cup);cup.position.copy(home);const profile=[[0,0],[.27,0],[.36,.55],[.33,.58],[.29,.54],[.23,.07],[0,.07]].map(p=>new THREE.Vector2(...p));mesh(new THREE.LatheGeometry(profile,48),blue,0,0,0,cup);mesh(new THREE.TorusGeometry(.18,.055,16,32),blue,.44,.31,0,cup);
  brown.transparent=true;brown.depthWrite=false;
  dirtyInside=mesh(new THREE.LatheGeometry([[.224,.075],[.282,.535],[.314,.566]].map(p=>new THREE.Vector2(...p)),48),brown,0,0,0,cup);dirtyInside.material.side=THREE.DoubleSide;
  dirtyLiquid=mesh(new THREE.CylinderGeometry(.237,.237,.008,48),brown,0,.09,0,cup);
  const bottle=mat('#8cae9a',.05,.3);box(.29,.42,.29,bottle,1.52,.22,-.48);mesh(new THREE.CylinderGeometry(.08,.09,.12,24),cream,1.52,.48,-.48);
  soapPump=new THREE.Group();scene.add(soapPump);box(.14,.055,.32,cream,1.52,.56,-.37,soapPump);
  soapStream=mesh(new THREE.CylinderGeometry(.018,.025,.27,12),mat('#f8efc0'),1.52,.39,-.20);
  ripples=new THREE.Group();scene.add(ripples);for(let i=0;i<3;i++){const r=mesh(new THREE.TorusGeometry(.13,.006,8,40),mat('#a3e1e3'),.35,-.12,-.12,ripples);r.rotation.x=Math.PI/2}
  sponge=new THREE.Group();scene.add(sponge);box(.43,.13,.29,yellow,0,.05,0,sponge);box(.43,.035,.29,green,0,-.025,0,sponge);sponge.position.copy(spongeHome);
  spongeSuds=new THREE.Group();sponge.add(spongeSuds);for(let i=0;i<10;i++)mesh(new THREE.SphereGeometry(.04,12,10),cream,(i%3-1)*.10,.14+(i%2)*.025,(Math.floor(i/3)-1)*.06,spongeSuds);
  bubbles=new THREE.Group();cup.add(bubbles);const soap=mat('#e9fcff');soap.transparent=true;soap.opacity=.75;for(let i=0;i<20;i++){const a=i*2.4,r=.24*Math.sqrt((i+1)/20);mesh(new THREE.SphereGeometry(.045+(i%3)*.017,12,8),soap,Math.cos(a)*r,.5,Math.sin(a)*r,bubbles)}
 }
 function cancel(){const id=drag?.id;drag=null;if(id!==undefined&&canvas.hasPointerCapture(id))canvas.releasePointerCapture(id);if(sponge)sponge.position.copy(spongeHome)}
 function resetDrag(){if(cup&&drag?.object===cup)cup.position.copy(home);cancel()}
 function resize(){if(!active||!renderer)return;resetDrag();renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;const target=new THREE.Vector3(0,.02,.10);camera.position.copy(target).add(new THREE.Vector3(.05,3.3,3.3).multiplyScalar(Math.max(1,1.45/camera.aspect)));camera.lookAt(target);camera.updateProjectionMatrix()}
 window.addEventListener('resize',resize);
 function close(){guidance.hide();active=false;resetDrag();root.hidden=true;cancelAnimationFrame(raf);clearInput();focusGame()}
 exit.onclick=close;root.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close()}if(e.key==='Tab'){e.preventDefault();exit.focus()}});
 canvas.addEventListener('pointerdown',e=>{if(e.button!==0||drag||state.sinkCup!=='dirty')return;const object=scrubbed()?cup:sponge;if(plunging||soapTime>0)return;if(scrubbed()&&state.upgrades?.sink>=1)return;aim(e);if(!ray.intersectObject(object,true).length)return;e.preventDefault();const plane=new THREE.Plane().setFromNormalAndCoplanarPoint(camera.getWorldDirection(new THREE.Vector3()),object.position),hit=ray.ray.intersectPlane(plane,new THREE.Vector3());if(!hit)return;drag={id:e.pointerId,object,plane,offset:object.position.clone().sub(hit),lastX:e.clientX,lastY:e.clientY};canvas.setPointerCapture(e.pointerId)});
 canvas.addEventListener('pointermove',e=>{if(drag?.id!==e.pointerId)return;aim(e);const hit=ray.ray.intersectPlane(drag.plane,new THREE.Vector3());if(hit)drag.object.position.copy(hit).add(drag.offset);
  if(drag.object===sponge&&state.washDetail.soaped&&!scrubbed()){const distance=Math.min(25,Math.hypot(e.clientX-drag.lastX,e.clientY-drag.lastY)),at=project(cup.position.clone().add(new THREE.Vector3(0,.4,0))),sp=project(sponge.position);if(Math.hypot(sp.x-at.x,sp.y-at.y)<2*Math.max(38,canvas.clientHeight*.12)){state.washDetail.marks=state.washDetail.marks.map(n=>Math.max(0,n-distance/420));state.washRemaining=.4+state.washDetail.marks.reduce((a,b)=>a+b,0)/6*1.6;if(scrubbed())cancel()}}
  if(drag){drag.lastX=e.clientX;drag.lastY=e.clientY}
 });
 canvas.addEventListener('pointerup',e=>{if(drag?.id!==e.pointerId)return;const at=project(drag.object.position),target=project(drag.object===sponge?soapSpot:rinseSpot),near=Math.hypot(at.x-target.x,at.y-target.y)<Math.max(48,canvas.clientHeight*.11);
  if(drag.object===sponge&&!state.washDetail.soaped&&near){state.washDetail.soaped=true;soapTime=.5}
  if(drag.object===cup){plunging=near;cup.position.copy(home)}cancel()});
 canvas.addEventListener('pointercancel',resetDrag);canvas.addEventListener('lostpointercapture',()=>{if(drag)resetDrag()});window.addEventListener('blur',resetDrag);
 function frame(now){if(!active)return;const dt=Math.min(.05,(now-last)/1000);last=now;const dirty=state.sinkCup==='dirty',ready=scrubbed(),auto=(state.upgrades?.sink??0)>=1,rinsing=dirty&&ready&&(auto||plunging);
  if(soapTime>0){soapTime=Math.max(0,soapTime-dt);sponge.position.copy(soapSpot);soapPump.position.y=-Math.sin(soapTime/.5*Math.PI)*.06}else soapPump.position.y=0;
  soapStream.visible=soapTime>0;spongeSuds.visible=dirty&&!!state.washDetail?.soaped;
  if(rinsing&&!auto&&!document.hidden){state.washDetail.rinse=Math.min(1,state.washDetail.rinse+dt);state.washRemaining=.4*(1-state.washDetail.rinse);if(state.washDetail.rinse===1){state.sinkCup='clean';state.washRemaining=2;refresh()}}
  if(rinsing){const t=state.washDetail.rinse;cup.position.copy(home).lerp(new THREE.Vector3(.35,-.58,.35),Math.min(1,t*5));cup.rotation.x=-Math.min(1,t*5)*.9}
  if(state.sinkCup==='clean'){guidance.complete();cleanTime+=dt;cup.position.lerp(home,Math.min(1,dt*10));cup.rotation.x*=Math.max(0,1-dt*10);if(cleanTime>.5){close();return}}
  cup.visible=!!state.sinkCup;const residue=dirty?(state.washDetail?.marks[0]??1):0;dirtyInside.visible=dirtyLiquid.visible=residue>0;dirtyInside.material.opacity=residue;dirtyLiquid.position.y=.09+Math.sin(now*.003)*.003;
  stream.visible=true;stream.scale.x=1+Math.sin(now*.025)*.12;ripples.children.forEach((r,i)=>{const t=(now*.001+i/3)%1;r.scale.setScalar(.4+t*2);r.material.transparent=true;r.material.opacity=(1-t)*.6});
  bubbles.visible=dirty&&!!state.washDetail&&state.washDetail.marks[0]<1;bubbles.children.forEach((b,i)=>{b.position.y=.42+Math.sin(now*.003+i)*.07;b.scale.setScalar((1-(state.washDetail?.rinse??0))*(.85+Math.sin(now*.005+i)*.15))});
  const target=!state.washDetail?.soaped?soapSpot:ready?rinseSpot:cup.position.clone().add(new THREE.Vector3(0,.4,0));ring.hidden=!dirty||plunging||soapTime>0||(ready&&auto);const at=project(target);ring.style.left=at.x+'px';ring.style.top=at.y+'px';if(dirty&&!plunging&&soapTime<=0){const soaped=!!state.washDetail?.soaped;const source=ready?cup.position.clone().add(new THREE.Vector3(0,.3,0)):sponge.position;
  guidance.show(!soaped?'Drag the sponge under the soap pump.':ready?'Drag the cup into the water to rinse it.':'Drag the soapy sponge back and forth over the cup.',project(source));}else guidance.hide();renderer.render(scene,camera);raf=requestAnimationFrame(frame);
 }
 return{get active(){return active},get washing(){return active&&(!!drag||plunging)},close,open(){guidance.begin('sink');clearInput();if(state.sinkCup==='dirty'&&(!state.washDetail||state.washDetail.rinse===1))state.washDetail={marks:Array(6).fill(1),rinse:0,soaped:false};active=true;root.hidden=false;init();cup.position.copy(home);plunging=false;soapTime=0;cleanTime=0;cup.rotation.set(0,0,0);resize();exit.focus();last=performance.now();raf=requestAnimationFrame(frame)}};
}
