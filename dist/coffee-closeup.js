import {createCupContents,visibleCup} from './cup-contents.js?v=mystery-cup1';
import {createCupShell} from './cup-model.js?v=mystery-cup1';
import {cupGlass} from './cup-glass.js?v=barista-handoff1';
import {createContextGuidance} from './station-guidance.js?v=barista-handoff1';
import * as THREE from 'three';
import {lockProgress,BEATS,BEAT_MIN,BEAT_LIMIT,beatLevel,inSweetSpot,beatResult,beatWord,shotQuality} from './coffee-gestures.js?v=sweet-spot1';
import {addCloseupExit} from './closeup-x.js?v=x1';
import {createCloseupGlow} from './closeup-glow.js?v=glow1';
export function createCoffeeCloseup({state,refresh,clearInput,focusGame,onCoffeeSound=()=>{},stopCoffeeSounds=()=>{},onPerfectShot=()=>{}}){
 const root=document.createElement('div');root.className='station-closeup coffee-3d';root.hidden=true;
 root.innerHTML='<section class="coffee-focus" tabindex="-1" role="dialog" aria-modal="true" aria-label="Coffee station"><div class="coffee-scene"><canvas aria-label="3D grinder, portafilter, tamper and espresso machine"></canvas><button class="coffee-hotspot" aria-label="Press grinder button">Grind</button><div class="coffee-drop" aria-hidden="true"></div><div class="coffee-beat" role="status" hidden></div></div></section>';
 document.body.append(root);addCloseupExit(root,()=>close());const canvas=root.querySelector('canvas'),area=root.querySelector('.coffee-scene'),hotspot=root.querySelector('.coffee-hotspot'),drop=root.querySelector('.coffee-drop'),beatPill=root.querySelector('.coffee-beat'),focusTarget=root.querySelector('section');
 const guidance=createContextGuidance(root.querySelector('.coffee-scene'));
 let renderer,scene,camera,filter,tamper,grinder,grindButton,groupHead,tampMat,glow,grounds,beans,stream,pour,needle,grindNeedle,cupModel,cupShell,machineGroup,light,cupContents,active=false,raf=0,last=0,motion=null,hold=null,result=null;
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
  const zoneRed=material('#c0574a'),zoneYellow=material('#e8bd57'),zoneGreen=material('#6f9a62');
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
  box(.25,.28,.38,steel,-1.65,1.02,.17,grinder);box(.25,.08,.45,dark,-1.65,.56,.38,grinder);grindButton=cyl(.105,.105,.05,cream,-1.42,.9,.05,grinder);grindButton.rotation.x=Math.PI/2;grindNeedle=zonedDial(grinder,'grind',-1.415,1.215,.05,.11);
  // Espresso machine has actual depth, a group head and a grated drip tray.
  const machine=machineGroup=new THREE.Group();machine.position.x=MACHINE_X;scene.add(machine);machine.userData.step=3;targets.push(machine);
  box(1.8,.16,1.4,steel,1.48,.08,-.10,machine);box(1.60,1.60,.68,red,1.48,.97,-.47,machine);cyl(.79,.79,.15,red,1.48,1.84,-.47,machine);
  box(1.45,.08,.64,redDark,1.48,.21,.28,machine);box(1.34,.035,.56,steel,1.48,.265,.28,machine);for(let i=0;i<12;i++)box(.045,.02,.48,basin,.905+i*.105,.29,.28,machine);
  groupHead=[cyl(.23,.23,.17,steel,1.48,1.35,.18,machine),box(.45,.18,.40,steel,1.48,1.45,.03,machine)];
  // Dials: a needle hangs down and sweeps left to right while you hold; red, then yellow, then the green sweet spot.
  function zonedDial(parent,beat,x,y,z,r){const face=cyl(r,r,.04,cream,x,y,z-.02,parent);face.rotation.x=Math.PI/2;const dial=new THREE.Group();dial.position.set(x,y,z);parent.add(dial);const w=BEATS[beat].window;
   for(const [from,to,m] of [[0,.7,zoneRed],[.7,1-w,zoneYellow],[1-w,1+w,zoneGreen],[1+w,1.3,zoneYellow],[1.3,1.4,zoneRed]]){const a=new THREE.Mesh(new THREE.RingGeometry(r*.5,r*.9,24,1,-Math.PI/2+needleAngle(from),needleAngle(to)-needleAngle(from)),m);a.position.z=.003;dial.add(a)}
   const n=new THREE.Group();n.position.z=.012;dial.add(n);box(r*.15,r*.82,.02,dark,0,-r*.36,0,n,r*.06);mesh(new THREE.SphereGeometry(r*.12,14,10),dark,0,0,0,n);n.rotation.z=needleAngle(0);return n}
  needle=zonedDial(machine,'pull',.98,1.40,-.08,.21);
  const pipe=new THREE.CatmullRomCurve3([new THREE.Vector3(2.10,1.45,-.1),new THREE.Vector3(2.32,1.1,.2),new THREE.Vector3(2.28,.61,.42)]);mesh(new THREE.TubeGeometry(pipe,24,.035,10,false),steel,0,0,0,machine);
  light=mesh(new THREE.SphereGeometry(.055,16,12),material('#98bd7d'),1.88,1.57,-.10,machine);
  // Hollow cup waits below the group head.
    cupModel=createCupShell(THREE,blue);cupContents=createCupContents(THREE);cupModel.add(cupContents);cupModel.scale.setScalar(2.2);cupModel.position.set(1.48+MACHINE_X,.27,.40);scene.add(cupModel);cupShell=cupModel.children.filter(c=>c!==cupContents);

  tampMat=box(.9,.035,.78,dark,pad.x,.025,pad.z);
  filter=new THREE.Group();scene.add(filter);filter.userData.step=1;targets.push(filter);
  const basketProfile=[[0,0],[.20,0],[.25,.13],[.23,.17],[.20,.15],[.17,.035],[0,.035]].map(p=>new THREE.Vector2(...p));
  mesh(new THREE.LatheGeometry(basketProfile,32),steel,0,0,0,filter);box(.16,.11,.65,dark,0,.04,.45,filter);
  grounds=mesh(new THREE.SphereGeometry(.195,32,12,0,Math.PI*2,0,Math.PI/2),coffee,0,.035,0,filter);grounds.scale.y=.001;
  tamper=new THREE.Group();scene.add(tamper);tamper.userData.step=2;targets.push(tamper);cyl(.22,.22,.09,steel,0,0,0,tamper);cyl(.07,.08,.25,wood,0,.16,0,tamper);mesh(new THREE.SphereGeometry(.10,20,16),wood,0,.30,0,tamper);
  stream=new THREE.Group();scene.add(stream);for(let i=0;i<12;i++)mesh(new THREE.SphereGeometry(.022,8,6),coffee,-1.65+GRINDER_X+(i%3-1)*.035,.83,.40,stream);
  pour=new THREE.Group();scene.add(pour);for(let i=0;i<10;i++)mesh(new THREE.SphereGeometry(.024,8,6),coffee,head.x+(i%2?.035:-.035),1,.40,pour);pour.visible=false;
  resize();
 }
 function resize(){if(!renderer||!active)return;const r=area.getBoundingClientRect();renderer.setSize(r.width,r.height,false);camera.aspect=r.width/r.height;camera.fov=38;const target=new THREE.Vector3(.08,.82,.32),offset=new THREE.Vector3(.13,2.3,3.95);offset.multiplyScalar(Math.max(1,1.6/camera.aspect));camera.position.copy(target).add(offset);camera.lookAt(target);camera.updateProjectionMatrix()}
 window.addEventListener('resize',resize);
 function needleAngle(level){return -1.2+level*1.6}
 const step=()=>{let p=state.brew?.prep??0;if(p===1)p=2;return Math.min(5,p)};
 const beatOf=s=>s===0?'grind':s===2?'tamp':s===4?'pull':null;
 const lerp=(a,b,t)=>a+(b-a)*t,ease=t=>t*t*(3-2*t),clamp01=t=>Math.max(0,Math.min(1,t));
 // Grounds: a mound whose top meets the basket rim at the grind sweet spot; the tamper squashes it level.
 const MOUND_BASE=.035,MOUND_R=.195,RIM=.15,TAMP_START=.30,TAMP_LEVEL=.105;
 const tamperBottom=level=>TAMP_START-Math.min(level,1)*(TAMP_START-TAMP_LEVEL)-Math.max(0,level-1)*.12;
 function cancelDrag(){}
 function close(){while(motion)finishMotion();if(result){clearTimeout(result.timer);result=null}hold=null;stopCoffeeSounds();guidance.hide();active=false;root.hidden=true;beatPill.hidden=true;cancelAnimationFrame(raf);clearInput();focusGame()}
 root.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close();return}
  if(e.key===' '||e.key==='Enter'){e.preventDefault();e.stopPropagation();if(!e.repeat)startHold(true);return}
  if(e.key==='Tab'){const buttons=[focusTarget,hotspot].filter(b=>!b.hidden&&!b.disabled);e.preventDefault();buttons[(buttons.indexOf(document.activeElement)+(e.shiftKey?-1:1)+buttons.length)%buttons.length].focus()}});
 root.addEventListener('keyup',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();e.stopPropagation();endHold()}});
 function project(v){const r=canvas.getBoundingClientRect(),p=v.clone().project(camera);return{x:(p.x+1)*r.width/2,y:(1-p.y)*r.height/2}}
 // Little word that pops up after each beat ("Perfect!", "Bit light"...).
 function popWord(text,at,perfect=false){beatPill.textContent=text;beatPill.classList.toggle('perfect',perfect);beatPill.hidden=false;beatPill.style.left=at.x+'px';beatPill.style.top=at.y+'px';beatPill.getAnimations().forEach(a=>a.cancel());
  beatPill.animate([{opacity:0,transform:'translate(-50%,-50%) scale(.6)'},{opacity:1,transform:'translate(-50%,-90%) scale(1.08)',offset:.18},{opacity:1,transform:'translate(-50%,-100%) scale(1)',offset:.7},{opacity:0,transform:'translate(-50%,-150%) scale(1)'}],{duration:perfect?1250:950,easing:'ease-out',fill:'forwards'})}
 const beatSpot=beat=>beat==='grind'?dock.clone().add(new THREE.Vector3(0,.55,0)):beat==='tamp'?pad.clone().add(new THREE.Vector3(0,.75,0)):new THREE.Vector3(.98+MACHINE_X,1.72,-.1);
 // Hold anywhere (or Space) to run the current beat; let go to lock it in.
 // Twist: drag the portafilter handle sideways to lock it into the machine (keyboard: Space twists it in).
 let twist=null;
 function lockIn(){const from=-.65+(twist?.progress??0)*(Math.PI/2+.65);twist=null;motion={kind:'lock',elapsed:0,duration:.16,from};onCoffeeSound('lock');sync()}
 function startHold(fromKey=false){const b=state.brew;if(!active||motion||hold||result||!b?.manual)return false;if(step()===3){if(fromKey)lockIn();return false}const s=step(),beat=beatOf(s);if(!beat)return false;b.prep=s;
  // Tamping is just a click: the tamper presses down by itself and always lands level.
  if(beat==='tamp'){motion={kind:'tamp',elapsed:0,duration:.38};sync();return false}
  hold={beat,start:performance.now(),elapsed:0,level:0};onCoffeeSound(beat==='grind'?'grind-hold':beat==='pull'?'pull':'tamp-hold');sync();return true}
 function endHold(){if(!hold)return;const h=hold,b=state.brew;h.elapsed=(performance.now()-h.start)/1000;h.level=beatLevel(h.beat,h.elapsed);hold=null;stopCoffeeSounds();
  if(h.elapsed<BEAT_MIN){popWord('Hold it down',project(beatSpot(h.beat)));sync();return}
  const r=beatResult(h.beat,h.level),index=['grind','tamp','pull'].indexOf(h.beat);b.beats=[...(b.beats??[]).slice(0,index),r];b[h.beat+'Level']=h.level;
  popWord(beatWord(h.beat,r),project(beatSpot(h.beat)),r==='perfect');if(r==='perfect')onCoffeeSound('sweet');
  motion=h.beat==='grind'?{kind:'toPad',elapsed:0,duration:.42}:h.beat==='tamp'?{kind:'toHead',elapsed:0,duration:.6}:{kind:'pour',elapsed:0,duration:.35,level:h.level};if(motion.kind==='toPad')onCoffeeSound('place');sync()}
 function finishMotion(){const m=motion,b=state.brew;motion=null;if(!b)return;if(m.kind==='tamp'){b.beats=[...(b.beats??[]).slice(0,1),'perfect'];b.tampLevel=1;motion={kind:'toHead',elapsed:0,duration:.6};return}if(m.kind==='toPad')b.prep=2;else if(m.kind==='toHead')b.prep=3;else if(m.kind==='lock'){b.prep=4;twist=null}else if(m.kind==='pour')finishShot()}
 function finishShot(){const b=state.brew,quality=shotQuality(b.beats);b.prep=5;b.manual=false;b.remaining=0;b.shot=quality;delete b.beats;guidance.complete();refresh();
  if(quality==='perfect'){onPerfectShot();onCoffeeSound('perfect-shot')}
  if(!active)return;
  if(quality==='perfect')setTimeout(()=>active&&popWord('Perfect shot! +$1 tip',project(cupModel.position.clone().add(new THREE.Vector3(0,.75,0))),true),120);
  result={perfect:quality==='perfect',timer:setTimeout(()=>{result=null;if(active)close()},quality==='perfect'?1050:400)}}
 hotspot.onclick=null;
 area.addEventListener('pointerdown',e=>{if(e.button!==0)return;if(active&&!motion&&!result&&state.brew?.manual&&step()===3){e.preventDefault();twist={pointer:e.pointerId,startX:e.clientX,progress:0};area.setPointerCapture(e.pointerId);canvas.style.cursor='grabbing';return}if(startHold()){e.preventDefault();area.setPointerCapture(e.pointerId);hold.pointer=e.pointerId}});
 area.addEventListener('pointermove',e=>{if(!twist||twist.pointer!==e.pointerId)return;twist.progress=lockProgress(twist.startX,e.clientX,canvas.clientWidth);if(twist.progress>=1)lockIn()});
 const release=e=>{if(twist&&twist.pointer===e.pointerId&&!motion){twist=null;sync()}if(hold&&(hold.pointer===undefined||hold.pointer===e.pointerId))endHold()};
 area.addEventListener('pointerup',release);area.addEventListener('pointercancel',release);area.addEventListener('lostpointercapture',release);
 window.addEventListener('blur',()=>{if(active)endHold()});canvas.addEventListener('contextmenu',e=>e.preventDefault());
 function sync(){const b=state.brew,s=step();hotspot.hidden=!b||!b.manual||s!==0;hotspot.disabled=!!motion;hotspot.classList.toggle('holding',hold?.beat==='grind');drop.hidden=true;canvas.style.cursor=b?.manual&&!motion&&!result?(step()===3?'grab':'pointer'):'default'}
 function render(now){if(!active)return;const dt=Math.min(.05,(now-last)/1000);last=now;const b=state.brew,s=step();
  if(hold){hold.elapsed=(now-hold.start)/1000;hold.level=beatLevel(hold.beat,hold.elapsed);if(hold.level>=BEAT_LIMIT)endHold()}
  let t=0;if(motion&&!document.hidden){motion.elapsed+=dt;t=Math.min(1,motion.elapsed/motion.duration)}
  const kind=motion?.kind,holding=hold?.beat;
  // Portafilter: grinder fork, then tamping mat, then locked into the machine.
  if(kind==='toPad'){const e=ease(t);filter.position.lerpVectors(dock,pad,e);filter.position.y+=Math.sin(e*Math.PI)*.35;filter.rotation.y=0}
  else if(kind==='toHead'){const e=ease(clamp01((t-.3)/.45));filter.position.lerpVectors(pad,head,e);filter.position.y+=Math.sin(e*Math.PI)*.3;filter.rotation.y=-.65*e}
  else if(kind==='lock'){filter.position.copy(head);filter.rotation.y=lerp(motion.from,Math.PI/2,ease(t))}
  else{filter.position.copy(s<2?dock:s<3?pad:head);filter.rotation.y=s>=4?Math.PI/2:s===3?-.65+(twist?.progress??0)*(Math.PI/2+.65):0}
  // Grounds heap up while you grind and squash flat while you tamp.
  const grindLevel=holding==='grind'?hold.level:s>0||kind==='toPad'?(b?.grindLevel??1):0;
  let top=MOUND_BASE+MOUND_R*.59*grindLevel*(1+Math.max(0,grindLevel-1)*.4);
  const tampLevel=kind==='tamp'?Math.min(1,ease(clamp01(t/.6))):holding==='tamp'?hold.level:s>2||kind==='toHead'?(b?.tampLevel??1):0,tb=tamperBottom(tampLevel);
  if(s>=2||kind==='toHead')top=Math.min(top,tb);
  grounds.visible=grindLevel>.02;grounds.scale.y=Math.max(.001,(top-MOUND_BASE)/MOUND_R);grounds.scale.x=grounds.scale.z=1+Math.max(0,grindLevel-1)*.12*(s<2?1:0);
  stream.visible=holding==='grind';if(stream.visible)stream.children.forEach((p,i)=>p.position.y=.96-((now/1000*3+i/12)%1)*.24);
  beans.rotation.y=holding==='grind'?Math.sin(now/1000*55)*.015:0;
  // Tamper hovers over the basket, presses down while held, then goes home.
  const onFilter=pad.clone().add(new THREE.Vector3(0,tb+.045,0));
  if(s===2&&!kind||kind==='tamp'){tamper.position.copy(onFilter);if(kind==='tamp'&&t>=.55&&!motion.sounded){motion.sounded=true;onCoffeeSound('tamp')}}
  else if(kind==='toHead')tamper.position.lerpVectors(onFilter,homeTamper,ease(clamp01(t/.4)));
  else tamper.position.copy(homeTamper);
  grindNeedle.rotation.z=needleAngle(holding==='grind'?hold.level:0);
  // Pull: the dial needle sweeps up and the shot pours into the cup.
  const pullLevel=holding==='pull'?hold.level:kind==='pour'?motion.level:0;
  needle.rotation.z=kind==='pour'?lerp(needleAngle(motion.level),needleAngle(0),ease(t)):needleAngle(pullLevel);
  pour.visible=holding==='pull'||kind==='pour'&&t<.5;if(pour.visible)pour.children.forEach((p,i)=>p.position.y=1.02-((now/1000*2.6+i/10)%1)*(.5-(kind==='pour'?t*.6:0)));
  if(holding==='pull'||kind==='pour'||result){cupContents.setCup('coffee');cupContents.scale.y=result?1:Math.max(.04,Math.min(1,pullLevel))}else{cupContents.setCup(visibleCup('coffee',b));cupContents.scale.y=1}
  // A perfect shot's cup does a happy little hop.
  if(result?.perfect){result.t=(result.t??0)+dt;const h=clamp01(result.t/.5);cupModel.position.y=.27+Math.sin(h*Math.PI)*.16;const sq=1+Math.sin(h*Math.PI*2)*.06*(1-h);cupModel.scale.set(2.2/sq,2.2*sq,2.2/sq)}else{cupModel.position.y=.27;cupModel.scale.setScalar(2.2)}
  if(motion&&t===1){finishMotion();if(!active)return;sync()}
  const at=project(grindButtonAt);hotspot.style.left=at.x+'px';hotspot.style.top=at.y+'px';
  // Glow the thing to hold; while holding it glows bright only in the sweet spot, so you know when to let go.
  const target=s===0?(holding?filter:grinder):s===2?tamper:s===3?filter:groupHead;
  // A perfect shot makes the cup shine golden.
  glow.update(result?.perfect?[[cupShell,1]]:b?.manual&&!motion&&!result?[[target,holding?(inSweetSpot(holding,hold.level)?1:.15):.7]]:[],now);
  if(b?.manual&&!motion&&!result&&!hold&&(beatOf(s)||s===3)){const source=s===0?grindButtonAt.clone():s===3?filter.position.clone().add(new THREE.Vector3(0,.12,0)):s===2?tamper.position.clone().add(new THREE.Vector3(0,.2,0)):head.clone().add(new THREE.Vector3(0,.15,0));
   const texts={grind:'Hold to grind. Let go when the basket glows',tamp:'Click to tamp',pull:'Hold to pull. Let go in the green'};
   guidance.show(s===3?'Drag the handle to twist it in':texts[beatOf(s)],project(source));}else guidance.hide();
  renderer.render(scene,camera);raf=requestAnimationFrame(render);
 }
 return{get active(){return active},close,open(){guidance.begin('coffee');clearInput();active=true;hold=null;root.hidden=false;init();resize();sync();focusTarget.focus();last=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(render)}};
}
