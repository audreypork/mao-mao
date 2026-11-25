// Film scene uses the original game geometry, materials, rigs, and station assets.
import * as THREE from 'three';
import {createCatBarista} from './character-art.js?v=cat-art4';
import {stationArt} from './station-art.js';
import {gardenTree} from './garden-art.js';
import {GRID,centerOf,CUSTOMER_ENTRY} from './layout.js';
import {createCountertopSync} from './countertop-sync.js';
const scene=new THREE.Scene();scene.background=new THREE.Color('#eee9dc');
const renderer=new THREE.WebGLRenderer({canvas:document.querySelector('canvas'),antialias:true,alpha:true,preserveDrawingBuffer:true});renderer.setSize(1280,1100);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.35;
const aspect=1280/1100,half=7.4,camera=new THREE.OrthographicCamera(-half*aspect,half*aspect,half,-half,.1,100);const target=new THREE.Vector3(-1.25,.25,0);camera.position.set(Math.sin(.68)*Math.cos(.74)*20,Math.sin(.74)*20,Math.cos(.68)*Math.cos(.74)*20).add(target);camera.lookAt(target);
const mats={};
function mat(name,color,roughness=.8,metalness=0){return mats[name]??=(new THREE.MeshStandardMaterial({color,roughness,metalness}))}
const M={cream:mat('cream','#f5e9cb'),wall:mat('wall','#edcc9f'),trim:mat('trim','#bf885d'),wood:mat('wood','#bc794d'),woodDark:mat('woodDark','#79513b'),olive:mat('olive','#668571'),oliveDark:mat('oliveDark','#466859'),oliveLight:mat('oliveLight','#89a08a'),brass:mat('brass','#cba66a',.3,.65),red:mat('red','#953f38',.37),redDark:mat('redDark','#622e2c'),chrome:mat('chrome','#babdb3',.24,.72),black:mat('black','#333f3b'),tile:mat('tile','#f6ead3'),tile2:mat('tile2','#e5c9a6'),green:mat('green','#809c43'),leaf:mat('leaf','#466943'),terracotta:mat('terracotta','#b9674b'),white:mat('white','#ffefcf'),glass:mat('glass','#b4d9d1',.25),coffee:mat('coffee','#563321'),skin:mat('skin','#e6aa7f'),hair:mat('hair','#63402f'),shirt:mat('shirt','#f9e8c8'),apron:mat('apron','#647f9b'),shoe:mat('shoe','#654f3e')};
const counterPaint={main:M.olive.clone(),dark:M.oliveDark.clone()};
function box(w,h,d,m,x=0,y=0,z=0,parent=scene){const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh}
function cylinder(rt,rb,h,m,x=0,y=0,z=0,parent=scene,n=24){const mesh=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,n),m);mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh}
function torus(r,t,m,x,y,z,parent=scene,arc=Math.PI*2){const mesh=new THREE.Mesh(new THREE.TorusGeometry(r,t,8,32,arc),m);mesh.position.set(x,y,z);mesh.castShadow=true;parent.add(mesh);return mesh}
function group(x=0,y=0,z=0,parent=scene){const g=new THREE.Group();g.position.set(x,y,z);parent.add(g);return g}
function pipe(points,r,m,parent=scene){const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));const mesh=new THREE.Mesh(new THREE.TubeGeometry(curve,20,r,8,false),m);mesh.castShadow=true;parent.add(mesh);return mesh}
function label(text,size,color='#79513b',font='500 70px Georgia'){const c=document.createElement('canvas');c.width=768;c.height=192;const g=c.getContext('2d');g.fillStyle=color;g.font=font;g.textAlign='center';g.textBaseline='middle';g.fillText(text,384,98);const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;const mesh=new THREE.Mesh(new THREE.PlaneGeometry(size,size/4),new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false}));return mesh}
scene.add(new THREE.HemisphereLight('#fff5da','#9d7960',2.4));const sun=new THREE.DirectionalLight('#fff2cf',4);sun.position.set(-3,12,7);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-10,right:10,top:10,bottom:-10,near:.1,far:35});sun.shadow.normalBias=.035;sun.shadow.bias=-.0001;sun.shadow.radius=4;scene.add(sun);const fill=new THREE.DirectionalLight('#d5e5dc',1.2);fill.position.set(7,6,-2);scene.add(fill);
box(200,.1,200,mat('ground','#eee9dc'),0,-.67,0);const foundation=box(10.05,.5,8.25,M.woodDark,0,-.36,0),floorTrim=box(9.9,.3,8.1,M.trim,0,-.12,0),floorBase=box(9.65,.1,7.85,M.cream,0,.02,0);
for(let column=0;column<GRID.columns;column++)for(let row=0;row<GRID.rows;row++){const c=centerOf(column,row);box(GRID.size-.012,.022,GRID.size-.012,(column+row)%2?M.tile:M.tile2,c.x,.082,c.z)}
// Back wall is built around a real opening, not behind a painted-on window.
// Centered above columns 3 and 4, with clear plaster above and below.
box(3.68,2.85,.18,M.wall,-3.14,1.47,-4);
const rightBackWall=box(3.68,2.85,.18,M.wall,3.14,1.47,-4);
box(2.6,1.505,.18,M.wall,0,.7975,-4);
box(2.6,.345,.18,M.wall,0,2.7225,-4);
// C1 has a serving opening in the left wall.
box(.18,2.85,3.32,M.wall,-4.93,1.47,-2.38);box(.18,2.85,1.72,M.wall,-4.93,1.47,3.18);
box(.18,1.035,3.04,M.wall,-4.93,.5625,.80);
box(.18,.345,3.04,M.wall,-4.93,2.7225,.80);
const backCornice=box(10.05,.16,.25,M.trim,0,2.91,-4);box(.25,.16,8.15,M.trim,-4.93,2.91,0);
const backSkirting=box(9.83,.13,.13,M.wood,0,.2,-3.86);box(.13,.13,7.82,M.wood,-4.8,.2,0);
// Every furniture piece occupies one square. Two drawers identify a counter module.
function buildCounter(){const g=group();g.userData.cabinet=box(1.46,.91,1.40,counterPaint.main,0,.56,0,g);g.userData.top=box(1.49,.13,1.49,M.cream,0,1.075,0,g);box(1.32,.12,1.32,counterPaint.dark,0,.16,0,g);
 for(const y of [.43,.79]){box(1.37,.33,.025,counterPaint.dark,0,y,.709,g);box(1.31,.275,.025,counterPaint.main,0,y,.728,g);box(.34,.04,.058,M.brass,0,y+.058,.751,g)}
 return g;
}
function buildOrderCounter(id){const g=group(),out=id==='order-counter',paint=out?M.olive:mat('returnTerracotta','#b96e52');box(1.40,.91,.65,paint,0,.56,-.375,g);box(1.49,.13,.745,M.cream,0,1.075,-.375,g);box(1.32,.12,.59,out?M.oliveDark:M.woodDark,0,.16,-.375,g);return g}
function buildFridge(){const g=group();box(1.41,2.16,1.34,M.cream,0,1.17,-.025,g);box(1.29,1.39,.05,M.white,0,.92,.657,g);box(1.29,.55,.05,M.white,0,1.96,.657,g);box(.07,.47,.09,M.brass,.49,1.1,.717,g);box(.07,.25,.09,M.brass,.49,1.97,.717,g);const ice=label('ICE',.38);ice.position.set(-.18,1.96,.70);g.add(ice);g.userData.freezer=ice;ice.visible=false;return g}
function buildBin(){const g=group();const enamel=mat('binEnamel','#526b79',.48);cylinder(.40,.33,.73,enamel,0,.48,0,g);cylinder(.425,.425,.07,M.chrome,0,.87,0,g);cylinder(.34,.34,.012,M.black,0,.912,0,g);torus(.38,.035,enamel,0,.925,0,g).rotation.x=Math.PI/2;box(.24,.06,.12,M.chrome,0,.18,.34,g);return g}

