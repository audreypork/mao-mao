// Loading screen: the barista cat scurries to the right with a serving tray (a coffee and a matcha) while the
// café garden rushes past behind it until the game is ready.
// Built only from the game's own models: cat rig, station cups, the carried tray, garden trees, chairs and path stones.
import * as THREE from 'three';
import {createCatBarista} from './character-art.js?v=cat-customiser6';
import {gardenTree,gardenChair} from './garden-art.js?v=barista-handoff1';
import {stationArt} from './station-art.js?v=mystery-cup1';

export function createLoadingWalk(host,{reducedMotion=false}={}){
 const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.25));
 renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;
 host.append(renderer.domElement);
 const scene=new THREE.Scene();const sky='#fbf3d4';scene.fog=new THREE.Fog(sky,12,30);
 scene.add(new THREE.HemisphereLight('#fff6df','#8f9f70',2.2));
 const sun=new THREE.DirectionalLight('#fff0cf',3.4);sun.position.set(-4,10,7);sun.castShadow=true;sun.shadow.mapSize.set(512,512);
 Object.assign(sun.shadow.camera,{left:-4,right:4,top:4,bottom:-4,near:1,far:30});sun.shadow.bias=-.0006;scene.add(sun);
 const camera=new THREE.PerspectiveCamera(30,16/10,.1,80);

 // Same helpers the game hands to stationArt, so the cups are the real station cups.
 const mats={};
 const mat=(name,color,roughness=.8,metalness=0)=>mats[name]??=(new THREE.MeshStandardMaterial({color,roughness,metalness}));
 const place=(mesh,x,y,z,parent)=>{mesh.position.set(x,y,z);(parent??scene).add(mesh);return mesh};
 const box=(w,h,d,m,x=0,y=0,z=0,parent)=>place(new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m),x,y,z,parent);
 const cylinder=(rt,rb,h,m,x=0,y=0,z=0,parent,n=24)=>place(new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,n),m),x,y,z,parent);
 const torus=(r,t,m,x,y,z,parent,arc=Math.PI*2)=>place(new THREE.Mesh(new THREE.TorusGeometry(r,t,8,32,arc),m),x,y,z,parent);
 const group=(x=0,y=0,z=0,parent)=>{const g=new THREE.Group();g.position.set(x,y,z);(parent??scene).add(g);return g};
 const pipe=(points,r,m,parent)=>place(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p))),20,r,8,false),m),0,0,0,parent);
 const M={wood:mat('wood','#bc794d'),olive:mat('olive','#668571'),cream:mat('cream','#fff1d6'),coffee:mat('coffee','#563321'),brass:mat('brass','#c6a255',.3,.5)};
 const art=stationArt({THREE,group,box,cylinder,torus,pipe,M,mat,label:()=>new THREE.Group()});

 // Only the cat (and its tray) casts a shadow, onto the lawn, to keep the loader light.
 // The barista, carrying the game's serving tray with a coffee and a matcha.
 const cat=createCatBarista();scene.add(cat.model);cat.setExpression('happy');
 cat.model.traverse(m=>{if(m.isMesh)m.castShadow=true});
 const tray=new THREE.Group();tray.position.set(0,.70,.40);cat.model.add(tray);
 box(.85,.045,.43,M.wood,0,0,0,tray);for(const z of [-.21,.21])box(.85,.065,.035,M.olive,0,.04,z,tray);
 const cups=['coffee','matcha'].map((kind,i)=>{const cup=art.cup(false,true,kind);cup.position.set(i?.22:-.22,.035,0);tray.add(cup);return cup});
 tray.traverse(m=>{if(m.isMesh)m.castShadow=true});

 // The garden that rushes past: lawn, the path's stepping stones, chairs, trees and grass, all wrapping around.
 const ground=new THREE.Mesh(new THREE.PlaneGeometry(120,60),mat('lawn','#a9c486',.95));ground.rotation.x=-Math.PI/2;ground.position.z=-18;ground.receiveShadow=true;scene.add(ground);
 const span=36,movers=[];
 const add=(obj,x,z)=>{obj.position.x=x;obj.position.z=z;scene.add(obj);movers.push(obj);return obj};
 const stone=mat('stone','#e6dcc4',.9);
 for(let i=0;i<24;i++){const s=new THREE.Mesh(new THREE.CylinderGeometry(.42,.46,.05,18),stone);s.scale.z=.7;s.position.y=.02;add(s,-span/2+i*1.5,.1+Math.sin(i*1.7)*.12)}
 const rand=(()=>{let s=11;return()=>(s=(s*16807)%2147483647)/2147483647})();
 for(let i=0;i<9;i++){const t=gardenTree();t.scale.setScalar(1.3+rand()*.5);t.rotation.y=rand()*6;add(t,-span/2+i*4+rand()*1.5,-9-rand()*5)}
 for(let i=0;i<5;i++){const c=gardenChair();c.rotation.y=rand()*6;add(c,-span/2+i*7.3+2,-2.2-rand()*.8)}
 const grass=new THREE.InstancedMesh(new THREE.ConeGeometry(.025,.17,4),mat('grass','#8fb170'),600);
 const blades=Array.from({length:grass.count},()=>({x:-span/2+rand()*span,z:-9+rand()*9.4,s:.5+rand()*.6}));scene.add(grass);
 const flowerColours=['#f6c6c0','#f5dd8a','#fff4e0','#c9a6d8'];
 const flowers=new THREE.InstancedMesh(new THREE.SphereGeometry(.035,8,6),new THREE.MeshStandardMaterial({roughness:.8}),120);
 const petals=Array.from({length:flowers.count},(_,i)=>{flowers.setColorAt(i,new THREE.Color(flowerColours[i%4]));return{x:-span/2+rand()*span,z:-8+rand()*9,s:.7+rand()*.6}});scene.add(flowers);
 const dummy=new THREE.Object3D(),wrap=x=>((x+span/2)%span+span)%span-span/2;

 function resize(){const w=host.clientWidth||innerWidth,h=host.clientHeight||innerHeight;renderer.setSize(w,h,false);camera.aspect=w/h;
  camera.position.set(0,2.1,8.4);camera.lookAt(0,1.45,0);camera.updateProjectionMatrix()}
 resize();addEventListener('resize',resize);

 let speed=reducedMotion?0:13,stopping=false,stoppedAt=0,onStop=null,phase=0,frame=0,last=performance.now();
 const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
 function pose(dt){
  if(stopping)speed=Math.max(0,speed-dt*14);
  // The garden scrolls slower than the legs move, so the run stays snappy without the background blurring past.
  const step=speed*dt*.55;
  for(const obj of movers)obj.position.x=wrap(obj.position.x-step);
  for(let i=0;i<blades.length;i++){const b=blades[i];b.x=wrap(b.x-step);dummy.position.set(b.x,.14*b.s,b.z);dummy.scale.set(1,b.s,1);dummy.rotation.set(0,0,.2+speed*.03);dummy.updateMatrix();grass.setMatrixAt(i,dummy.matrix)}grass.instanceMatrix.needsUpdate=true;
  for(let i=0;i<petals.length;i++){const p=petals[i];p.x=wrap(p.x-step);dummy.position.set(p.x,.1,p.z);dummy.rotation.set(0,0,0);dummy.scale.setScalar(p.s);dummy.updateMatrix();flowers.setMatrixAt(i,dummy.matrix)}flowers.instanceMatrix.needsUpdate=true;
  const run=Math.min(1,speed/13);phase+=dt*27*run;
  const gait=Math.sin(phase)*run;
  if(!stoppedAt){
   // Scurrying: quick short steps, a bouncy body, a forward lean and the tray jiggling to the beat.
   cat.model.rotation.y=1.12;
   cat.body.position.y=Math.abs(Math.sin(phase))*.07*run;cat.body.rotation.x=.14*run;
   cat.limbs.leftLeg.rotation.x=gait*.85;cat.limbs.rightLeg.rotation.x=-gait*.85;
   cat.limbs.leftArm.rotation.x=-.7;cat.limbs.rightArm.rotation.x=-.7;
   tray.position.y=.70+Math.abs(Math.sin(phase))*.07*run;tray.rotation.z=Math.sin(phase*.5)*.06*run;
   cups.forEach((cup,i)=>{cup.position.y=.035+Math.max(0,Math.sin(phase+i*1.6))*.03*run;cup.rotation.z=Math.sin(phase+i)*.08*run});
   cat.tail.rotation.y=Math.sin(phase*.5)*.4;cat.head.rotation.z=Math.sin(phase)*.04*run;
   if(stopping&&speed<=0)stoppedAt=performance.now();
  }else{
   // Skid to a stop, then turn to the player with the tray held out.
   const turn=smooth((performance.now()-stoppedAt)/420);
   cat.model.rotation.y=1.12*(1-turn)+.25*turn;
   cat.body.position.y=Math.sin(turn*Math.PI)*.08;cat.body.rotation.x=.14*(1-turn);
   cat.limbs.leftLeg.rotation.x=0;cat.limbs.rightLeg.rotation.x=0;
   tray.position.y=.70;tray.rotation.z=0;cups.forEach(cup=>{cup.position.y=.035;cup.rotation.z=0});
   cat.head.rotation.z=-.06*turn;cat.setExpression(turn>.5?'sparkle':'happy');
   if(onStop&&turn>=1){const done=onStop;onStop=null;done()}
  }
  cat.update(dt);
 }
 function loop(now){const dt=Math.min(.05,(now-last)/1000);last=now;if(!document.hidden){pose(dt);renderer.render(scene,camera)}frame=requestAnimationFrame(loop)}
 if(reducedMotion){pose(0);renderer.render(scene,camera)}else frame=requestAnimationFrame(loop);
 return{
  // Resolves once the cat has stopped and turned to face the player.
  finish(){if(reducedMotion){stoppedAt=performance.now()-1000;pose(0);renderer.render(scene,camera);return Promise.resolve()}
   stopping=true;return new Promise(resolve=>{if(stoppedAt&&!onStop)resolve();else onStop=resolve})},
  dispose(){cancelAnimationFrame(frame);removeEventListener('resize',resize);renderer.dispose();renderer.domElement.remove()}
 };
}
