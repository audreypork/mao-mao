import * as THREE from 'three';
import {needsGuidance,finishGuidance} from './station-guidance.js';
export function createSinkCloseup({state,refresh,clearInput,focusGame}){
 const root=document.createElement('div');root.className='station-closeup coffee-3d';root.hidden=true;
 root.innerHTML='<section class="coffee-focus" role="dialog" aria-modal="true" aria-label="Wash cup"><header><h2>Wash & rinse</h2><button class="coffee-exit" aria-label="Return to kitchen">×</button></header><div class="coffee-scene"><canvas aria-label="Drag sponge over cup, then cup beneath tap"></canvas><div class="coffee-drop" hidden></div></div><footer><p class="coffee-instruction" role="status"></p></footer></section>';
 document.body.append(root);const canvas=root.querySelector('canvas'),exit=root.querySelector('button'),footer=root.querySelector('footer'),message=root.querySelector('p'),ring=root.querySelector('.coffee-drop');
 let active=false,renderer,scene,camera,cup,sponge,stream,bubbles,marks=[],drag=null,raf,last,tutorial=false,underTap=false;
 const home=new THREE.Vector3(-.48,-.28,.48),spongeHome=new THREE.Vector3(1.52,.12,.58),rinseSpot=new THREE.Vector3(.35,-.28,-.12),ray=new THREE.Raycaster();
 const scrubbed=()=>state.washDetail?.marks.every(n=>n<=0);
 const project=v=>{const p=v.clone().project(camera);return{x:(p.x+1)*canvas.clientWidth/2,y:(1-p.y)*canvas.clientHeight/2}};
 function aim(e){const r=canvas.getBoundingClientRect();ray.setFromCamera(new THREE.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),camera)}
 function init(){if(renderer)return;renderer=new THREE.WebGLRenderer({canvas,antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;
  scene=new THREE.Scene();scene.background=new THREE.Color('#eadac0');camera=new THREE.PerspectiveCamera(38,1,.1,30);scene.add(new THREE.HemisphereLight('#fff5df','#677e85',3));const sun=new THREE.DirectionalLight('#fff2d6',3);sun.position.set(-3,6,4);scene.add(sun);
  const mat=(color,metalness=0,roughness=.5)=>new THREE.MeshStandardMaterial({color,metalness,roughness});const cream=mat('#fff1d6'),steel=mat('#a7bebc',.7,.25),blue=mat('#438daf'),brown=mat('#684027'),yellow=mat('#e4c363'),green=mat('#607f60');
  function mesh(g,m,x,y,z,parent=scene){const o=new THREE.Mesh(g,m);o.position.set(x,y,z);parent.add(o);return o}
  const box=(w,h,d,m,x,y,z,p)=>mesh(new THREE.BoxGeometry(w,h,d),m,x,y,z,p);
  box(6,3,.12,mat('#e1c99e'),0,1,-1.6);box(6,.14,1,cream,0,-.07,-1.35);box(6,.14,1,cream,0,-.07,1.65);box(1.65,.14,2,cream,-2.18,-.07,.15);box(1.65,.14,2,cream,2.18,-.07,.15);
  box(2.7,.1,2,steel,0,-.60,.15);box(.09,.6,2,steel,-1.32,-.28,.15);box(.09,.6,2,steel,1.32,-.28,.15);box(2.7,.6,.09,steel,0,-.28,-.81);box(2.7,.6,.09,steel,0,-.28,1.11);
  const waterMat=mat('#369bc0',.1,.2);waterMat.transparent=true;waterMat.opacity=.42;waterMat.depthWrite=false;box(2.55,.015,1.80,waterMat,0,-.38,.15);
  const pipe=new THREE.CatmullRomCurve3([new THREE.Vector3(.35,0,-1),new THREE.Vector3(.35,.9,-1),new THREE.Vector3(.35,1.05,-.6),new THREE.Vector3(.35,.85,-.12)]);mesh(new THREE.TubeGeometry(pipe,40,.045,12,false),steel,0,0,0);mesh(new THREE.CylinderGeometry(.13,.16,.07,32),steel,.35,.04,-1);
  const streamMat=mat('#89dcf0');streamMat.transparent=true;streamMat.opacity=.6;stream=mesh(new THREE.CylinderGeometry(.025,.04,1.15,16),streamMat,.35,.24,-.12);
  cup=new THREE.Group();scene.add(cup);cup.position.copy(home);const profile=[[0,0],[.27,0],[.36,.55],[.33,.58],[.29,.54],[.23,.07],[0,.07]].map(p=>new THREE.Vector2(...p));mesh(new THREE.LatheGeometry(profile,48),blue,0,0,0,cup);mesh(new THREE.TorusGeometry(.18,.055,16,32),blue,.44,.31,0,cup);
  for(let i=0;i<6;i++){const a=i*Math.PI/3;const stain=mesh(new THREE.SphereGeometry(.095,16,12),brown,Math.cos(a)*.19,.12+(i%2)*.14,Math.sin(a)*.19,cup);marks.push(stain)}
  sponge=new THREE.Group();scene.add(sponge);box(.43,.13,.29,yellow,0,.05,0,sponge);box(.43,.035,.29,green,0,-.025,0,sponge);sponge.position.copy(spongeHome);
  bubbles=new THREE.Group();cup.add(bubbles);const soap=mat('#e9fcff');soap.transparent=true;soap.opacity=.75;for(let i=0;i<20;i++){const a=i*2.4,r=.24*Math.sqrt((i+1)/20);mesh(new THREE.SphereGeometry(.045+(i%3)*.017,12,8),soap,Math.cos(a)*r,.5,Math.sin(a)*r,bubbles)}
 }
 function cancel(){const id=drag?.id;drag=null;if(id!==undefined&&canvas.hasPointerCapture(id))canvas.releasePointerCapture(id);if(sponge)sponge.position.copy(spongeHome)}
 function resetDrag(){if(drag?.object===cup)cup.position.copy(underTap?rinseSpot:home);cancel()}
 function resize(){if(!active||!renderer)return;resetDrag();renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;const target=new THREE.Vector3(0,.02,.10);camera.position.copy(target).add(new THREE.Vector3(.05,3.3,3.3).multiplyScalar(Math.max(1,1.45/camera.aspect)));camera.lookAt(target);camera.updateProjectionMatrix()}
 window.addEventListener('resize',resize);
 function close(){active=false;resetDrag();root.hidden=true;cancelAnimationFrame(raf);clearInput();focusGame()}
 exit.onclick=close;root.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close()}if(e.key==='Tab'){e.preventDefault();exit.focus()}});
 canvas.addEventListener('pointerdown',e=>{if(e.button!==0||drag||state.sinkCup!=='dirty')return;const object=scrubbed()?cup:sponge;if(scrubbed()&&state.upgrades?.sink>=1)return;aim(e);if(!ray.intersectObject(object,true).length)return;e.preventDefault();const plane=new THREE.Plane().setFromNormalAndCoplanarPoint(camera.getWorldDirection(new THREE.Vector3()),object.position),hit=ray.ray.intersectPlane(plane,new THREE.Vector3());if(!hit)return;drag={id:e.pointerId,object,plane,offset:object.position.clone().sub(hit),lastX:e.clientX,lastY:e.clientY};canvas.setPointerCapture(e.pointerId)});
 canvas.addEventListener('pointermove',e=>{if(drag?.id!==e.pointerId)return;aim(e);const hit=ray.ray.intersectPlane(drag.plane,new THREE.Vector3());if(hit)drag.object.position.copy(hit).add(drag.offset);
  if(drag.object===sponge&&!scrubbed()){const distance=Math.min(25,Math.hypot(e.clientX-drag.lastX,e.clientY-drag.lastY)),at=project(cup.position.clone().add(new THREE.Vector3(0,.4,0))),sp=project(sponge.position);if(Math.hypot(sp.x-at.x,sp.y-at.y)<Math.max(38,canvas.clientHeight*.12)){state.washDetail.marks=state.washDetail.marks.map(n=>Math.max(0,n-distance/420));state.washRemaining=.4+state.washDetail.marks.reduce((a,b)=>a+b,0)/6*1.6;if(scrubbed())cancel()}}
  if(drag){drag.lastX=e.clientX;drag.lastY=e.clientY}
 });
 canvas.addEventListener('pointerup',e=>{if(drag?.id!==e.pointerId)return;if(drag.object===cup){const at=project(cup.position),target=project(rinseSpot);underTap=Math.hypot(at.x-target.x,at.y-target.y)<Math.max(50,canvas.clientHeight*.13);cup.position.copy(underTap?rinseSpot:home)}cancel()});
 canvas.addEventListener('pointercancel',resetDrag);canvas.addEventListener('lostpointercapture',()=>{if(drag)resetDrag()});window.addEventListener('blur',resetDrag);
 function frame(now){if(!active)return;const dt=Math.min(.05,(now-last)/1000);last=now;const dirty=state.sinkCup==='dirty',ready=scrubbed(),auto=(state.upgrades?.sink??0)>=1,rinsing=dirty&&ready&&(auto||underTap&&!drag);
  if(rinsing&&!auto&&!document.hidden){state.washDetail.rinse=Math.min(1,state.washDetail.rinse+dt);state.washRemaining=.4*(1-state.washDetail.rinse);if(state.washDetail.rinse===1){state.sinkCup='clean';state.washRemaining=2;refresh()}}
  if(state.sinkCup==='clean'){finishGuidance('sink');close();return}
  cup.visible=!!state.sinkCup;marks.forEach((m,i)=>{const n=state.washDetail?.marks[i]??1;m.visible=dirty&&n>0;m.scale.set(.2+.8*n,.08+.22*n,.2+.8*n)});stream.visible=rinsing;
  bubbles.visible=dirty&&!!state.washDetail&&state.washDetail.marks[0]<1;bubbles.children.forEach((b,i)=>{b.position.y=.42+Math.sin(now*.003+i)*.07;b.scale.setScalar((1-(state.washDetail?.rinse??0))*(.85+Math.sin(now*.005+i)*.15))});
  footer.hidden=!tutorial&&dirty;message.textContent=!dirty?'Bring a dirty cup to the sink.':!ready?'Drag the sponge back and forth over the coffee stains.':auto?'Rinsing automatically…':'Drag the cup beneath the tap to rinse.';
  ring.hidden=!dirty||!ready||auto||underTap;const at=project(rinseSpot);ring.style.left=at.x+'px';ring.style.top=at.y+'px';renderer.render(scene,camera);raf=requestAnimationFrame(frame);
 }
 return{get active(){return active},get washing(){return active&&(!!drag||underTap)},close,open(){clearInput();tutorial=needsGuidance('sink');if(state.sinkCup==='dirty'&&(!state.washDetail||state.washDetail.rinse===1))state.washDetail={marks:Array(6).fill(1),rinse:0};active=true;root.hidden=false;init();cup.position.copy(home);underTap=false;resize();exit.focus();last=performance.now();raf=requestAnimationFrame(frame)}};
}