const counters=[];for(let col=1;col<6;col++){const g=buildCounter(),c=centerOf(col,0);g.position.set(c.x,0,c.z);counters.push(g)}createCountertopSync()(counters,GRID.size);
for(const [id,row] of [['order-counter',2],['return-counter',3]]){const g=buildOrderCounter(id),c=centerOf(0,row);g.position.set(c.x,0,c.z);g.rotation.y=Math.PI/2}
const bin=buildBin(),bc=centerOf(0,4);bin.position.set(bc.x,0,bc.z);
// The C1 service hatch faces the customer side of the left wall.
const orderZ=centerOf(CUSTOMER_ENTRY.column,CUSTOMER_ENTRY.row).z;
const hatch=group(-4.93,0,orderZ);hatch.rotation.y=Math.PI/2;
for(const x of [-.715,.715])box(.085,1.46,.27,M.wood,x,1.82,0,hatch);
box(1.515,.09,.27,M.wood,0,2.55,0,hatch);
box(1.55,.46,.08,M.cream,0,2.65,.22,hatch);const orderSign=label('ORDER',1.48,'#294635','700 160px Arial');orderSign.position.set(0,2.65,.265);orderSign.material.toneMapped=false;hatch.add(orderSign);
box(1.60,.12,.62,M.cream,0,1.10,0,hatch);

