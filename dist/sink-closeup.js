import {cupGlass} from './cup-glass.js?v=barista-handoff1';
import {createCupDirt,createCupShell,CUP} from './cup-model.js?v=mystery-cup1';
import {createContextGuidance} from './station-guidance.js?v=barista-handoff1';
import * as THREE from 'three';
import {createCloseupGlow} from './closeup-glow.js?v=glow1';
export function createSinkCloseup({state,refresh,clearInput,focusGame}){
 const root=document.createElement('div');root.className='station-closeup coffee-3d';root.hidden=true;
 root.innerHTML='<section class="coffee-focus" tabindex="-1" role="dialog" aria-modal="true" aria-label="Wash cup"><div class="coffee-scene"><canvas aria-label="Press the arrow on each coffee spot to scrub the cup clean"></canvas><div class="coffee-drop" hidden></div><div class="sink-key" hidden aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 19V5M6 11l6-6 6 6"/></svg></div></div></section>';
 document.body.append(root);const canvas=root.querySelector('canvas'),focusTarget=root.querySelector('section'),ring=root.querySelector('.coffee-drop'),keycap=root.querySelector('.sink-key');
 const guidance=createContextGuidance(root.querySelector('.coffee-scene'));
 let active=false,renderer,scene,camera,cup,cupShell,soapBottle,water,sinkRim,glow,sponge,stream,bubbles,spongeSuds,soapPump,soapStream,ripples,dirtyInside,dirtyLiquid,spots=[],puffs,drag=null,raf,last,plunging=false,soapTime=0,cleanTime=0,stroke=null,slipUntil=0,doneAt=0,shownSpot=-1;
 const home=new THREE.Vector3(-.15,.25,.75),spongeHome=new THREE.Vector3(1.49,.12,.58),rinseSpot=new THREE.Vector3(.35,-.12,.35),soapSpot=new THREE.Vector3(1.45,.22,-.20),ray=new THREE.Raycaster();
 const scrubbed=()=>state.washDetail?.marks.every(n=>n<=0);
 // Scrub mini game: 8 coffee spots, only the current one shows its arrow. Press it and the sponge wipes that spot off.
 const SPOTS=8,DIRS=['up','down','left','right'],KEYS={arrowup:'up',w:'up',arrowdown:'down',s:'down',arrowleft:'left',a:'left',arrowright:'right',d:'right'};
 const SPOT_AT=[[-.5,.46,.07],[.15,.33,.06],[-.25,.24,.055],[.5,.47,.05],[-.55,.3,.06],[.42,.25,.055],[-.08,.5,.045],[.08,.22,.05]];
 const randomKeys=()=>Array.from({length:SPOTS},(_,i,a)=>DIRS[Math.floor(Math.random()*4)]);
 const currentSpot=()=>state.washDetail?.marks.findIndex(n=>n>0)??-1;
 const STROKE={up:[0,.09],down:[0,-.09],left:[-.12,0],right:[.12,0]};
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
  {const rim=roundRect(new THREE.Shape(),2.48,2.12,.12);rim.holes.push(roundRect(new THREE.Path(),2.2,1.84,.06));const g=new THREE.ExtrudeGeometry(rim,{depth:.01,bevelEnabled:true,bevelThickness:.022,bevelSize:.022,bevelSegments:4,curveSegments:10});g.rotateX(-Math.PI/2);sinkRim=mesh(g,steel,0,.024,.15)}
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
  // Coffee spots on the outside of the cup, the same brown as the dirty puddle inside.
  spots=SPOT_AT.map(([a,y,r],i)=>{const g=new THREE.Group();g.rotation.y=a;cup.add(g);const m=mesh(new THREE.SphereGeometry(r,20,14),i%3===1?mat('#8a5a3c',0,.35):mat('#70452e',0,.35),0,y,.335,g);m.userData.size=new THREE.Vector3(1,i%4===3?1.6:1,.25);m.scale.copy(m.userData.size);return m});
  puffs=new THREE.Group();cup.add(puffs);for(let i=0;i<7;i++)mesh(new THREE.SphereGeometry(.022+(i%3)*.01,12,8),soap,0,0,0,puffs);puffs.visible=false;
  cup.scale.setScalar(1.3);
 }
 const dropRadius=()=>Math.max(80,canvas.clientHeight*.15);
 function cancel(){drag=null;stroke=null}
 function resetDrag(){if(cup&&drag?.object===cup)cup.position.copy(home);cancel()}
 function resize(){if(!active||!renderer)return;resetDrag();renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;const target=new THREE.Vector3(.15,.02,.12);camera.position.copy(target).add(new THREE.Vector3(.05,3.1,3.1).multiplyScalar(Math.max(1,1.45/camera.aspect)));camera.lookAt(target);camera.updateProjectionMatrix()}
 window.addEventListener('resize',resize);
 function close(){guidance.hide();active=false;resetDrag();root.hidden=true;cancelAnimationFrame(raf);clearInput();focusGame()}
 root.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close()}if(e.key==='Tab'){e.preventDefault();focusTarget.focus()}});
 function press(dir){if(!active||state.sinkCup!=='dirty'||plunging||doneAt||scrubbed())return;const now=performance.now();if(now<slipUntil)return;const d=state.washDetail,i=currentSpot();if(i<0)return;
  if(d.keys[i]!==dir){slipUntil=now+350;keycap.classList.remove('miss');void keycap.offsetWidth;keycap.classList.add('miss');stroke={dir,at:now,spot:i,miss:true};return}
  d.marks=d.marks.map((n,k)=>k===i?0:n);state.washRemaining=.4+d.marks.reduce((a,b)=>a+b,0)/SPOTS*1.6;stroke={dir,at:now,spot:i};
  cup.updateMatrixWorld(true);puffs.position.copy(cup.worldToLocal(spots[i].getWorldPosition(new THREE.Vector3())));puffs.userData.at=now;
  if(scrubbed())doneAt=now}
 root.addEventListener('keydown',e=>{const dir=KEYS[e.key.toLowerCase()];if(!dir)return;e.preventDefault();if(!e.repeat)press(dir)});
 function frame(now){if(!active)return;const dt=Math.min(.05,(now-last)/1000);last=now;const dirty=state.sinkCup==='dirty',ready=scrubbed(),auto=(state.upgrades?.sink??0)>=1;
  if(dirty&&ready&&!plunging&&(!doneAt||now-doneAt>280)){plunging=true;doneAt=0}
  const rinsing=dirty&&ready&&plunging;
  soapPump.position.y=0;soapStream.visible=false;spongeSuds.visible=dirty;
  if(rinsing&&!document.hidden){state.washDetail.rinse=Math.min(1,state.washDetail.rinse+dt*(auto?1.6:1));state.washRemaining=.4*(1-state.washDetail.rinse);if(state.washDetail.rinse===1){state.sinkCup='clean';state.washRemaining=2;refresh()}}
  if(rinsing){const t=state.washDetail.rinse;cup.position.copy(home).lerp(new THREE.Vector3(.35,-.58,.35),Math.min(1,t*4));cup.rotation.set(-Math.min(1,t*4)*.9,-.2,0)}
  else if(state.sinkCup!=='clean'){cup.position.copy(home);cup.rotation.set(-.2,-.2,0)}
  if(state.sinkCup==='clean'){guidance.complete();cleanTime+=dt;cup.position.lerp(home,Math.min(1,dt*10));cup.rotation.x*=Math.max(0,1-dt*10);if(cleanTime>.5){close();return}}
  cup.visible=!!state.sinkCup;const marks=state.washDetail?.marks??[],left=dirty?marks.filter(n=>n>0).length/SPOTS:0;dirtyInside.setResidue(left);dirtyLiquid.position.y=CUP.base+.004+Math.sin(now*.003)*.001;
  // Spots: cleared ones shrink away; the active one breathes a little so the eye finds it.
  const i=dirty&&!rinsing?currentSpot():-1;
  spots.forEach((m,k)=>{const gone=dirty?!(marks[k]>0):true,just=stroke&&!stroke.miss&&stroke.spot===k?Math.min(1,(now-stroke.at)/180):1;const f=gone?Math.max(0,1-just):k===i?1+Math.sin(now*.012)*.08:1;m.visible=f>.01;m.scale.copy(m.userData.size).multiplyScalar(f)});
  // Suds puff where a spot was just wiped.
  const pt=puffs.userData.at?(now-puffs.userData.at)/450:1;puffs.visible=pt<1;if(puffs.visible)puffs.children.forEach((b,k)=>{const a=k*2.4;b.position.set(Math.cos(a)*(.03+pt*.09),Math.sin(a)*(.03+pt*.07)+pt*.05,.04);b.scale.setScalar(Math.sin(Math.min(1,pt*1.4)*Math.PI)*1.2+.01)});
  // Sponge hovers by the active spot and swipes in the pressed direction; a wrong key makes it slip.
  if(i>=0||stroke){const k=i>=0?i:stroke.spot,at=spots[k].getWorldPosition(new THREE.Vector3()),st=stroke?Math.min(1,(now-stroke.at)/(stroke.miss?350:180)):1,[sx,sy]=stroke?STROKE[stroke.dir]:[0,0];
   const swipe=stroke&&st<1?(stroke.miss?Math.sin(st*Math.PI*3)*.5:Math.sin(st*Math.PI)):0;const want=at.clone().add(new THREE.Vector3(.3+sx*swipe,-.02+sy*swipe,.2));
   sponge.position.lerp(want,Math.min(1,dt*(stroke&&st<1?30:12)));sponge.rotation.set(.25,-.2,stroke?.miss&&st<1?Math.sin(st*Math.PI*4)*.3-1.05:-1.05);if(st>=1&&i<0)stroke=null}
  else{sponge.position.lerp(spongeHome,Math.min(1,dt*8));sponge.rotation.x*=.85;sponge.rotation.y*=.85;sponge.rotation.z*=.85}
  stream.visible=true;stream.scale.x=1+Math.sin(now*.025)*.12;ripples.children.forEach((r,k)=>{const t=(now*.001+k/3)%1;r.scale.setScalar(.4+t*2);r.material.transparent=true;r.material.opacity=(1-t)*.6});
  bubbles.visible=dirty&&!!state.washDetail&&left<1;bubbles.children.forEach((b,k)=>{b.position.y=.42+Math.sin(now*.003+k)*.07;b.scale.setScalar((1-(state.washDetail?.rinse??0))*(rinsing?1:.55)*(.85+Math.sin(now*.005+k)*.15))});
  ring.hidden=true;
  // One keycap at a time, sitting just above the active spot.
  keycap.hidden=i<0;if(i>=0){const p=project(spots[i].getWorldPosition(new THREE.Vector3()));keycap.style.left=p.x+'px';keycap.style.top=(p.y-62)+'px';const dir=state.washDetail.keys[i];if(keycap.dataset.dir!==dir||shownSpot!==i){keycap.dataset.dir=dir;shownSpot=i;keycap.classList.remove('pop','miss');void keycap.offsetWidth;keycap.classList.add('pop')}}
  if(i===0&&dirty)guidance.show('Press the arrow keys to scrub off each spot',{x:project(spots[0].getWorldPosition(new THREE.Vector3())).x,y:project(spots[0].getWorldPosition(new THREE.Vector3())).y-80});else guidance.hide();
  glow.update([],now);renderer.render(scene,camera);raf=requestAnimationFrame(frame);
 }
 return{get active(){return active},get washing(){return active&&(plunging||(!!stroke&&performance.now()-stroke.at<300))},close,open(){guidance.begin('sink');clearInput();if(state.sinkCup==='dirty'&&(!state.washDetail||state.washDetail.rinse===1||state.washDetail.marks?.length!==SPOTS))state.washDetail={marks:Array(SPOTS).fill(1),keys:randomKeys(),rinse:0,soaped:true};if(state.washDetail&&!Array.isArray(state.washDetail.keys))state.washDetail.keys=randomKeys();active=true;root.hidden=false;init();cup.position.copy(home);plunging=false;soapTime=0;cleanTime=0;stroke=null;slipUntil=0;doneAt=0;shownSpot=-1;sponge.position.copy(spongeHome);cup.rotation.set(-.2,-.2,0);resize();focusTarget.focus();last=performance.now();raf=requestAnimationFrame(frame)}};
}
