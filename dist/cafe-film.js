import * as THREE from 'three';
import {createCatBarista} from './character-art.js';
import {stationArt} from './station-art.js';
const scene=new THREE.Scene();scene.background=new THREE.Color('#eee5d8');
const renderer=new THREE.WebGLRenderer({canvas:document.querySelector('canvas'),antialias:true,preserveDrawingBuffer:true});renderer.setSize(1280,960);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.toneMapping=THREE.ACESFilmicToneMapping;
const camera=new THREE.OrthographicCamera(-7.4,7.4,5.55,-5.55,.1,100);camera.position.set(12,12,16);camera.lookAt(0,.65,0);
scene.add(new THREE.HemisphereLight('#fff3dc','#9a9281',2.4));const sun=new THREE.DirectionalLight('#fff1d5',3.2);sun.position.set(-3,9,6);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-8,right:8,top:8,bottom:-8});sun.shadow.normalBias=.025;scene.add(sun);
const mats={};function mat(name,color,roughness=.75,metalness=0){return mats[name]??=new THREE.MeshStandardMaterial({color,roughness,metalness})}
const M=Object.fromEntries(Object.entries({cream:'#f5dfb8',wood:'#a56b45',red:'#b55740',redDark:'#703b31',black:'#353c37',olive:'#74846a',oliveLight:'#b6bf91',brass:'#d1ac62',coffee:'#58331f',green:'#718a49'}).map(([k,v])=>[k,mat(k,v)]));
function mesh(geo,m,x,y,z,p=scene){const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;p.add(o);return o}
function box(w,h,d,m,x=0,y=0,z=0,p=scene){return mesh(new THREE.BoxGeometry(w,h,d),m,x,y,z,p)}
function cylinder(a,b,h,m,x=0,y=0,z=0,p=scene){return mesh(new THREE.CylinderGeometry(a,b,h,32),m,x,y,z,p)}
function torus(r,t,m,x=0,y=0,z=0,p=scene){return mesh(new THREE.TorusGeometry(r,t,8,32),m,x,y,z,p)}
function group(x=0,y=0,z=0,p=scene){const g=new THREE.Group();g.position.set(x,y,z);p.add(g);return g}
function pipe(points,r,m,p=scene){return mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(v=>new THREE.Vector3(...v))),20,r,8,false),m,0,0,0,p)}
function label(text,width=1.8){const c=document.createElement('canvas');c.width=800;c.height=240;const ctx=c.getContext('2d');ctx.fillStyle='#f4dfb8';ctx.fillRect(0,0,800,240);ctx.fillStyle='#635039';ctx.font='bold 85px Georgia';ctx.textAlign='center';ctx.fillText(text,400,150);return new THREE.Mesh(new THREE.PlaneGeometry(width,width*.3),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c)}))}
const art=stationArt({THREE,group,box,cylinder,torus,pipe,M,mat,label});
box(9,.25,7,M.wood,0,-.16,0);for(let x=0;x<9;x++)for(let z=0;z<7;z++)box(.99,.06,.99,mat('tile'+((x+z)%2),(x+z)%2?'#e2c9a6':'#f4e3c7'),x-4,-.015,z-3);
box(9,3.2,.16,mat('wall','#dbb99a'),0,1.5,-3.5);box(.16,3.2,7,mat('wall2','#b4bba0'),-4.5,1.5,0);
for(let x=-3.8;x<4;x+=.48)box(.025,1.1,.04,M.wood,x,.5,-3.39);
const sign=label('MAO-MAO',2.5);sign.position.set(.3,2.45,-3.39);scene.add(sign);
box(2.1,1.5,.08,M.cream,-2.8,2.05,-3.38);box(1.9,1.3,.04,mat('glass','#b7d3cf'),-2.8,2.05,-3.32);box(.065,1.3,.06,M.cream,-2.8,2.05,-3.28);box(1.9,.065,.06,M.cream,-2.8,2.05,-3.28);
function counter(x,z,w=1.6){box(w,1,.95,M.olive,x,.5,z);box(w+.08,.12,1.1,M.cream,x,1.06,z);box(w-.12,.05,.03,M.wood,x,.3,z+.49)}
counter(.1,-2.75,2.5);counter(3,-2.75,1.6);counter(-2,1,2.8);
const coffee=art.station('coffee');coffee.position.set(.1,1.12,-2.75);const sink=art.station('sink');sink.position.set(3,1.12,-2.75);
// Leave the basin open by replacing the sink countertop with a rim.
scene.children.filter(o=>o.isMesh&&o.position.x===3&&o.position.y===1.06).forEach(o=>scene.remove(o));
box(1.6,.12,.13,M.cream,3,1.06,-3.23);box(1.6,.12,.13,M.cream,3,1.06,-2.27);for(const x of [2.32,3.68])box(.24,.12,.85,M.cream,x,1.06,-2.75);
for(const x of [-3.8,3.9]){cylinder(.27,.21,.43,M.red,x,.22,-2.7);for(let i=0;i<7;i++){const leaf=mesh(new THREE.SphereGeometry(1,12,8),M.olive,x+Math.sin(i*2)*.18,.65+i*.06,-2.7+Math.cos(i*2)*.16);leaf.scale.set(.13,.38,.1);leaf.rotation.z=Math.sin(i)*.5}}
const brewCup=art.cup(false,true);brewCup.position.set(-.02,1.34,-2.49);
const cats=Array.from({length:3},()=>createCatBarista());cats.forEach(c=>scene.add(c.model));cats[0].setExpression('happy');cats[1].setFurColors(['#d8d2c5','#8e8a83','#f3eade']);cats[1].setApronColor('#6d8270');cats[2].setFurColors(['#726155','#493d36','#bfa58a']);cats[2].setApronColor('#b88c52');cats[2].setExpression('button');
const serving=art.cup(false,true);cats[0].body.add(serving);serving.position.set(.30,.83,.5);
const dirty=art.cup(true);cats[2].body.add(dirty);dirty.position.set(0,.78,.47);
const steam=Array.from({length:5},(_,i)=>{const s=mesh(new THREE.SphereGeometry(.04,8,8),new THREE.MeshBasicMaterial({color:'#fff9eb',transparent:true,opacity:.35}),0,0,0);return s});
const clamp=v=>Math.max(0,Math.min(1,v)),smooth=v=>{v=clamp(v);return v*v*(3-2*v)},pop=v=>{v=clamp(v);return v===1?1:1+2.70158*(v-1)**3+1.70158*(v-1)**2};
window.renderFrame=t=>{
 document.querySelector('#veil').style.opacity=1-smooth((t-.3)/1.8);
 cats.forEach((c,i)=>{const a=t-[2.3,3.8,5.3][i];c.model.visible=a>=0;c.model.scale.setScalar(Math.max(.001,pop(a/.5)));c.body.position.y=Math.sin(t*2.4+i)*.012;c.tail.rotation.y=Math.sin(t*3+i)*.16;c.limbs.leftArm.rotation.x=-.9;c.limbs.rightArm.rotation.x=-.9;});
 const serve=smooth((Math.sin((t-2.3)*1.7)+1)/2);cats[0].model.position.set(-2,0,.05);cats[0].model.rotation.y=.25;cats[0].limbs.rightArm.rotation.x=-1.1-serve*.35;serving.position.z=.45+serve*.22;serving.position.y=.9+serve*.16;
 cats[1].model.position.set(.15,0,-1.6);cats[1].model.rotation.y=Math.PI-.45;cats[1].limbs.leftArm.rotation.x=-1.2+Math.sin(t*4)*.2;cats[1].limbs.rightArm.rotation.x=-1.15;cats[1].head.rotation.y=Math.sin(t)*.08;
 const walk=smooth((t-5.85)/2.6);cats[2].model.position.set(2.9,0,1.3-walk*3);cats[2].model.rotation.y=Math.PI-.35;const moving=t>5.85&&t<8.45;cats[2].limbs.leftLeg.rotation.x=moving?Math.sin(t*10)*.4:0;cats[2].limbs.rightLeg.rotation.x=-cats[2].limbs.leftLeg.rotation.x;cats[2].body.position.y=moving?Math.abs(Math.sin(t*10))*.035:0;
 const drop=smooth((t-8.5)/.8);if(drop>0){scene.attach(dirty);dirty.position.set(2.74+drop*.26,1.05-drop*.12,-2.11-drop*.5);dirty.rotation.set(0,0,0)}else{cats[2].body.add(dirty);dirty.position.set(0,.78,.47);dirty.rotation.set(0,0,0)}
 steam.forEach((s,i)=>{const p=(t*.55+i/5)%1;s.visible=t>4.2;s.position.set(-.02+Math.sin(t*2+i)*.04,1.55+p*.5,-2.48);s.scale.setScalar(.5+p);s.material.opacity=(1-p)*.32});
 renderer.render(scene,camera);
};
window.filmReady=true;const start=performance.now();function loop(){if(!window.manualFrames)window.renderFrame(((performance.now()-start)/1000)%12);requestAnimationFrame(loop)}loop();