const outdoor={minX:GRID.minX-2*GRID.size};const gardenModels=group();
box(3.1,.5,7.75,M.woodDark,GRID.minX-1.55,-.36,0,gardenModels);box(3.1,.20,7.75,mat('grassEdge','#6d854a'),GRID.minX-1.55,-.06,0,gardenModels);
for(let r=0;r<5;r++)for(let c=0;c<2;c++)box(1.55,.045,1.55,mat('lawn'+((r+c)%2),(r+c)%2?'#a2b877':'#9db372'),outdoor.minX+(c+.5)*1.55,.065,GRID.minZ+(r+.5)*1.55,gardenModels);
for(const z of [-2.95,2.95]){const tree=gardenTree();tree.position.set(outdoor.minX+.7,0,z);gardenModels.add(tree)}
const returnsHatch=group(-4.93,0,1.55);returnsHatch.rotation.y=Math.PI/2;
for(const x of [-.715,.715])box(.085,1.46,.27,M.wood,x,1.82,0,returnsHatch);
box(1.515,.09,.27,M.wood,0,2.55,0,returnsHatch);box(1.60,.12,.62,M.cream,0,1.10,0,returnsHatch);

// Shorter recessed window centered on the two middle grid columns.
const windowFrame=group(0,2.05,-4);
const recess=mat('windowRecess','#99704e');
for(const x of [-1.30,1.30]){box(.10,1.10,.28,recess,x,0,0,windowFrame);box(.065,1.065,.06,M.cream,x,0,.155,windowFrame)}
for(const y of [-.50,.50]){box(2.70,.10,.28,recess,0,y,0,windowFrame);box(2.66,.065,.06,M.cream,0,y,.155,windowFrame)}
box(.055,.96,.075,M.cream,0,0,.13,windowFrame);
box(2.81,.08,.37,M.cream,0,-.56,.085,windowFrame);
// A daylight gradient sits outside the opening and is visible through the glass.
const daylightCanvas=document.createElement('canvas');daylightCanvas.width=4;daylightCanvas.height=256;
const daylightContext=daylightCanvas.getContext('2d'),daylightGradient=daylightContext.createLinearGradient(0,0,0,256);
daylightGradient.addColorStop(0,'#a6cede');daylightGradient.addColorStop(.65,'#e6eee1');daylightGradient.addColorStop(1,'#bdcdb1');daylightContext.fillStyle=daylightGradient;daylightContext.fillRect(0,0,4,256);
const daylightTexture=new THREE.CanvasTexture(daylightCanvas);daylightTexture.colorSpace=THREE.SRGBColorSpace;
const daylight=new THREE.Mesh(new THREE.PlaneGeometry(2.62,1.02),new THREE.MeshBasicMaterial({map:daylightTexture}));daylight.position.set(0,0,-.18);windowFrame.add(daylight);
const windowGlass=new THREE.MeshPhysicalMaterial({color:'#e1f4f3',roughness:.07,metalness:0,transmission:.88,thickness:.035,ior:1.5,clearcoat:1,clearcoatRoughness:.06,side:THREE.DoubleSide});
for(const x of [-.646,.646]){const pane=new THREE.Mesh(new THREE.BoxGeometry(1.235,.90,.025),windowGlass);pane.position.set(x,0,.03);pane.castShadow=false;windowFrame.add(pane)}
// Small, solid latch on the frame instead of artificial diagonal shine strips.
box(.055,.15,.05,M.brass,.07,-.08,.19,windowFrame);
function hollowCounterGeometry(width,height,depth,hole){const shape=new THREE.Shape();shape.moveTo(-width/2,-depth/2);shape.lineTo(width/2,-depth/2);shape.lineTo(width/2,depth/2);shape.lineTo(-width/2,depth/2);shape.closePath();const opening=new THREE.Path();opening.moveTo(-hole/2,-hole/2);opening.lineTo(-hole/2,hole/2);opening.lineTo(hole/2,hole/2);opening.lineTo(hole/2,-hole/2);opening.closePath();shape.holes.push(opening);const geometry=new THREE.ExtrudeGeometry(shape,{depth:height,bevelEnabled:false});geometry.rotateX(-Math.PI/2);geometry.translate(0,-height/2,0);return geometry}
const sinkTopGeometry=hollowCounterGeometry(1.49,.13,1.49,.97),sinkCabinetGeometry=hollowCounterGeometry(1.46,.91,1.40,1.04);

