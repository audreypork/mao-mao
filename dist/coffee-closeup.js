import {createCupContents,visibleCup} from './cup-contents.js?v=mystery-cup1';
import {createCupShell} from './cup-model.js?v=mystery-cup1';
import {cupGlass} from './cup-glass.js?v=barista-handoff1';
import {createContextGuidance} from './station-guidance.js?v=barista-handoff1';
import * as THREE from 'three';
import {dropMatches,lockProgress} from './coffee-gestures.js?v=barista-handoff1';
import {createCloseupGlow} from './closeup-glow.js?v=glow1';
export function createCoffeeCloseup({state,refresh,clearInput,focusGame,onCoffeeSound=()=>{},stopCoffeeSounds=()=>{}}){
 const root=document.createElement('div');root.className='station-closeup coffee-3d';root.hidden=true;
 root.innerHTML='<section class="coffee-focus" tabindex="-1" role="dialog" aria-modal="true" aria-label="Coffee station"><div class="coffee-scene"><canvas aria-label="3D grinder, portafilter, tamper and espresso machine"></canvas><button class="coffee-hotspot" aria-label="Press grinder button">Grind</button><div class="coffee-drop" aria-hidden="true"></div></div></section>';
 document.body.append(root);const canvas=root.querySelector('canvas'),area=root.querySelector('.coffee-scene'),hotspot=root.querySelector('.coffee-hotspot'),drop=root.querySelector('.coffee-drop'),focusTarget=root.querySelector('section');
 const guidance=createContextGuidance(root.querySelector('.coffee-scene'));
 let renderer,scene,camera,filter,tamper,grinder,grindButton,groupHead,tampMat,glow,grounds,beans,stream,light,cupContents,active=false,raf=0,last=0,motion=null,dragging=null;
 const ray=new THREE.Raycaster(),pointer=new THREE.Vector2(),targets=[];
 // The grinder and machine sit snug either side of the tamping mat, so the close-up reads as one coffee setup.
 const GRINDER_X=.85,MACHINE_X=-.45;
 const dock=new THREE.Vector3(-1.65+GRINDER_X,.69,.43),pad=new THREE.Vector3(-.05,.19,1.0),head=new THREE.Vector3(1.48+MACHINE_X,1.16,.38);
 const homeTamper=new THREE.Vector3(.72,.14,1.12),grindButtonAt=new THREE.Vector3(-1.42+GRINDER_X,.9,.15);
 function init(){if(renderer)return;
  renderer=new THREE.WebGLRenderer({canvas,antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;
  scene=new THREE.Scene();glow=createCloseupGlow(THREE);scene.background=new THREE.Color('#eadac0');camera=new THREE.PerspectiveCamera(32,1,.1,40);camera.position.set(4.3,3.6,7.7);camera.lookAt(0,.85,0);
  scene.add(new THREE.HemisphereLight('#fff5df','#8b7360',2.7));const sun=new THREE.DirectionalLight('#fff5df',4);sun.position.set(-3,7,5);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);scene.add(sun);
  const material=(color,metalness=0,roughness=.65)=>new THREE.MeshStandardMaterial({color,metalness,roughness});
  // Same paints as the café-room machine (game.js M.red/redDark/black/cream, station-art.js steel/basin) so it reads as the same machine.
  const cream=material('#f5e9cb'),steel=material('#aab8b5',.6,.3),dark=material('#333f3b'),sage=material('#668571'),red=material('#a4463b',0,.55),redDark=material('#622e2c'),basin=material('#536b69',.35,.3),coffee=material('#503021'),wood=material('#b98257'),blue=cupGlass(THREE);
  const hopperGlass=material('#c7dcc8',.05,.24);hopperGlass.transparent=true;hopperGlass.opacity=.32;hopperGlass.depthWrite=false;
  function mesh(geometry,m,x,y,z,parent=scene){const obj=new THREE.Mesh(geometry,m);obj.position.set(x,y,z);obj.castShadow=true;obj.receiveShadow=true;parent.add(obj);return obj}
  // Soft, rounded edges on every block and disc (like the café's rounded walls) instead of hard boxes and razor-edged cylinders.
  function softBox(w,h,d,r){r=Math.min(r,w*.45,h*.45,d*.45);const b=r*.55,c=Math.max(.001,Math.min(r-b,(w-2*b)*.49,(h-2*b)*.49)),x=w/2-b,y=h/2-b,s=new THREE.Shape();
   s.moveTo(-x+c,-y);s.lineTo(x-c,-y);s.quadraticCurveTo(x,-y,x,-y+c);s.lineTo(x,y-c);s.quadraticCurveTo(x,y,x-c,y);s.lineTo(-x+c,y);s.quadraticCurveTo(-x,y,-x,y-c);s.lineTo(-x,-y+c);s.quadraticCurveTo(-x,-y,-x+c,-y);
   const g=new THREE.ExtrudeGeometry(s,{depth:Math.max(.0005,d-2*b),bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:4,curveSegments:6});g.translate(0,0,-(d-2*b)/2);g.computeVertexNormals();return g}
  function softCyl(r1,r2,h,r){r=Math.min(r,r1*.6,r2*.6,h*.45);const pts=[new THREE.Vector2(0,-h/2)],arc=(cx,cy,a0)=>{for(let i=0;i<=6;i++){const a=a0+i/6*Math.PI/2;pts.push(new THREE.Vector2(cx+Math.cos(a)*r,cy+Math.sin(a)*r))}};
   arc(r2-r,-h/2+r,-Math.PI/2);arc(r1-r,h/2-r,0);pts.push(new THREE.Vector2(0,h/2));return new THREE.LatheGeometry(pts,40)}
  const box=(w,h,d,m,x,y,z,parent,r=.07)=>mesh(softBox(w,h,d,r),m,x,y,z,parent);
  const cyl=(r1,r2,h,m,x,y,z,parent,r=.05)=>mesh(softCyl(r1,r2,h,r),m,x,y,z,parent);
  box(6.6,.16,3.4,cream,0,-.08,.2);box(6.6,.8,3.3,wood,0,-.56,.2);box(8,4,.14,material('#e1c99e'),0,1.8,-1.5);
  // Grinder: bean hopper, motor, chute, and a fork holding the basket.
  grinder=new THREE.Group();grinder.position.x=GRINDER_X;scene.add(grinder);grinder.userData.step=0;targets.push(grinder);
  box(.92,.12,.95,steel,-1.65,.06,-.03,grinder);box(.70,1.30,.65,sage,-1.65,.77,-.30,grinder);cyl(.35,.25,.56,hopperGlass,-1.65,1.67,-.30,grinder);cyl(.38,.38,.07,dark,-1.65,1.98,-.30,grinder);
  beans=new THREE.Group();grinder.add(beans);for(let i=0;i<25;i++){const a=i*2.4,r=.22*Math.sqrt((i+1)/25);const bean=mesh(new THREE.SphereGeometry(.046,10,8),coffee,-1.65+Math.cos(a)*r,1.70+(i%3)*.06,-.30+Math.sin(a)*r,beans);bean.scale.set(1.4,.7,1)}
  box(.25,.28,.38,steel,-1.65,1.02,.17,grinder);box(.25,.08,.45,dark,-1.65,.56,.38,grinder);grindButton=cyl(.105,.105,.05,cream,-1.42,.9,.05,grinder);grindButton.rotation.x=Math.PI/2;
  // Espresso machine has actual depth, a group head and a grated drip tray.
  const machine=new THREE.Group();machine.position.x=MACHINE_X;scene.add(machine);machine.userData.step=3;targets.push(machine);
  box(1.8,.16,1.4,steel,1.48,.08,-.10,machine);box(1.60,1.60,.68,red,1.48,.97,-.47,machine);cyl(.79,.79,.15,red,1.48,1.84,-.47,machine);
  box(1.45,.08,.64,redDark,1.48,.21,.28,machine);box(1.34,.035,.56,steel,1.48,.265,.28,machine);for(let i=0;i<12;i++)box(.045,.02,.48,basin,.905+i*.105,.29,.28,machine);
  groupHead=[cyl(.23,.23,.17,steel,1.48,1.35,.18,machine),box(.45,.18,.40,steel,1.48,1.45,.03,machine)];
  const gauge=cyl(.17,.17,.04,cream,1.13,1.61,-.10,machine);gauge.rotation.x=Math.PI/2;const needle=box(.025,.13,.025,dark,1.13,1.63,-.068,machine);needle.rotation.z=.5;
  const pipe=new THREE.CatmullRomCurve3([new THREE.Vector3(2.10,1.45,-.1),new THREE.Vector3(2.32,1.1,.2),new THREE.Vector3(2.28,.61,.42)]);mesh(new THREE.TubeGeometry(pipe,24,.035,10,false),steel,0,0,0,machine);
  light=mesh(new THREE.SphereGeometry(.055,16,12),material('#98bd7d'),1.88,1.57,-.10,machine);
  // Hollow cup waits below the group head.
    const cupModel=createCupShell(THREE,blue);cupContents=createCupContents(THREE);cupModel.add(cupContents);cupModel.scale.setScalar(2.2);cupModel.position.set(1.48+MACHINE_X,.27,.40);scene.add(cupModel);
  tampMat=box(.9,.035,.78,dark,pad.x,.025,pad.z);
  filter=new THREE.Group();scene.add(filter);filter.userData.step=1;targets.push(filter);
  const basketProfile=[[0,0],[.20,0],[.25,.13],[.23,.17],[.20,.15],[.17,.035],[0,.035]].map(p=>new THREE.Vector2(...p));
  mesh(new THREE.LatheGeometry(basketProfile,32),steel,0,0,0,filter);box(.16,.11,.65,dark,0,.04,.45,filter);
  grounds=cyl(.195,.195,.035,coffee,0,.11,0,filter);
  tamper=new THREE.Group();scene.add(tamper);tamper.userData.step=2;targets.push(tamper);cyl(.22,.22,.09,steel,0,0,0,tamper);cyl(.07,.08,.25,wood,0,.16,0,tamper);mesh(new THREE.SphereGeometry(.10,20,16),wood,0,.30,0,tamper);
  stream=new THREE.Group();scene.add(stream);for(let i=0;i<12;i++)mesh(new THREE.SphereGeometry(.022,8,6),coffee,-1.65+GRINDER_X+(i%3-1)*.035,.83,.40,stream);
  resize();
 }
 function resize(){if(!renderer||!active)return;cancelDrag();const r=area.getBoundingClientRect();renderer.setSize(r.width,r.height,false);camera.aspect=r.width/r.height;camera.fov=38;const target=new THREE.Vector3(.08,.82,.32),offset=new THREE.Vector3(.13,2.3,3.95);offset.multiplyScalar(Math.max(1,1.6/camera.aspect));camera.position.copy(target).add(offset);camera.lookAt(target);camera.updateProjectionMatrix()}
 window.addEventListener('resize',resize);
 const dropRadius=()=>Math.max(80,Math.min(130,canvas.clientWidth*.1));
 function cancelDrag(){const id=dragging?.id;dragging=null;if(id!==undefined&&canvas.hasPointerCapture(id))canvas.releasePointerCapture(id);canvas.style.cursor='grab';drop.hidden=true}
 function close(){stopCoffeeSounds();guidance.hide();active=false;motion=null;cancelDrag();root.hidden=true;cancelAnimationFrame(raf);clearInput();focusGame()}
 root.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close()}if(e.key==='Tab'){const buttons=[focusTarget,hotspot].filter(b=>!b.hidden&&!b.disabled);e.preventDefault();buttons[(buttons.indexOf(document.activeElement)+(e.shiftKey?-1:1)+buttons.length)%buttons.length].focus()}});
 function grind(){if(!active||motion||!state.brew?.manual||(state.brew.prep??0)!==0)return;motion={step:0,elapsed:0,duration:.75};onCoffeeSound('grind');sync()}
 hotspot.onclick=grind;
 function project(v){const r=canvas.getBoundingClientRect(),p=v.clone().project(camera);return{x:(p.x+1)*r.width/2,y:(1-p.y)*r.height/2}}
 function local(e){const r=canvas.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}}
 function aim(e){const r=canvas.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(pointer,camera)}
 function hitObject(object,e){aim(e);if(ray.intersectObject(object,true).length)return true;const p=local(e),at=project(object.position.clone().add(new THREE.Vector3(0,.12,0)));return Math.hypot(p.x-at.x,p.y-at.y)<(e.pointerType==='touch'?96:80)}
 canvas.addEventListener('pointerdown',e=>{
  if(e.button!==0||dragging||motion||!state.brew?.manual)return;const step=state.brew.prep??0;
  if(step===0){const p=local(e),at=project(grindButtonAt);aim(e);if(Math.hypot(p.x-at.x,p.y-at.y)<80||ray.intersectObject(grinder,true).length)grind();return}
  const object=step===2?tamper:filter;if(!hitObject(object,e))return;e.preventDefault();aim(e);
  const plane=new THREE.Plane().setFromNormalAndCoplanarPoint(camera.getWorldDirection(new THREE.Vector3()),object.position),hit=ray.ray.intersectPlane(plane,new THREE.Vector3());if(!hit)return;
  dragging={id:e.pointerId,step,object,plane,offset:object.position.clone().sub(hit),start:local(e),progress:0};canvas.setPointerCapture(e.pointerId);canvas.style.cursor='grabbing';sync();
 });
 canvas.addEventListener('pointermove',e=>{
  if(!dragging||dragging.id!==e.pointerId)return;e.preventDefault();const d=dragging;
  if(d.step===4){d.progress=lockProgress(d.start.x,local(e).x,canvas.clientWidth);filter.rotation.y=-.65+d.progress*(Math.PI/2+.65);if(d.progress===1){cancelDrag();motion={step:4,elapsed:0,duration:.16};onCoffeeSound('lock');sync()}return}
  aim(e);const hit=ray.ray.intersectPlane(d.plane,new THREE.Vector3());if(hit)d.object.position.copy(hit).add(d.offset);
 });
 canvas.addEventListener('pointerup',e=>{
  if(!dragging||dragging.id!==e.pointerId)return;const d=dragging,p=local(e),target=d.step===1?pad:d.step===2?pad.clone().add(new THREE.Vector3(0,.16,0)):head;
  const valid=d.step!==4&&dropMatches(p,project(target),d.start,dropRadius());
  cancelDrag();if(valid){if(d.step===2)motion={step:2,elapsed:0,duration:.28};else{state.brew.prep=d.step+1;onCoffeeSound('place')}}sync();
 });
 canvas.addEventListener('pointercancel',()=>{cancelDrag();sync()});canvas.addEventListener('lostpointercapture',()=>{if(dragging){cancelDrag();sync()}});window.addEventListener('blur',()=>{cancelDrag();if(active)sync()});canvas.addEventListener('contextmenu',e=>e.preventDefault());
 function sync(){cupContents?.setCup(visibleCup('coffee',state.brew));const b=state.brew,step=Math.min(4,b?.prep??0);hotspot.hidden=!b||!b.manual||step!==0;hotspot.disabled=!!motion;drop.hidden=true}
 function render(now){if(!active)return;cupContents.setCup(visibleCup('coffee',state.brew));const dt=Math.min(.05,(now-last)/1000);last=now;const b=state.brew,step=Math.min(5,b?.prep??0);
  if(dragging?.object!==filter){filter.position.copy(step<2?dock:step<4?pad:head);filter.rotation.y=step===4?-.65:0}
  if(dragging?.object!==tamper)tamper.position.copy(homeTamper);
  grounds.visible=step>=1;stream.visible=motion?.step===0;
  if(motion&&!document.hidden){motion.elapsed+=dt;const t=Math.min(1,motion.elapsed/motion.duration);
   if(motion.step===0){beans.rotation.y=Math.sin(t*55)*.015;stream.children.forEach((p,i)=>p.position.y=.96-((t*3+i/12)%1)*.24);grounds.visible=t>.3}
   if(motion.step===2){tamper.position.set(pad.x,pad.y+.15+Math.abs(Math.cos(t*Math.PI))*.22,pad.z);if(t>=.5&&!motion.sounded){motion.sounded=true;onCoffeeSound('tamp')}}
   if(motion.step===4)filter.rotation.y=Math.PI/2;
   if(t===1){const done=motion.step;motion=null;b.prep=done+1;if(done===4){guidance.complete();b.manual=false;b.remaining=2.5;refresh();close();return}sync()}
  }
  const at=project(grindButtonAt);hotspot.style.left=at.x+'px';hotspot.style.top=at.y+'px';
  // Glow the thing to grab; while dragging, glow where it goes (brighter once it's close enough to drop).
  let lit=[];if(b?.manual&&!motion){if(step===0)lit=[[grinder,.7]];else if(dragging&&step!==4){const spot=step===1?pad:step===2?pad.clone().add(new THREE.Vector3(0,.16,0)):head,at=project(spot),held=project(dragging.object.position);lit=[[step===1?tampMat:step===2?filter:groupHead,Math.hypot(held.x-at.x,held.y-at.y)<dropRadius()?1:.55]]}else lit=[[step===2?tamper:filter,.8]]}
  glow.update(lit,now);
  if(!motion){const source=step===0?grindButtonAt.clone():step===2?tamper.position.clone().add(new THREE.Vector3(0,.2,0)):filter.position.clone().add(new THREE.Vector3(0,.12,0));
   const texts=['Press the grinder button to grind coffee.','Drag the portafilter onto the dark tamping mat.','Drag the tamper onto the coffee grounds.','Drag the portafilter into the machine’s group head.','Drag the handle to the right to lock it in.'];
   guidance.show(texts[step],project(source));}else guidance.hide();
  renderer.render(scene,camera);raf=requestAnimationFrame(render);
 }
 return{get active(){return active},close,open(){guidance.begin('coffee');clearInput();active=true;root.hidden=false;init();resize();sync();focusTarget.focus();last=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(render)}};
}
