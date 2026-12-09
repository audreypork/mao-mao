// Title screen backdrop: the barista cat stands close up on the right, paws on hips, in a breezy
// café garden while server cats carry drinks between the café door and the garden tables.
// Uses the game's own character rigs and garden art. Self-contained: nothing here touches the kitchen.
import * as THREE from 'three';
import {createCatBarista} from './character-art.js?v=barista-handoff1';
import {applyCatLook,cleanLook,CAT_COLOURS} from './cat-customisation.js?v=barista-handoff1';
import {gardenTree,gardenChair} from './garden-art.js?v=barista-handoff1';

export function createTitleScene(host,{look={},reducedMotion=false}={}){
 const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});
 renderer.setPixelRatio(Math.min(devicePixelRatio,2));
 renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 host.append(renderer.domElement);
 const scene=new THREE.Scene();
 const sky='#fbf3d4';scene.fog=new THREE.Fog(sky,11,34);
 const camera=new THREE.PerspectiveCamera(28,16/10,.1,80);

 scene.add(new THREE.HemisphereLight('#fff6df','#8f9f70',2.2));
 const sun=new THREE.DirectionalLight('#fff0cf',3.4);sun.position.set(-6,10,7);sun.castShadow=true;
 sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-14,right:14,top:14,bottom:-14,near:1,far:40});sun.shadow.bias=-.0006;scene.add(sun);

 function bendElbow(arm,side,angle){arm.traverse(m=>{if(!m.isMesh)return;m.geometry=m.geometry.clone();const a=m.geometry.attributes.position,ey=-.19,ex=side*.145;
  for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),k=THREE.MathUtils.smoothstep(-y,.15,.23),r=-side*angle*k,dx=x-ex,dy=y-ey;a.setXY(i,ex+dx*Math.cos(r)-dy*Math.sin(r),ey+dx*Math.sin(r)+dy*Math.cos(r))}
  m.geometry.computeVertexNormals()})}
 const mats=new Map();
 const mat=(color,roughness=.85)=>{const key=color+roughness;if(!mats.has(key))mats.set(key,new THREE.MeshStandardMaterial({color,roughness}));return mats.get(key)};
 const add=(parent,geometry,color,x,y,z)=>{const m=new THREE.Mesh(geometry,mat(color));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m};
 const box=(p,x,y,z,w,h,d,c)=>add(p,new THREE.BoxGeometry(w,h,d),c,x,y,z);
 const cyl=(p,x,y,z,rt,rb,h,c,n=24)=>add(p,new THREE.CylinderGeometry(rt,rb,h,n),c,x,y,z);

 // Lawn with a soft stone path from the café door to the tables.
 const ground=add(scene,new THREE.CircleGeometry(60,48),'#a9c486',0,0,-8);ground.rotation.x=-Math.PI/2;
 for(let i=0;i<11;i++){const s=add(scene,new THREE.CylinderGeometry(.42,.46,.05,18),'#e6dcc4',-1.9+Math.sin(i*.9)*.25,.02,-15.6+i*1.05);s.scale.z=.7}

 // The café: cream walls, green door, warm windows and a striped awning.
 const cafe=new THREE.Group();cafe.position.set(-3.6,0,-19);scene.add(cafe);
 box(cafe,0,1.9,0,9,3.8,3,'#f3e2c2');box(cafe,0,3.95,0,9.4,.3,3.3,'#bb8863');
 const roof=add(cafe,new THREE.CylinderGeometry(0,6.6,1.9,4),'#b8654c',0,5.05,0);roof.rotation.y=Math.PI/4;roof.scale.set(1,1,.48);
 box(cafe,.6,1.15,1.52,1.2,2.3,.1,'#557854');box(cafe,.6,2.38,1.55,1.4,.16,.12,'#bb8863');
 for(const x of [-2.6,3.4]){box(cafe,x,1.7,1.52,1.9,1.4,.08,'#ffe3a6');box(cafe,x,1.7,1.56,.08,1.4,.06,'#bb8863');box(cafe,x,1.7,1.56,1.9,.08,.06,'#bb8863');box(cafe,x,.92,1.62,2.1,.12,.26,'#bb8863')}
 const awning=new THREE.Group();awning.position.set(0,2.95,2.05);cafe.add(awning);
 for(let i=0;i<14;i++){const stripe=box(awning,-4.2+i*.65,0,0,.65,.06,1.1,i%2?'#f6ead2':'#6e9a5b');stripe.rotation.x=.42}
 for(const x of [-4.1,4.1]){cyl(cafe,x,.35,1.9,.32,.26,.6,'#b77255');add(cafe,new THREE.SphereGeometry(.45,14,10),'#6f9158',x,.95,1.9)}

 // Garden tables with chairs and little cups.
 const tables=[[-5.6,-10.5],[-.6,-12],[-3.2,-7.6],[2.6,-8.6]];
 for(const [x,z] of tables){
  const t=new THREE.Group();t.position.set(x,0,z);scene.add(t);
  cyl(t,0,.42,0,.05,.07,.84,'#79513b');cyl(t,0,.86,0,.62,.62,.07,'#f2e4c6',32);cyl(t,0,.03,0,.3,.34,.06,'#79513b');
  cyl(t,.18,.95,.05,.07,.06,.12,'#fff6e2',16);
  for(const a of [0,Math.PI]){const c=gardenChair();c.position.set(Math.sin(a)*.95,0,Math.cos(a)*.95);c.rotation.y=a+Math.PI;t.add(c)}
 }
 // Trees and bushes frame the garden; their canopies sway in the breeze.
 const swaying=[];
 for(const [x,z,s] of [[-8.5,-11,1.6],[5.8,-12.5,1.8],[-7.2,-4.5,1.3],[8.5,-7,1.5],[2.6,-15.5,1.3],[-11,-15,1.9]]){const tree=gardenTree();tree.position.set(x,0,z);tree.scale.setScalar(s);tree.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true}});scene.add(tree);swaying.push({obj:tree,phase:x*.7,amount:.022})}
 const flowerColours=['#f6c6c0','#f5dd8a','#fff4e0','#c9a6d8'];
 const flowers=new THREE.InstancedMesh(new THREE.SphereGeometry(.035,8,6),new THREE.MeshStandardMaterial({roughness:.8}),220);
 const grass=new THREE.InstancedMesh(new THREE.ConeGeometry(.025,.17,4),mat('#8fb170'),1400);grass.castShadow=false;
 const dummy=new THREE.Object3D(),rand=(()=>{let s=7;return()=>(s=(s*16807)%2147483647)/2147483647})();
 const blades=[];
 for(let i=0;i<grass.count;i++){const x=-12+rand()*22,z=-15+rand()*12.5;blades.push({x,z,s:.6+rand()*.8,p:rand()*6})}
 for(let i=0;i<flowers.count;i++){dummy.position.set(-11+rand()*20,.1,-15+rand()*12);dummy.scale.setScalar(.7+rand()*.6);dummy.updateMatrix();flowers.setMatrixAt(i,dummy.matrix);flowers.setColorAt(i,new THREE.Color(flowerColours[i%4]))}
 scene.add(flowers,grass);

 // Drifting leaves and petals show the wind.
 const petals=new THREE.InstancedMesh(new THREE.PlaneGeometry(.09,.06),new THREE.MeshStandardMaterial({color:'#f6c9bf',emissive:'#f0b4a8',emissiveIntensity:.55,side:THREE.DoubleSide,roughness:.9}),60);
 const petalData=Array.from({length:petals.count},()=>({x:-9+rand()*16,y:.3+rand()*3.2,z:-10+rand()*12,v:.6+rand()*.8,p:rand()*6}));scene.add(petals);

 // Hero cat, close to the camera on the right, paws on hips.
 const hero=createCatBarista();applyCatLook(hero,cleanLook(look));hero.accessory.update(0);
 hero.model.position.set(0,0,0);hero.model.rotation.y=-.32;hero.model.traverse(m=>{if(m.isMesh)m.castShadow=true});scene.add(hero.model);
 hero.setExpression('sparkle');
 const {leftArm,rightArm}=hero.limbs;
 // Elbows out, paws resting on the hips: swing each arm out, then fold the forearm back in.
 for(const [arm,side] of [[leftArm,-1],[rightArm,1]]){arm.rotation.set(0,-side*.4,side*.38);arm.position.y-=.05;bendElbow(arm,side,1.1)}

 // Server cats in other fur colours run drinks between the café door and the tables.
 const servers=[];
 const furs=['cream','grey','black','chocolate'];
 for(let i=0;i<3;i++){
  const cat=createCatBarista();applyCatLook(cat,cleanLook({fur:furs[i],apron:['sage','berry','mustard'][i]}));cat.accessory.update(0);
  cat.model.scale.setScalar(.95);cat.model.traverse(m=>{if(m.isMesh)m.castShadow=true});scene.add(cat.model);
  const tray=new THREE.Group();tray.position.set(.26,.62,.3);cat.body.add(tray);cyl(tray,0,0,0,.2,.2,.03,'#bb8863');cyl(tray,.03,.08,0,.06,.05,.13,'#fff6e2',16);
  cat.limbs.rightArm.rotation.set(-1.15,0,.1);
  servers.push({cat,table:tables[(i+1)%tables.length],offset:i*2.3,speed:.11+i*.012});
 }
 // Each server walks a lane between the tables, never through the furniture.
 const routes=[[[-3,-16.6],[-1.9,-14.4],[-1.9,-9.9],[1.6,-8.9]],[[-3,-16.6],[-4.3,-14.2],[-4.3,-10.6]],[[-3,-16.6],[-1.9,-14.4],[-1.9,-7.7]]];
 routes.forEach((route,i)=>{servers[i].route=route.map(([x,z])=>new THREE.Vector2(x,z));servers[i].length=route.slice(1).reduce((sum,p,k)=>sum+Math.hypot(p[0]-route[k][0],p[1]-route[k][1]),0)});
 function along(route,d){for(let k=1;k<route.length;k++){const seg=route[k].distanceTo(route[k-1]);if(d<=seg||k===route.length-1){const t=Math.min(1,d/seg);return{pos:route[k-1].clone().lerp(route[k],t),dir:route[k].clone().sub(route[k-1])}}d-=seg}}

 function pose(t){
  const wind=Math.sin(t*1.3)*.6+Math.sin(t*2.9)*.4;
  // Hero: a slow breath, a confident head tilt, tail and apron catching the breeze.
  hero.body.position.y=Math.sin(t*1.6)*.008;
  hero.head.rotation.z=.05+wind*.02;hero.head.rotation.x=-.04+Math.sin(t*.8)*.015;
  hero.tail.rotation.y=.35+wind*.16;hero.tail.rotation.z=wind*.08;
  const garment=hero.body.children.find(c=>c.isGroup&&c.children.some(x=>x.isMesh&&x.geometry?.type==='BufferGeometry'));
  if(garment)garment.rotation.x=-.015+wind*.012;
  hero.update(1/60);
  for(const s of swaying){s.obj.rotation.z=Math.sin(t*1.1+s.phase)*s.amount;s.obj.rotation.x=Math.sin(t*.9+s.phase)*s.amount*.5}
  for(let i=0;i<grass.count;i++){const b=blades[i];dummy.position.set(b.x,.14*b.s,b.z);dummy.scale.set(1,b.s,1);dummy.rotation.set(0,0,-.18-Math.sin(t*2.2+b.p+b.x*.4)*.14);dummy.updateMatrix();grass.setMatrixAt(i,dummy.matrix)}grass.instanceMatrix.needsUpdate=true;
  for(let i=0;i<petals.count;i++){const p=petalData[i],x=((p.x+t*p.v+9)%18)-9;dummy.position.set(x,p.y+Math.sin(t*1.7+p.p)*.25,p.z+Math.sin(t*.6+p.p)*.4);dummy.rotation.set(t*2+p.p,t*1.3+p.p,t+p.p);dummy.scale.setScalar(1);dummy.updateMatrix();petals.setMatrixAt(i,dummy.matrix)}petals.instanceMatrix.needsUpdate=true;
  for(const s of servers){
   // Walk out, pause at the table, walk back, pause at the door.
   const walk=s.length/1.3,cycle=walk*2+3,u=((t+s.offset*2.7)%cycle+cycle)%cycle;
   let d,out,moving=true;
   if(u<walk){d=u/walk*s.length;out=true}else if(u<walk+1.5){d=s.length;out=true;moving=false}else if(u<walk*2+1.5){d=(1-(u-walk-1.5)/walk)*s.length;out=false}else{d=0;out=false;moving=false}
   const {pos,dir}=along(s.route,Math.min(s.length-1e-4,Math.max(1e-4,d)));if(!out)dir.negate();
   const gait=moving?Math.sin(t*13+s.offset):0;
   s.cat.model.position.set(pos.x,Math.abs(gait)*.03,pos.y);s.cat.model.rotation.y=Math.atan2(dir.x,dir.y);
   s.cat.limbs.leftLeg.rotation.x=gait*.55;s.cat.limbs.rightLeg.rotation.x=-gait*.55;s.cat.limbs.leftArm.rotation.x=-gait*.35;
   s.cat.tail.rotation.y=Math.sin(t*6+s.offset)*.25;s.cat.update(1/60);
  }
 }
 function resize(){const w=host.clientWidth||innerWidth,h=host.clientHeight||innerHeight;renderer.setSize(w,h,false);camera.aspect=w/h;
  // Keep the hero on the right third whatever the window shape.
  const q=new URLSearchParams(location.search),n=(k,d)=>+(q.get(k)??d),shift=Math.max(0,camera.aspect-1.6)*.5;
  camera.fov=n('fov',26);camera.position.set(n('cx',-.7)-shift,n('cy',1.4),n('cz',4.6));camera.lookAt(n('lx',-.62)-shift,n('ly',1.2),n('lz',0));camera.updateProjectionMatrix()}
 resize();addEventListener('resize',resize);
 let frame=0,start=performance.now();
 function loop(){pose((performance.now()-start)/1000);renderer.render(scene,camera);frame=requestAnimationFrame(loop)}
 const api={
  canvas:renderer.domElement,
  renderAt(t){resize();pose(t);renderer.render(scene,camera)},
  start(){if(reducedMotion){api.renderAt(2);return api}cancelAnimationFrame(frame);start=performance.now();loop();return api},
  dispose(){cancelAnimationFrame(frame);removeEventListener('resize',resize);renderer.dispose();renderer.domElement.remove()}
 };
 return api;
}
