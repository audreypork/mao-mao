import {cupGlass} from './cup-glass.js?v=barista-handoff1';
import {createCupDirt,createCupShell,CUP} from './cup-model.js?v=mystery-cup1';
import {createContextGuidance} from './station-guidance.js?v=barista-handoff1';
import * as THREE from 'three';
import {createCloseupGlow} from './closeup-glow.js?v=glow1';
export function createSinkCloseup({state,refresh,clearInput,focusGame}){
 const root=document.createElement('div');root.className='station-closeup coffee-3d';root.hidden=true;
 root.innerHTML='<section class="coffee-focus" tabindex="-1" role="dialog" aria-modal="true" aria-label="Wash cup"><div class="coffee-scene"><canvas aria-label="Soap the sponge, scrub the cup, then plunge the cup into the water"></canvas><div class="coffee-drop" hidden></div></div></section>';
 document.body.append(root);const canvas=root.querySelector('canvas'),focusTarget=root.querySelector('section'),ring=root.querySelector('.coffee-drop');
 const guidance=createContextGuidance(root.querySelector('.coffee-scene'));
 let active=false,renderer,scene,camera,cup,cupShell,soapBottle,water,glow,sponge,stream,bubbles,spongeSuds,soapPump,soapStream,ripples,dirtyInside,dirtyLiquid,drag=null,raf,last,plunging=false,soapTime=0,cleanTime=0;
 const home=new THREE.Vector3(-.48,.02,.48),spongeHome=new THREE.Vector3(1.49,.12,.58),rinseSpot=new THREE.Vector3(.35,-.12,.35),soapSpot=new THREE.Vector3(1.45,.22,-.20),ray=new THREE.Raycaster();
 const scrubbed=()=>state.washDetail?.marks.every(n=>n<=0);
 const project=v=>{const p=v.clone().project(camera);return{x:(p.x+1)*canvas.clientWidth/2,y:(1-p.y)*canvas.clientHeight/2}};
 function aim(e){const r=canvas.getBoundingClientRect();ray.setFromCamera(new THREE.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),camera)}
 function init(){if(renderer)return;renderer=new THREE.WebGLRenderer({canvas,antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;
  scene=new THREE.Scene();glow=createCloseupGlow(THREE);scene.background=new THREE.Color('#eadac0');camera=new THREE.PerspectiveCamera(38,1,.1,30);scene.add(new THREE.HemisphereLight('#fff5df','#677e85',3));const sun=new THREE.DirectionalLight('#fff2d6',3);sun.position.set(-3,6,4);scene.add(sun);
  const mat=(color,metalness=0,roughness=.5)=>new THREE.MeshStandardMaterial({color,metalness,roughness});// Same paints as the café-room sink (game.js M.cream, station-art.js steel/basin/sinkWater) so it reads as the same sink.
  const cream=mat('#f5e9cb'),steel=mat('#aab8b5',.6,.3),basin=mat('#536b69',.35,.3),blue=cupGlass(THREE),brown=mat('#70452e',0,.24),yellow=mat('#e4c363'),green=mat('#607f60');
  function mesh(g,m,x,y,z,parent=scene){const o=new THREE.Mesh(g,m);o.position.set(x,y,z);parent.add(o);return o}
  // Soft rounded edges (like the coffee close-up and the café's rounded walls) instead of hard boxes and razor-edged discs.
  function roundRect(s,w,h,c){const x=w/2,y=h/2;s.moveTo(-x+c,-y);s.lineTo(x-c,-y);s.quadraticCurveTo(x,-y,x,-y+c);s.lineTo(x,y-c);s.quadraticCurveTo(x,y,x-c,y);s.lineTo(-x+c,y);s.quadraticCurveTo(-x,y,-x,y-c);s.lineTo(-x,-y+c);s.quadraticCurveTo(-x,-y,-x+c,-y);return s}
  function softBox(w,h,d,r){r=Math.min(r,w*.45,h*.45,d*.45);const b=r*.55,c=Math.max(.001,Math.min(r-b,(w-2*b)*.49,(h-2*b)*.49));
   const g=new THREE.ExtrudeGeometry(roundRect(new THREE.Shape(),w-2*b,h-2*b,c),{depth:Math.max(.0005,d-2*b),bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:4,curveSegments:6});g.translate(0,0,-(d-2*b)/2);g.computeVertexNormals();return g}
  function softCyl(r1,r2,h,r){r=Math.min(r,r1*.6,r2*.6,h*.45);const pts=[new THREE.Vector2(0,-h/2)],arc=(cx,cy,a0)=>{for(let i=0;i<=6;i++){const a=a0+i/6*Math.PI/2;pts.push(new THREE.Vector2(cx+Math.cos(a)*r,cy+Math.sin(a)*r))}};
   arc(r2-r,-h/2+r,-Math.PI/2);arc(r1-r,h/2-r,0);pts.push(new THREE.Vector2(0,h/2));return new THREE.LatheGeometry(pts,40)}
  const box=(w,h,d,m,x,y,z,p,r=.06)=>mesh(r?softBox(w,h,d,r):new THREE.BoxGeometry(w,h,d),m,x,y,z,p);
  const cyl=(r1,r2,h,m,x,y,z,p,r=.04)=>mesh(softCyl(r1,r2,h,r),m,x,y,z,p);
  box(6,3,.12,mat('#e1c99e'),0,1,-1.6,undefined,0);box(6,.14,1,cream,0,-.07,-1.35,undefined,0);box(6,.14,1,cream,0,-.07,1.65,undefined,0);box(1.65,.14,2,cream,-2.005,-.07,.15,undefined,0);box(1.65,.14,2,cream,2.005,-.07,.15,undefined,0);
  box(2.36,.1,2,basin,0,-.90,.15);box(.09,.9,2,steel,-1.145,-.46,.15);box(.09,.9,2,steel,1.145,-.46,.15);box(2.36,.9,.09,steel,0,-.46,-.81);box(2.36,.9,.09,steel,0,-.46,1.11);
  {const rim=roundRect(new THREE.Shape(),2.48,2.12,.12);rim.holes.push(roundRect(new THREE.Path(),2.2,1.84,.06));const g=new THREE.ExtrudeGeometry(rim,{depth:.01,bevelEnabled:true,bevelThickness:.022,bevelSize:.022,bevelSegments:4,curveSegments:10});g.rotateX(-Math.PI/2);mesh(g,steel,0,.024,.15)}
  const waterMat=mat('#268fba',.18,.12);waterMat.transparent=true;waterMat.opacity=.48;waterMat.depthWrite=false;water=box(2.2,.015,1.80,waterMat,0,-.14,.15,undefined,0);
  const pipe=new THREE.CatmullRomCurve3([new THREE.Vector3(.35,0,-1),new THREE.Vector3(.35,.9,-1),new THREE.Vector3(.35,1.05,-.6),new THREE.Vector3(.35,.85,-.12)]);mesh(new THREE.TubeGeometry(pipe,40,.045,12,false),steel,0,0,0);cyl(.13,.16,.07,steel,.35,.04,-1);
  const streamMat=mat('#89dcf0');streamMat.transparent=true;streamMat.opacity=.6;stream=mesh(new THREE.CylinderGeometry(.025,.04,.99,16),streamMat,.35,.355,-.12);
  cup=new THREE.Group();scene.add(cup);cup.position.copy(home);const shell=cupShell=createCupShell(THREE,blue);shell.scale.setScalar(3.2);cup.add(shell);
  brown.transparent=true;brown.depthWrite=false;
  dirtyInside=createCupDirt(THREE);dirtyInside.scale.setScalar(3.2);cup.add(dirtyInside);
  dirtyLiquid=dirtyInside.userData.puddle;
  const bottle=mat('#8cae9a',.05,.3);soapBottle=[box(.29,.42,.29,bottle,1.45,.22,-.48),cyl(.08,.09,.12,cream,1.45,.48,-.48)];
  soapPump=new THREE.Group();scene.add(soapPump);soapBottle.push(soapPump);box(.14,.055,.32,cream,1.45,.56,-.37,soapPump,.025);
  soapStream=mesh(new THREE.CylinderGeometry(.018,.025,.27,12),mat('#f8efc0'),1.45,.39,-.20);
  ripples=new THREE.Group();scene.add(ripples);for(let i=0;i<3;i++){const r=mesh(new THREE.TorusGeometry(.13,.006,8,40),mat('#a3e1e3'),.35,-.12,-.12,ripples);r.rotation.x=Math.PI/2}
  sponge=new THREE.Group();scene.add(sponge);box(.43,.13,.29,yellow,0,.05,0,sponge,.05);box(.43,.035,.29,green,0,-.025,0,sponge,.015);sponge.position.copy(spongeHome);
  spongeSuds=new THREE.Group();sponge.add(spongeSuds);for(let i=0;i<10;i++)mesh(new THREE.SphereGeometry(.04,12,10),cream,(i%3-1)*.10,.14+(i%2)*.025,(Math.floor(i/3)-1)*.06,spongeSuds);
  bubbles=new THREE.Group();cup.add(bubbles);const soap=mat('#e9fcff');soap.transparent=true;soap.opacity=.75;for(let i=0;i<20;i++){const a=i*2.4,r=.24*Math.sqrt((i+1)/20);mesh(new THREE.SphereGeometry(.045+(i%3)*.017,12,8),soap,Math.cos(a)*r,.5,Math.sin(a)*r,bubbles)}
 }
 const dropRadius=()=>Math.max(80,canvas.clientHeight*.15);
 function cancel(){const id=drag?.id;drag=null;if(id!==undefined&&canvas.hasPointerCapture(id))canvas.releasePointerCapture(id);if(sponge)sponge.position.copy(spongeHome)}
 function resetDrag(){if(cup&&drag?.object===cup)cup.position.copy(home);cancel()}
 function resize(){if(!active||!renderer)return;resetDrag();renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;const target=new THREE.Vector3(.15,.02,.12);camera.position.copy(target).add(new THREE.Vector3(.05,3.1,3.1).multiplyScalar(Math.max(1,1.45/camera.aspect)));camera.lookAt(target);camera.updateProjectionMatrix()}
 window.addEventListener('resize',resize);
 function close(){guidance.hide();active=false;resetDrag();root.hidden=true;cancelAnimationFrame(raf);clearInput();focusGame()}
 root.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close()}if(e.key==='Tab'){e.preventDefault();focusTarget.focus()}});
 canvas.addEventListener('pointerdown',e=>{if(e.button!==0||drag||state.sinkCup!=='dirty')return;const object=scrubbed()?cup:sponge;if(plunging||soapTime>0)return;if(scrubbed()&&state.upgrades?.sink>=1)return;aim(e);const r0=canvas.getBoundingClientRect(),at0=project(object.position);if(!ray.intersectObject(object,true).length&&Math.hypot(e.clientX-r0.left-at0.x,e.clientY-r0.top-at0.y)>(e.pointerType==='touch'?96:80))return;e.preventDefault();const plane=new THREE.Plane().setFromNormalAndCoplanarPoint(camera.getWorldDirection(new THREE.Vector3()),object.position),hit=ray.ray.intersectPlane(plane,new THREE.Vector3());if(!hit)return;drag={id:e.pointerId,object,plane,offset:object.position.clone().sub(hit),lastX:e.clientX,lastY:e.clientY};canvas.setPointerCapture(e.pointerId)});
 canvas.addEventListener('pointermove',e=>{if(drag?.id!==e.pointerId)return;aim(e);const hit=ray.ray.intersectPlane(drag.plane,new THREE.Vector3());if(hit)drag.object.position.copy(hit).add(drag.offset);
  if(drag.object===sponge&&state.washDetail.soaped&&!scrubbed()){const distance=Math.min(25,Math.hypot(e.clientX-drag.lastX,e.clientY-drag.lastY)),at=project(cup.position.clone().add(new THREE.Vector3(0,.4,0))),sp=project(sponge.position);if(Math.hypot(sp.x-at.x,sp.y-at.y)<2*Math.max(38,canvas.clientHeight*.12)){state.washDetail.marks=state.washDetail.marks.map(n=>Math.max(0,n-distance/420));state.washRemaining=.4+state.washDetail.marks.reduce((a,b)=>a+b,0)/6*1.6;if(scrubbed())cancel()}}
  if(drag){drag.lastX=e.clientX;drag.lastY=e.clientY}
 });
 canvas.addEventListener('pointerup',e=>{if(drag?.id!==e.pointerId)return;const at=project(drag.object.position),target=project(drag.object===sponge?soapSpot:rinseSpot),near=Math.hypot(at.x-target.x,at.y-target.y)<dropRadius();
  if(drag.object===sponge&&!state.washDetail.soaped&&near){state.washDetail.soaped=true;soapTime=.5}
  if(drag.object===cup){plunging=near;cup.position.copy(home)}cancel()});
 canvas.addEventListener('pointercancel',resetDrag);canvas.addEventListener('lostpointercapture',()=>{if(drag)resetDrag()});window.addEventListener('blur',resetDrag);
 function frame(now){if(!active)return;const dt=Math.min(.05,(now-last)/1000);last=now;const dirty=state.sinkCup==='dirty',ready=scrubbed(),auto=(state.upgrades?.sink??0)>=1,rinsing=dirty&&ready&&(auto||plunging);
  if(soapTime>0){soapTime=Math.max(0,soapTime-dt);sponge.position.copy(soapSpot);soapPump.position.y=-Math.sin(soapTime/.5*Math.PI)*.06}else soapPump.position.y=0;
  soapStream.visible=soapTime>0;spongeSuds.visible=dirty&&!!state.washDetail?.soaped;
  if(rinsing&&!auto&&!document.hidden){state.washDetail.rinse=Math.min(1,state.washDetail.rinse+dt);state.washRemaining=.4*(1-state.washDetail.rinse);if(state.washDetail.rinse===1){state.sinkCup='clean';state.washRemaining=2;refresh()}}
  if(rinsing){const t=state.washDetail.rinse;cup.position.copy(home).lerp(new THREE.Vector3(.35,-.58,.35),Math.min(1,t*5));cup.rotation.x=-Math.min(1,t*5)*.9}
  if(state.sinkCup==='clean'){guidance.complete();cleanTime+=dt;cup.position.lerp(home,Math.min(1,dt*10));cup.rotation.x*=Math.max(0,1-dt*10);if(cleanTime>.5){close();return}}
  cup.visible=!!state.sinkCup;const residue=dirty?(state.washDetail?.marks[0]??1):0;dirtyInside.setResidue(residue);dirtyLiquid.position.y=CUP.base+.004+Math.sin(now*.003)*.001;
  stream.visible=true;stream.scale.x=1+Math.sin(now*.025)*.12;ripples.children.forEach((r,i)=>{const t=(now*.001+i/3)%1;r.scale.setScalar(.4+t*2);r.material.transparent=true;r.material.opacity=(1-t)*.6});
  bubbles.visible=dirty&&!!state.washDetail&&state.washDetail.marks[0]<1;bubbles.children.forEach((b,i)=>{b.position.y=.42+Math.sin(now*.003+i)*.07;b.scale.setScalar((1-(state.washDetail?.rinse??0))*(.85+Math.sin(now*.005+i)*.15))});
  const target=!state.washDetail?.soaped?soapSpot:ready?rinseSpot:cup.position.clone().add(new THREE.Vector3(0,.4,0));ring.hidden=true;const at=project(target);ring.style.left=at.x+'px';ring.style.top=at.y+'px';if(dirty&&!plunging&&soapTime<=0){const soaped=!!state.washDetail?.soaped;const source=ready?cup.position.clone().add(new THREE.Vector3(0,.3,0)):sponge.position;
  guidance.show(!soaped?'Drag the sponge under the soap pump.':ready?'Drag the cup into the water to rinse it.':'Drag the soapy sponge back and forth over the cup.',project(source));}else guidance.hide();// Glow the thing to grab; while dragging, glow where it goes (brighter once it's close enough to drop).
  let lit=[];if(dirty&&!plunging&&soapTime<=0&&!(ready&&auto)){const soaped=!!state.washDetail?.soaped,held=drag?project(drag.object.position):null,close=spot=>{const p=project(spot);return held&&Math.hypot(held.x-p.x,held.y-p.y)<dropRadius()?1:.55};
   if(!soaped)lit=drag?[[soapBottle,close(soapSpot)]]:[[sponge,.8]];else if(!ready)lit=drag?[[cupShell,.8]]:[[sponge,.8]];else lit=drag?[[water,close(rinseSpot)]]:[[cupShell,.8]]}
  glow.update(lit,now);renderer.render(scene,camera);raf=requestAnimationFrame(frame);
 }
 return{get active(){return active},get washing(){return active&&(!!drag||plunging)},close,open(){guidance.begin('sink');clearInput();if(state.sinkCup==='dirty'&&(!state.washDetail||state.washDetail.rinse===1))state.washDetail={marks:Array(6).fill(1),rinse:0,soaped:false};active=true;root.hidden=false;init();cup.position.copy(home);plunging=false;soapTime=0;cleanTime=0;cup.rotation.set(0,0,0);resize();focusTarget.focus();last=performance.now();raf=requestAnimationFrame(frame)}};
}
