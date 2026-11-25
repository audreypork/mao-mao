// Film scene uses the original game geometry, materials, rigs, and station assets.
import * as THREE from 'three';
import {createCatBarista} from './character-art.js?v=cat-art4';
import {stationArt} from './station-art.js';
import {gardenTree} from './garden-art.js';
import {GRID,centerOf,CUSTOMER_ENTRY} from './layout.js';
import {createCountertopSync} from './countertop-sync.js';
const scene=new THREE.Scene();scene.background=new THREE.Color('#eee9dc');
const renderer=new THREE.WebGLRenderer({canvas:document.querySelector('canvas'),antialias:true,alpha:true,preserveDrawingBuffer:true});renderer.setSize(1280,720);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.35;
const camera=new THREE.PerspectiveCamera(31,1280/720,.1,100);camera.position.set(.775,2.8,3.8);camera.lookAt(.775,1.4,-3.1);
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

const solidTop=counters[1].userData.top.geometry,solidCabinet=counters[1].userData.cabinet.geometry;
const art=stationArt({THREE,group,box,cylinder,torus,pipe,M,mat,label});
const coffee=art.station('coffee'),sink=art.station('sink'),holder=art.station('cups');
for(const [model,col] of [[sink,2],[coffee,3],[holder,4]]){const c=centerOf(col,0);model.position.set(c.x,1.145,c.z)}