counters[1].userData.top.geometry=sinkTopGeometry;counters[1].userData.cabinet.geometry=sinkCabinetGeometry;
const art=stationArt({THREE,group,box,cylinder,torus,pipe,M,mat,label});
const coffee=art.station('coffee'),sink=art.station('sink'),holder=art.station('cups');
for(const [model,col] of [[sink,2],[coffee,3],[holder,4]]){const c=centerOf(col,0);model.position.set(c.x,1.145,c.z)}
// Actual cups travel between their source and destination; none are duplicated.
const cleanCups=Array.from({length:3},(_,i)=>{const cup=art.cup();scene.add(cup);cup.position.set(2.325+(i-1)*.32,1.225,-2.92);cup.rotation.y=-Math.PI/2;return cup});
const brewCup=art.cup(false,true),dirty=art.cup(true);scene.add(brewCup,dirty);
const cats=Array.from({length:3},()=>createCatBarista());cats.forEach(c=>scene.add(c.model));cats[0].setExpression('happy');cats[1].setFurColors(['#d8d2c5','#8e8a83','#f3eade']);cats[1].setApronColor('#6d8270');cats[2].setFurColors(['#726155','#493d36','#bfa58a']);cats[2].setApronColor('#b88c52');cats[2].setExpression('button');
const arrivalMaterials=cats.map(cat=>{const copies=new Map();cat.model.traverse(mesh=>{if(!mesh.material)return;const copy=material=>{if(!copies.has(material)){const clone=material.clone();clone.userData.arrivalOpacity=material.opacity;copies.set(material,clone)}return copies.get(material)};mesh.material=Array.isArray(mesh.material)?mesh.material.map(copy):copy(mesh.material)});return [...copies.values()]});
const clamp=v=>Math.max(0,Math.min(1,v)),smooth=v=>{v=clamp(v);return v*v*(3-2*v)};
// Timed, separated walking lanes keep the three jobs readable.
const jobs=[
 {arrive:2.3,pick:3.15,start:3.8,end:7.8,place:8.25,finish:8.9,cup:dirty,source:[-4.25,1.145,1.55],target:[-.775,1.03,-3.0],startAngle:-Math.PI/2,endAngle:Math.PI,path:[[-3.35,1.55],[-1.85,1.55],[-1.85,-1.8],[-.775,-1.9]]},
 {arrive:3.8,pick:4.65,start:5.3,end:9.6,place:10.05,finish:10.7,cup:brewCup,source:[.655,1.365,-2.86],target:[-4.25,1.145,0],startAngle:Math.PI,endAngle:-Math.PI/2,path:[[.775,-1.9],[.775,-.35],[-3.35,-.35],[-3.35,0]]},
 {arrive:5.3,pick:6.15,start:6.8,end:10.5,place:10.95,finish:11.6,cup:cleanCups[1],source:[2.325,1.225,-2.92],target:[.655,1.365,-2.86],startAngle:Math.PI,endAngle:Math.PI,path:[[2.325,-1.9],[2.325,-1.05],[.775,-1.05],[.775,-1.9]]}
];
function route(job,t){const points=job.path,lengths=points.slice(1).map((p,i)=>Math.hypot(p[0]-points[i][0],p[1]-points[i][1])),total=lengths.reduce((a,b)=>a+b,0);let distance=smooth((t-job.start)/(job.end-job.start))*total;for(let i=0;i<lengths.length;i++){if(distance<=lengths[i]||i===lengths.length-1){const p=points[i],q=points[i+1],f=clamp(distance/lengths[i]);return{x:p[0]+(q[0]-p[0])*f,z:p[1]+(q[1]-p[1])*f,angle:Math.atan2(q[0]-p[0],q[1]-p[1])}}distance-=lengths[i]}}
function turn(a,b,f){return a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*clamp(f)}
window.setTransparentFilm=()=>{window.transparentFilm=true;scene.background=null;renderer.setClearColor(0x000000,0);for(const mesh of scene.children)if(mesh.material===mats.ground)mesh.visible=false;document.body.style.background='transparent';document.documentElement.style.background='transparent';document.querySelector('#veil').style.display='none'};
window.renderFrame=t=>{
 if(window.transparentFilm)renderer.domElement.style.opacity=smooth((t-.3)/1.8);
 document.querySelector('#veil').style.opacity=1-smooth((t-.3)/1.8);
 cats.forEach((cat,i)=>{const job=jobs[i],age=t-job.arrive,fall=clamp(age/.45),landing=clamp((age-.45)/.25),fade=smooth(age/.34),pose=route(job,t),walking=t>job.start&&t<job.end;
  cat.model.visible=age>=0;cat.model.position.set(pose.x,.1+.95*(1-fall*fall)+.09*Math.sin(landing*Math.PI),pose.z);
  let angle=pose.angle;if(t<job.start)angle=turn(job.startAngle,pose.angle,smooth((t-(job.start-.3))/.3));else if(t>job.end-.35)angle=turn(pose.angle,job.endAngle,smooth((t-(job.end-.35))/.35));cat.model.rotation.y=angle;
  const squash=.045*Math.sin(landing*Math.PI);cat.model.scale.set(1+squash,1-squash,1+squash);
  cat.body.position.y=walking?Math.abs(Math.sin(t*10))*.035:Math.sin(t*2.4+i)*.008;
  cat.limbs.leftLeg.rotation.x=walking?Math.sin(t*10)*.4:0;cat.limbs.rightLeg.rotation.x=-cat.limbs.leftLeg.rotation.x;
  const holding=smooth((t-job.pick)/.3)*(1-smooth((t-job.finish)/.35));cat.limbs.leftArm.rotation.x=cat.limbs.rightArm.rotation.x=-1.15*holding;cat.tail.rotation.y=Math.sin(t*3+i)*.16;
  for(const material of arrivalMaterials[i]){const transparent=fade<1;if(material.transparent!==transparent){material.transparent=transparent;material.needsUpdate=true}material.opacity=material.userData.arrivalOpacity*fade;material.depthWrite=!transparent}
  cat.model.updateMatrixWorld(true);const hand=cat.body.localToWorld(new THREE.Vector3(0,.82,.46)),source=new THREE.Vector3(...job.source),target=new THREE.Vector3(...job.target);
  if(t<job.start)job.cup.position.copy(source).lerp(hand,smooth((t-job.pick)/(job.start-job.pick)));
  else if(t<job.place)job.cup.position.copy(hand);
  else job.cup.position.copy(hand).lerp(target,smooth((t-job.place)/(job.finish-job.place)));
  job.cup.rotation.set(0,0,0);
 });
 renderer.render(scene,camera);
};
window.filmReady=true;const start=performance.now();function loop(){if(!window.manualFrames)window.renderFrame(((performance.now()-start)/1000)%14);requestAnimationFrame(loop)}loop();