// Use the game's original cups and equipment, with a hand-painted screen overlay.
for(let i=0;i<3;i++){const cup=art.cup();holder.add(cup);cup.position.set((i-1)*.32,.08,.18);cup.rotation.y=-Math.PI/2}
const overlay=document.querySelector('#paint'),ctx=overlay.getContext('2d');overlay.width=1280;overlay.height=720;
const clamp=v=>Math.max(0,Math.min(1,v)),smooth=v=>{v=clamp(v);return v*v*(3-2*v)};
const line=(...points)=>points;
function ellipse(x,y,z,rx,rz){return Array.from({length:49},(_,i)=>[x+Math.cos(i/48*Math.PI*2)*rx,y,z+Math.sin(i/48*Math.PI*2)*rz])}
const sinkLines=[
 line([-.56,.02,-.56],[.56,.02,-.56],[.56,.02,.56],[-.56,.02,.56],[-.56,.02,-.56]),
 line([-.44,.01,-.44],[.44,.01,-.44],[.44,.01,.44],[-.44,.01,.44],[-.44,.01,-.44]),
 line([0,.02,-.51],[0,.42,-.51],[0,.53,-.43],[0,.53,-.13],[0,.42,.01]),
 line([-.43,-.06,.40],[.40,-.06,.40],[.40,-.06,-.40])
];
const coffeeLines=[
 line([-.48,.08,.45],[.48,.08,.45],[.48,.08,-.45],[-.48,.08,-.45],[-.48,.08,.45]),
 line([-.42,.18,-.06],[-.42,.74,-.06],[.42,.74,-.06],[.42,.18,-.06]),
 ellipse(0,.815,-.23,.26,.26),
 line([-.31,.22,.38],[.31,.22,.38],[.31,.22,.05],[-.31,.22,.05],[-.31,.22,.38]),
 line([-.12,.5,.06],[-.12,.4,.06],[-.12,.4,.42]),
 line([.30,.56,-.02],[.40,.44,.13],[.40,.25,.23]),
 line([-.72,.03,-.34],[-.72,.45,-.34],[-.50,.45,-.34],[-.50,.03,-.34]),
 ellipse(-.61,.65,-.23,.12,.12)
];
const cupLines=[line([-.53,.08,-.35],[.53,.08,-.35],[.53,.08,.35],[-.53,.08,.35],[-.53,.08,-.35])];
for(const x of [-.32,0,.32]){cupLines.push(ellipse(x,.325,.18,.12,.12),line([x-.12,.32,.18],[x-.09,.09,.18],[x+.09,.09,.18],[x+.12,.32,.18]),line([x+.11,.27,.18],[x+.20,.27,.18],[x+.20,.15,.18],[x+.11,.15,.18]))}
const stages=[{model:sink,lines:sinkLines,color:'#528eae',start:1.5},{model:coffee,lines:coffeeLines,color:'#c5684b',start:3.7},{model:holder,lines:cupLines,color:'#5685b6',start:6}];
for(const stage of stages){const copies=new Map();stage.model.traverse(o=>{if(!o.material)return;const copy=m=>{if(!copies.has(m))copies.set(m,m.clone());return copies.get(m)};o.material=Array.isArray(o.material)?o.material.map(copy):copy(o.material)});stage.materials=[...copies.values()];}
function project(point,model){const p=new THREE.Vector3(...point).add(model.position).project(camera);return[(p.x+1)*640,(1-p.y)*360]}
// Broad, deliberately wobbly back-and-forth colouring, with no neat contour tracing.
const patch=(color,points)=>({color,points});
const rect=(x0,y0,x1,y1,z)=>[[x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z]];
stages[0].patches=[
 patch('#85938a',[[-.56,.02,-.56],[.56,.02,-.56],[.56,.02,.56],[-.56,.02,.56]]),
 patch('#45aabc',[[-.43,.03,-.40],[.43,.03,-.40],[.43,.03,.42],[-.43,.03,.42]]),
 patch('#92a59a',rect(-.035,.02,.035,.49,-.51)),
 patch('#92a59a',[[-.035,.49,-.51],[.035,.55,-.51],[.035,.55,-.10],[-.035,.49,-.10]])
];
stages[1].patches=[
 patch('#708c59',rect(-.74,.04,-.49,.46,-.05)),
 patch('#60774c',rect(-.72,.45,-.50,.65,-.18)),
 patch('#ed573a',[[-.43,.17,-.04],[-.44,.75,-.04],[-.25,.80,-.04],[.25,.78,-.04],[.43,.74,-.04],[.43,.17,-.04]]),
 patch('#bf4530',[[-.48,.08,.45],[.48,.08,.45],[.48,.18,.45],[-.48,.18,.45]]),
 patch('#8a9a8d',[[-.32,.22,.05],[.32,.22,.05],[.32,.22,.38],[-.32,.22,.38]]),
 patch('#94a394',rect(-.23,.37,-.01,.49,.08)),
 patch('#e4d393',rect(.17,.59,.29,.71,-.025)),
 patch('#9ba99d',[[.29,.58,-.02],[.43,.46,.13],[.43,.24,.23],[.37,.24,.23],[.37,.43,.13],[.26,.54,-.02]])
];
stages[2].patches=[patch('#dca05c',[[-.53,.08,-.35],[.53,.08,-.35],[.53,.08,.35],[-.53,.08,.35]])];
for(const x of [-.32,0,.32]){stages[2].patches.push(patch('#328dc0',[[x-.13,.33,.23],[x+.13,.33,.23],[x+.09,.09,.23],[x-.08,.09,.23]]))}
function scribbles(stage){const paths=[];stage.patches.forEach((patch,seed)=>{const poly=patch.points.map(p=>project(p,stage.model)),minY=Math.min(...poly.map(p=>p[1])),maxY=Math.max(...poly.map(p=>p[1]));const points=[];let row=0;for(let y=minY+3.5;y<maxY;y+=7.5){const hits=[];for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length];if((a[1]<=y&&b[1]>y)||(b[1]<=y&&a[1]>y))hits.push(a[0]+(y-a[1])*(b[0]-a[0])/(b[1]-a[1]));}hits.sort((a,b)=>a-b);if(hits.length<2)continue;const left=hits[0]+2+Math.sin(row*2.8+seed)*.6,right=hits.at(-1)-2+Math.cos(row*1.9+seed)*.6;const ends=row%2?[right,left]:[left,right];points.push([ends[0],y+Math.sin(row+seed)*.35],[ends[1],y+Math.cos(row*2+seed)*.35]);row++}if(points.length<2){points.push(...poly)}paths.push({points,color:patch.color,seed});});return paths}
// Dry coloured-pencil edges and paper grain, while the pigment stays opaque.
const pencilLayer=document.createElement('canvas');pencilLayer.width=1280;pencilLayer.height=720;const pencil=pencilLayer.getContext('2d');
const grainTile=document.createElement('canvas');grainTile.width=128;grainTile.height=128;const grain=grainTile.getContext('2d');
const noise=n=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v)};
for(let i=0;i<4400;i++){const x=noise(i*3)*128,y=noise(i*3+1)*128;grain.fillStyle=i%4===0?'rgba(40,32,20,.16)':'rgba(255,249,222,.32)';grain.fillRect(x,y,.4+noise(i+12)*1.1,.4+noise(i+33)*.9)}
const grainPattern=pencil.createPattern(grainTile,'repeat');
function pencilSegment(a,b,seed){const dx=b[0]-a[0],dy=b[1]-a[1],length=Math.hypot(dx,dy);if(length<.01)return;const nx=-dy/length,ny=dx/length,count=Math.max(2,Math.ceil(length/1.3)),edges=[[],[]];for(let i=0;i<=count;i++){const f=i/count,x=a[0]+dx*f,y=a[1]+dy*f;for(let side=0;side<2;side++){const radius=3.8+(noise(seed+i*7+side*113)-.5)*2.0,sign=side?1:-1;edges[side].push([x+nx*radius*sign,y+ny*radius*sign])}}pencil.beginPath();[...edges[0],...edges[1].reverse()].forEach((p,i)=>i?pencil.lineTo(...p):pencil.moveTo(...p));pencil.closePath();pencil.fill();}
function brush(stage,progress,opacity){if(progress<=0||opacity<=0)return;const paths=scribbles(stage),lengths=paths.map(({points})=>points.slice(1).reduce((sum,p,i)=>sum+Math.hypot(p[0]-points[i][0],p[1]-points[i][1]),0));let remaining=progress*lengths.reduce((a,b)=>a+b,0);pencil.clearRect(0,0,1280,720);
 paths.forEach(({points,color,seed},index)=>{if(remaining<=0)return;const amount=Math.min(remaining,lengths[index]);remaining-=lengths[index];pencil.fillStyle=color;let used=0;for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i],d=Math.hypot(b[0]-a[0],b[1]-a[1]),f=clamp((amount-used)/d);pencilSegment(a,[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f],seed*1000+i*97);used+=d;if(used>=amount)break}});
 pencil.globalCompositeOperation='source-atop';pencil.fillStyle=grainPattern;pencil.fillRect(0,0,1280,720);pencil.globalCompositeOperation='source-over';ctx.globalAlpha=opacity;ctx.drawImage(pencilLayer,0,0);ctx.globalAlpha=1;
}
window.renderFrame=t=>{const entrance=smooth(t/1.2);document.querySelector('#veil').style.opacity=1-entrance;ctx.clearRect(0,0,1280,720);camera.updateMatrixWorld();
 for(const stage of stages){const age=t-stage.start,reveal=smooth((age-1.3)/.1);stage.model.visible=reveal>0;for(const m of stage.materials){const tr=reveal<1;if(m.transparent!==tr){m.transparent=tr;m.needsUpdate=true}m.opacity=reveal;m.depthWrite=!tr}brush(stage,smooth(age/1.3),1-reveal);}
 const open=t>stages[0].start+1.3;counters[1].userData.top.geometry=open?sinkTopGeometry:solidTop;counters[1].userData.cabinet.geometry=open?sinkCabinetGeometry:solidCabinet;
 renderer.render(scene,camera);
};window.filmReady=true;const start=performance.now();function loop(){if(!window.manualFrames)window.renderFrame(((performance.now()-start)/1000)%10);requestAnimationFrame(loop)}loop();
