import * as THREE from 'three';
import {createStationCloseups} from './closeups.js';
import {createCafeAudio} from './audio.js';
import {initialCustomers,tickCustomers,customerMood,CUSTOMER_PATIENCE} from './customers.js?v=patience1';
import {initialStations,stationAt,stationPlacement,moveStation,interactCup,tickCoffee,tickWash} from './stations.js';
import {stationArt} from './station-art.js';
import {GRID,FOOTPRINT,CUSTOMER_ENTRY,centerOf,clampedTileAt,initialLayout,validatePlacement,movePiece,rotatePiece,fridgeBlockers,collisionBounds} from './layout.js';
const $=id=>document.getElementById(id), canvas=$('world');
const cafeAudio=createCafeAudio($('soundBtn'));
let renderer;
try{renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'})}catch(e){$('loading').hidden=true;$('webglError').hidden=false;throw e}
renderer.setPixelRatio(Math.min(window.devicePixelRatio,2));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.35;
const scene=new THREE.Scene();scene.background=new THREE.Color('#e6d3ba');scene.fog=new THREE.Fog('#e6d3ba',35,70);
const camera=new THREE.OrthographicCamera(-10,10,10,-10,.1,100);
const view={yaw:.68,pitch:.74,zoom:1,target:new THREE.Vector3(-1.25,.25,0)};
let viewport={width:innerWidth,height:innerHeight},ready=false,time=0,last=performance.now(),walkTime=0;
const mats={};
function mat(name,color,roughness=.8,metalness=0){return mats[name]??=(new THREE.MeshStandardMaterial({color,roughness,metalness}))}
const M={cream:mat('cream','#f5e9cb'),wall:mat('wall','#edcc9f'),trim:mat('trim','#bf885d'),wood:mat('wood','#bc794d'),woodDark:mat('woodDark','#79513b'),olive:mat('olive','#668571'),oliveDark:mat('oliveDark','#466859'),oliveLight:mat('oliveLight','#89a08a'),brass:mat('brass','#cba66a',.3,.65),red:mat('red','#953f38',.37),redDark:mat('redDark','#622e2c'),chrome:mat('chrome','#babdb3',.24,.72),black:mat('black','#333f3b'),tile:mat('tile','#f6ead3'),tile2:mat('tile2','#e5c9a6'),green:mat('green','#809c43'),leaf:mat('leaf','#466943'),terracotta:mat('terracotta','#b9674b'),white:mat('white','#ffefcf'),glass:mat('glass','#b4d9d1',.25),coffee:mat('coffee','#563321'),skin:mat('skin','#e6aa7f'),hair:mat('hair','#63402f'),shirt:mat('shirt','#f9e8c8'),apron:mat('apron','#647f9b'),shoe:mat('shoe','#654f3e')};
const colliders=[];
const layout=initialLayout(),furniture=new Map();
const edit={stationRotation:null,selectedStation:null,station:null,active:false,selected:null,dragging:false,candidate:null,offset:null};
function box(w,h,d,m,x=0,y=0,z=0,parent=scene){const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh}
function sphere(r,m,x=0,y=0,z=0,parent=scene,sx=1,sy=1,sz=1){const mesh=new THREE.Mesh(new THREE.SphereGeometry(r,20,14),m);mesh.position.set(x,y,z);mesh.scale.set(sx,sy,sz);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh}
function cylinder(rt,rb,h,m,x=0,y=0,z=0,parent=scene,n=24){const mesh=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,n),m);mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh}
function torus(r,t,m,x,y,z,parent=scene,arc=Math.PI*2){const mesh=new THREE.Mesh(new THREE.TorusGeometry(r,t,8,32,arc),m);mesh.position.set(x,y,z);mesh.castShadow=true;parent.add(mesh);return mesh}
function group(x=0,y=0,z=0,parent=scene){const g=new THREE.Group();g.position.set(x,y,z);parent.add(g);return g}
function pipe(points,r,m,parent=scene){const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));const mesh=new THREE.Mesh(new THREE.TubeGeometry(curve,20,r,8,false),m);mesh.castShadow=true;parent.add(mesh);return mesh}
function collider(x,z,w,d){colliders.push({minX:x-w/2,maxX:x+w/2,minZ:z-d/2,maxZ:z+d/2})}
function label(text,size,color='#79513b',font='500 70px Georgia'){const c=document.createElement('canvas');c.width=768;c.height=192;const g=c.getContext('2d');g.fillStyle=color;g.font=font;g.textAlign='center';g.textBaseline='middle';g.fillText(text,384,98);const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;const mesh=new THREE.Mesh(new THREE.PlaneGeometry(size,size/4),new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false}));return mesh}
scene.add(new THREE.HemisphereLight('#fff5da','#9d7960',2.4));const sun=new THREE.DirectionalLight('#fff2cf',4);sun.position.set(-3,12,7);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-10,right:10,top:10,bottom:-10,near:.1,far:35});sun.shadow.normalBias=.035;sun.shadow.bias=-.0001;sun.shadow.radius=4;scene.add(sun);const fill=new THREE.DirectionalLight('#d5e5dc',1.2);fill.position.set(7,6,-2);scene.add(fill);
// A cutaway room built from actual 3D surfaces. All counters share collision bounds.
box(200,.1,200,mat('ground','#e6d3ba'),0,-.67,0);box(10.05,.5,8.25,M.woodDark,0,-.36,0);box(9.9,.3,8.1,M.trim,0,-.12,0);box(9.65,.1,7.85,M.cream,0,.02,0);
for(let column=0;column<GRID.columns;column++)for(let row=0;row<GRID.rows;row++){const c=centerOf(column,row);box(GRID.size-.012,.022,GRID.size-.012,(column+row)%2?M.tile:M.tile2,c.x,.082,c.z)}
const gridOverlay=new THREE.Group();scene.add(gridOverlay);gridOverlay.visible=false;
const gridMaterial=new THREE.LineBasicMaterial({color:'#897851',transparent:true,opacity:.48,depthTest:true});
const vertices=[];for(let c=0;c<=GRID.columns;c++){const x=GRID.minX+c*GRID.size;vertices.push(x,.111,GRID.minZ,x,.111,GRID.minZ+GRID.rows*GRID.size)}for(let r=0;r<=GRID.rows;r++){const z=GRID.minZ+r*GRID.size;vertices.push(GRID.minX,.111,z,GRID.minX+GRID.columns*GRID.size,.111,z)}
const gridLines=new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(vertices,3)),gridMaterial);gridLines.renderOrder=2;gridOverlay.add(gridLines);
const tileHighlight=new THREE.Mesh(new THREE.PlaneGeometry(GRID.size-.04,GRID.size-.04),new THREE.MeshBasicMaterial({color:'#718f67',transparent:true,opacity:.45,side:THREE.DoubleSide,depthTest:false,depthWrite:false}));tileHighlight.rotation.x=-Math.PI/2;tileHighlight.renderOrder=3;tileHighlight.visible=false;scene.add(tileHighlight);
// Real geometry gives the selection a reliable thickness on every browser.
const selectionOutline=new THREE.Group();selectionOutline.visible=false;scene.add(selectionOutline);
const selectionEdges=new THREE.EdgesGeometry(new THREE.BoxGeometry(FOOTPRINT,1.15,FOOTPRINT));
const edgePositions=selectionEdges.attributes.position;
const selectionHalo=new THREE.MeshBasicMaterial({color:'#ffffff',depthTest:false,depthWrite:false,toneMapped:false});
const selectionBlue=new THREE.MeshBasicMaterial({color:'#168be0',depthTest:false,depthWrite:false,toneMapped:false});
for(let i=0;i<edgePositions.count;i+=2){const a=new THREE.Vector3().fromBufferAttribute(edgePositions,i),b=new THREE.Vector3().fromBufferAttribute(edgePositions,i+1),direction=new THREE.Vector3().subVectors(b,a),middle=new THREE.Vector3().addVectors(a,b).multiplyScalar(.5);
 for(const [radius,material,order] of [[.032,selectionHalo,4],[.019,selectionBlue,5]]){const edge=new THREE.Mesh(new THREE.CylinderGeometry(radius,radius,direction.length(),8),material);edge.position.copy(middle);edge.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),direction.clone().normalize());edge.renderOrder=order;selectionOutline.add(edge)}}
selectionEdges.dispose();


// Back wall is built around a real opening, not behind a painted-on window.
// Centered above columns 3 and 4, with clear plaster above and below.
box(3.68,2.85,.18,M.wall,-3.14,1.47,-4);
box(3.68,2.85,.18,M.wall,3.14,1.47,-4);
box(2.6,1.505,.18,M.wall,0,.7975,-4);
box(2.6,.345,.18,M.wall,0,2.7225,-4);
// C1 has a serving opening in the left wall.
box(.18,2.85,3.32,M.wall,-4.93,1.47,-2.38);box(.18,2.85,1.72,M.wall,-4.93,1.47,3.18);
box(.18,1.035,3.04,M.wall,-4.93,.5625,.80);
box(.18,.345,3.04,M.wall,-4.93,2.7225,.80);
box(10.05,.16,.25,M.trim,0,2.91,-4);box(.25,.16,8.15,M.trim,-4.93,2.91,0);
box(9.83,.13,.13,M.wood,0,.2,-3.86);box(.13,.13,7.82,M.wood,-4.8,.2,0);
// Every furniture piece occupies one square. Two drawers identify a counter module.
function buildCounter(){const g=group();g.userData.cabinet=box(1.46,.91,1.40,M.olive,0,.56,0,g);g.userData.top=box(1.49,.13,1.49,M.cream,0,1.075,0,g);box(1.32,.12,1.32,M.oliveDark,0,.16,0,g);
 for(const y of [.43,.79]){box(1.37,.33,.025,M.oliveDark,0,y,.709,g);box(1.31,.275,.025,M.olive,0,y,.728,g);box(.34,.04,.058,M.brass,0,y+.058,.751,g)}
 return g;
}
function buildOrderCounter(id){const g=group(),out=id==='order-counter',paint=out?M.olive:mat('returnTerracotta','#b96e52');box(1.40,.91,.65,paint,0,.56,-.375,g);box(1.49,.13,.745,M.cream,0,1.075,-.375,g);box(1.32,.12,.59,out?M.oliveDark:M.woodDark,0,.16,-.375,g);return g}
function buildFridge(){const g=group();box(1.41,2.16,1.34,M.cream,0,1.17,-.025,g);box(1.29,1.39,.05,M.white,0,.92,.657,g);box(1.29,.55,.05,M.white,0,1.96,.657,g);box(.07,.47,.09,M.brass,.49,1.1,.717,g);box(.07,.25,.09,M.brass,.49,1.97,.717,g);return g}
function buildBin(){const g=group();const enamel=mat('binEnamel','#526b79',.48);cylinder(.40,.33,.73,enamel,0,.48,0,g);cylinder(.425,.425,.07,M.chrome,0,.87,0,g);cylinder(.34,.34,.012,M.black,0,.912,0,g);torus(.38,.035,enamel,0,.925,0,g).rotation.x=Math.PI/2;box(.24,.06,.12,M.chrome,0,.18,.34,g);return g}
for(const piece of layout){const model=piece.kind==='bin'?buildBin():piece.kind==='fridge'?buildFridge():piece.kind==='order-counter'?buildOrderCounter(piece.id):buildCounter();model.userData.pieceId=piece.id;model.traverse(child=>child.userData.pieceId=piece.id);furniture.set(piece.id,model)}
// Extend only joined edges to the grid midpoint. Outer edges keep their overhang.
function syncCountertops(){const counters=layout.filter(p=>p.kind==='counter').map(p=>furniture.get(p.id));for(const model of counters){let left=.745,right=.745,back=.745,front=.745;for(const other of counters){if(other===model||Math.abs(other.position.y-model.position.y)>.001)continue;const dx=other.position.x-model.position.x,dz=other.position.z-model.position.z;if(Math.abs(dz)<.001&&Math.abs(Math.abs(dx)-GRID.size)<.001){if(dx<0)left=GRID.size/2;else right=GRID.size/2}if(Math.abs(dx)<.001&&Math.abs(Math.abs(dz)-GRID.size)<.001){if(dz<0)back=GRID.size/2;else front=GRID.size/2}}const top=model.userData.top;top.scale.set((left+right)/1.49,1,(back+front)/1.49);top.position.set((right-left)/2,1.075,(front-back)/2);const l=left>.745?left:.73,r=right>.745?right:.73,b=back>.745?back:.70,f=front>.745?front:.70,cabinet=model.userData.cabinet;cabinet.scale.set((l+r)/1.46,1,(b+f)/1.40);cabinet.position.set((r-l)/2,.56,(f-b)/2)}}
// Temporary per-mesh material overrides never modify shared kitchen materials.
const conflictMaterials=new Map();
const conflictMaterial=new THREE.MeshStandardMaterial({color:'#c54d45',roughness:.65,emissive:'#631911',emissiveIntensity:.16});
function clearPlacementConflicts(){for(const [mesh,material] of conflictMaterials)mesh.material=material;conflictMaterials.clear()}
function highlightPlacementConflicts(column,row,reason){clearPlacementConflicts();const candidate=layout.map(p=>p.id===edit.selected?{...p,...edit.candidate,column,row}:p);const ids=fridgeBlockers(candidate);if(reason&&!ids.length)ids.push(edit.selected);for(const id of ids){furniture.get(id)?.traverse(mesh=>{if(mesh.isMesh){conflictMaterials.set(mesh,mesh.material);mesh.material=conflictMaterial}})}}
function syncFurniture(){clearPlacementConflicts();for(const piece of layout){const p=centerOf(piece.column,piece.row),model=furniture.get(piece.id);model.position.set(p.x,0,p.z);model.rotation.y=piece.rotation*Math.PI/2}colliders.splice(0,colliders.length,...collisionBounds(layout));updateSelection()}
function updateSelection(){const p=layout.find(p=>p.id===edit.selected);selectionOutline.visible=edit.active&&!!p;if(p){const c=centerOf(p.column,p.row);selectionOutline.position.set(c.x,p.kind==='fridge'?1.15:p.kind==='bin'?.52:.62,c.z);selectionOutline.scale.set(p.kind==='bin'?.60:1,p.kind==='fridge'?1.94:p.kind==='bin'?.78:1,p.kind==='bin'?.60:1)}$('rotatePiece').hidden=!edit.active||(!edit.selectedStation&&p?.kind!=='fridge');if(edit.active&&edit.selectedStation)outlineSelectedStation()}
function positionRotateControl(){const button=$('rotatePiece'),piece=layout.find(p=>p.id===edit.selected);button.hidden=!edit.active||(!edit.selectedStation&&piece?.kind!=='fridge');if(button.hidden)return;const model=edit.selectedStation?stationModels.get(edit.selectedStation):furniture.get(piece.id),height=edit.selectedStation?.length?(edit.selectedStation==='coffee'?.87:edit.selectedStation==='cups'?.40:.72):2.3;const anchor=new THREE.Vector3(model.position.x,model.position.y+height,model.position.z).project(camera);const rect=canvas.getBoundingClientRect(),width=button.offsetWidth,heightPx=button.offsetHeight;const x=rect.left+(anchor.x+1)*rect.width/2,y=rect.top+(1-anchor.y)*rect.height/2;button.style.left=Math.max(12,Math.min(innerWidth-width-12,x-width/2))+'px';button.style.top=Math.max(72,Math.min(innerHeight-heightPx-12,y-heightPx-14))+'px'}

syncFurniture();
// The C1 service hatch faces the customer side of the left wall.
const orderZ=centerOf(CUSTOMER_ENTRY.column,CUSTOMER_ENTRY.row).z;
const hatch=group(-4.93,0,orderZ);hatch.rotation.y=Math.PI/2;
for(const x of [-.715,.715])box(.085,1.46,.27,M.wood,x,1.82,0,hatch);
box(1.515,.09,.27,M.wood,0,2.55,0,hatch);
box(1.55,.46,.08,M.cream,0,2.65,.22,hatch);const orderSign=label('ORDER',1.48,'#294635','700 160px Arial');orderSign.position.set(0,2.65,.265);orderSign.material.toneMapped=false;hatch.add(orderSign);
box(1.60,.12,.62,M.cream,0,1.10,0,hatch);
// A five-row, two-column lawn, reserved for future outdoor upgrades.
const outdoor={rows:5,columns:2,size:GRID.size,minX:GRID.minX-2*GRID.size,minZ:GRID.minZ};
box(3.1,.5,7.75,M.woodDark,-6.2,-.36,0);
box(3.1,.20,7.75,mat('grassEdge','#6d854a'),-6.2,-.06,0);
for(let r=0;r<5;r++)for(let c=0;c<2;c++)box(1.55,.045,1.55,mat('lawn'+((r+c)%2),(r+c)%2?'#a2b877':'#9db372'),outdoor.minX+(c+.5)*1.55,.065,GRID.minZ+(r+.5)*1.55);
for(const z of [-2.95,2.95]){const tree=group(-7.05,0,z);cylinder(.105,.16,1.3,M.woodDark,0,.70,0,tree,10);sphere(.67,mat('treeSage','#779854'),0,1.63,0,tree,1,1.05,1);sphere(.49,mat('treeLight','#96ad65'),-.24,1.96,.04,tree);sphere(.42,M.leaf,.32,1.60,-.08,tree);}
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
// A soft, rounded barista; limbs animate from their own pivots.
const actor=group(-.9,.10,2.53), body=group(0,0,0,actor);const limbs={};
for(const side of [-1,1]){const leg=group(side*.16,.42,0,body);cylinder(.092,.095,.29,M.oliveDark,0,-.13,0,leg);sphere(.12,M.shoe,0,-.30,.065,leg,1,.62,1.43);limbs[side<0?'leftLeg':'rightLeg']=leg}
cylinder(.25,.29,.45,M.shirt,0,.64,0,body);sphere(.245,M.shirt,0,.85,0,body,1,.64,.8);box(.37,.39,.045,M.apron,0,.62,.237,body);box(.26,.22,.045,M.apron,0,.89,.177,body);box(.15,.1,.012,mat('pocket','#819bb3'),0,.60,.267,body);for(const side of [-1,1]){const strap=box(.048,.30,.04,M.apron,side*.102,.91,.17,body);strap.rotation.x=-.28;const arm=group(side*.27,.82,0,body);cylinder(.096,.074,.23,M.shirt,0,-.105,0,arm);sphere(.08,M.skin,0,-.25,.012,arm,1,1.12,1);arm.rotation.z=-side*.12;limbs[side<0?'leftArm':'rightArm']=arm}
cylinder(.085,.095,.12,M.skin,0,1.00,0,body);sphere(.29,M.skin,0,1.25,0,body,1,1.10,.94);sphere(.299,M.hair,0,1.34,-.056,body,1,1,.91);sphere(.245,M.skin,0,1.245,.085,body,1,1,.83);sphere(.10,M.hair,-.211,1.405,.098,body,1.1,.7,1);sphere(.11,M.hair,-.084,1.473,.125,body,1.5,.68,.8);sphere(.10,M.hair,.116,1.46,.104,body,1.38,.62,.8);sphere(.073,M.skin,-.283,1.23,-.004,body,.54,.82,1);sphere(.073,M.skin,.283,1.23,-.004,body,.54,.82,1);sphere(.026,M.black,-.092,1.264,.308,body,.75,1.12,.4);sphere(.026,M.black,.092,1.264,.308,body,.75,1.12,.4);sphere(.026,M.skin,0,1.205,.334,body,1,.75,.8);sphere(.037,mat('cheek','#d58c70'),-.146,1.18,.283,body,1,.55,.17);sphere(.037,mats.cheek,.146,1.18,.283,body,1,.55,.17);sphere(.155,M.hair,0,1.65,-.05,body,1,.86,1);torus(.128,.017,M.apron,0,1.56,-.046,body).rotation.x=Math.PI/2;
// Preserve the existing human customer, then give the player a cat silhouette.
const customerTemplate=actor.clone(true),customerLimbIndices=Object.fromEntries(Object.entries(limbs).map(([name,limb])=>[name,body.children.indexOf(limb)]));
body.clear();
const fur=mat('catFur','#eda044'),furLight=mat('catCream','#ffe1ad'),stripe=mat('catStripe','#c5772d'),pink=mat('catPink','#e5a09a');
sphere(.32,fur,0,.62,0,body,1,1.10,.86);
sphere(.18,fur,0,.96,0,body,1,.85,1);
// Rounded joints overlap the torso and rotate at their centers.
for(const side of [-1,1]){const leg=group(side*.145,.38,0,body);sphere(.115,fur,0,0,0,leg);cylinder(.10,.11,.21,fur,0,-.10,0,leg);sphere(.14,furLight,0,-.245,.065,leg,1,.65,1.22);limbs[side<0?'leftLeg':'rightLeg']=leg}
box(.39,.39,.055,M.apron,0,.61,.265,body);box(.27,.20,.045,M.apron,0,.87,.195,body);box(.17,.105,.018,mat('catPocket','#90adc2'),0,.60,.301,body);
for(const side of [-1,1]){const strap=box(.05,.27,.04,M.apron,side*.108,.89,.20,body);strap.rotation.x=-.28;const arm=group(side*.25,.79,0,body);sphere(.12,fur,0,0,0,arm);cylinder(.10,.09,.20,fur,0,-.10,0,arm);sphere(.115,furLight,0,-.215,.025,arm,1,1,1);arm.rotation.z=-side*.12;limbs[side<0?'leftArm':'rightArm']=arm}
sphere(.405,fur,0,1.28,0,body,1.06,.95,.92);
for(const side of [-1,1]){const ear=group(side*.265,1.51,-.02,body);const triangle=new THREE.Shape();triangle.moveTo(-.14,0);triangle.lineTo(.14,0);triangle.lineTo(side*.035,.27);triangle.closePath();const outer=new THREE.Mesh(new THREE.ExtrudeGeometry(triangle,{depth:.14,bevelEnabled:true,bevelSize:.028,bevelThickness:.018,bevelSegments:3,steps:1}),fur);outer.castShadow=true;ear.add(outer);const inner=new THREE.Mesh(new THREE.ShapeGeometry(triangle),pink);inner.scale.set(.56,.61,1);inner.position.set(0,.045,.163);ear.add(inner);
sphere(.13,furLight,side*.098,1.155,.329,body,1.1,.80,.67);
sphere(.055,M.black,side*.148,1.30,.350,body,.80,1.10,.45);sphere(.018,M.white,side*.148-.012,1.319,.373,body);sphere(.007,M.white,side*.148+.010,1.283,.376,body);
sphere(.058,pink,side*.245,1.19,.287,body,1,.5,.24);
for(const y of [1.16,1.21])pipe([[side*.18,y,.34],[side*.33,y+.006,.355],[side*.44,y+.022,.31]],.006,M.cream,body);
pipe([[side*.366,1.30,.17],[side*.383,1.26,.17],[side*.373,1.22,.185]],.019,stripe,body)}
sphere(.032,pink,0,1.207,.417,body,1,.65,.6);
pipe([[0,1.189,.411],[0,1.157,.410],[-.027,1.141,.401]],.007,M.woodDark,body);pipe([[0,1.157,.410],[.027,1.141,.401]],.007,M.woodDark,body);
for(const x of [-.095,0,.095])pipe([[x,1.575,.228],[x*.9,1.535,.275],[x*.8,1.49,.310]],.018,stripe,body);
const catTail=group(0,.46,-.18,body);sphere(.10,fur,0,0,0,catTail);pipe([[0,0,0],[.13,.03,-.22],[.37,.14,-.32],[.44,.34,-.26],[.37,.43,-.19]],.09,fur,catTail);sphere(.091,furLight,.37,.43,-.19,catTail);
const shadow=new THREE.Mesh(new THREE.CircleGeometry(.29,32),new THREE.MeshBasicMaterial({color:'#443724',transparent:true,opacity:.11,depthWrite:false}));shadow.rotation.x=-Math.PI/2;shadow.position.y=.105;scene.add(shadow);
const player={x:actor.position.x,z:actor.position.z,radius:.25,vx:0,vz:0,angle:0};const keys=new Set();
function free(x,z,pad=player.radius){if(x< -4.58+pad||x>4.58-pad||z< -3.70+pad||z>3.72-pad)return false;return !colliders.some(c=>x+pad>c.minX&&x-pad<c.maxX&&z+pad>c.minZ&&z-pad<c.maxZ)}
function move(dx,dz){const steps=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dz))/.08));for(let i=0;i<steps;i++){if(free(player.x+dx/steps,player.z+dz/steps)){player.x+=dx/steps;player.z+=dz/steps}else{if(free(player.x+dx/steps,player.z))player.x+=dx/steps;if(free(player.x,player.z+dz/steps))player.z+=dz/steps}}}
function resetView(){view.zoom=1;resize()}
function updateCamera(){const d=20;camera.position.set(Math.sin(view.yaw)*Math.cos(view.pitch)*d,Math.sin(view.pitch)*d,Math.cos(view.yaw)*Math.cos(view.pitch)*d);camera.position.add(view.target);camera.lookAt(view.target)}
function resize(){viewport={width:innerWidth,height:innerHeight};renderer.setSize(innerWidth,innerHeight);const aspect=innerWidth/innerHeight;const half=Math.max(7.3,9.3/aspect)/view.zoom;camera.left=-half*aspect;camera.right=half*aspect;camera.top=half;camera.bottom=-half;camera.updateProjectionMatrix();updateCamera()}
resize();window.addEventListener('resize',resize);
const raycaster=new THREE.Raycaster(),plane=new THREE.Plane(new THREE.Vector3(0,1,0),-.10),pointer=new THREE.Vector2();let drag=null;
function floorPoint(clientX,clientY){const r=canvas.getBoundingClientRect();pointer.set((clientX-r.left)/r.width*2-1,-(clientY-r.top)/r.height*2+1);raycaster.setFromCamera(pointer,camera);const point=new THREE.Vector3();return raycaster.ray.intersectPlane(plane,point)}
function pickPiece(clientX,clientY){floorPoint(clientX,clientY);return raycaster.intersectObjects([...furniture.values()],true)[0]?.object.userData.pieceId}
function editMessage(message){$('arrangeMessage').textContent=message}
function placeSelected(column,row){if(!edit.active||!edit.selected)return false;const candidate=layout.map(p=>p.id===edit.selected?{...p,...edit.candidate}:p);const result=movePiece(candidate,edit.selected,column,row);if(!result.ok){editMessage(result.reason);syncFurniture();return false}Object.assign(layout.find(p=>p.id===edit.selected),candidate.find(p=>p.id===edit.selected));syncFurniture();editMessage('Drag a piece onto an empty square.');return true}
function previewHeldPiece(){const t=edit.candidate;if(!t)return;const candidate=layout.map(p=>p.id===edit.selected?{...p,...t}:p),piece=candidate.find(p=>p.id===edit.selected);const reason=validatePlacement(candidate,edit.selected,t.column,t.row),c=centerOf(t.column,t.row);tileHighlight.visible=true;tileHighlight.position.set(c.x,.116,c.z);tileHighlight.material.color.set(reason?'#b7614a':'#718f67');highlightPlacementConflicts(t.column,t.row,reason);const model=furniture.get(edit.selected);model.position.set(c.x,.13,c.z);model.rotation.y=t.rotation*Math.PI/2;selectionOutline.position.set(c.x,(piece.kind==='fridge'?1.15:piece.kind==='bin'?.52:.62)+.13,c.z);editMessage(reason||'Release to place in '+String.fromCharCode(65+t.row)+(t.column+1)+'.')}

function cancelPieceDrag(){edit.stationRotation=null;edit.station=null;edit.dragging=false;edit.candidate=null;tileHighlight.visible=false;syncFurniture();drag=null}
function rotateSelected(){if(edit.active&&edit.selectedStation){const station=countertops.stations.find(s=>s.id===edit.selectedStation);if(edit.dragging){edit.stationRotation=((edit.stationRotation??station.rotation??0)+1)%4}else{station.rotation=((station.rotation??0)+1)%4}syncStations();canvas.focus();return}const p=layout.find(p=>p.id===edit.selected);if(!edit.active||edit.station||p?.kind!=='fridge')return;if(edit.dragging){const t=edit.candidate||{column:p.column,row:p.row,rotation:p.rotation};edit.candidate={...t,rotation:(t.rotation+1)%4};drag.moved=true;previewHeldPiece();return}const result=rotatePiece(layout,p.id);if(!result.ok){editMessage(result.reason);canvas.focus();return}syncFurniture();editMessage('Piece rotated. The fridge entrance stays clear.');canvas.focus()}
function setArrange(active){clearInput();edit.station=null;edit.selectedStation=null;edit.active=active;edit.dragging=false;edit.candidate=null;gridOverlay.visible=active;tileHighlight.visible=false;actor.visible=shadow.visible=!active;$('arrangeBtn').setAttribute('aria-pressed',String(active));$('arrangeBtn').textContent=active?'✓ Finish arranging':'▦ Arrange kitchen';
 if(active){editMessage('Drag a piece onto an empty square.')}else{edit.selected=null;let closest=null;for(let r=0;r<GRID.rows;r++)for(let c=0;c<GRID.columns;c++){const p=centerOf(c,r);if(free(p.x,p.z)){const d=Math.hypot(p.x-player.x,p.z-player.z);if(!closest||d<closest.d)closest={...p,d}}}if(!free(player.x,player.z)&&closest){player.x=closest.x;player.z=closest.z;actor.position.set(player.x,.10,player.z)}}updateSelection();canvas.focus()}
$('arrangeBtn').onclick=()=>setArrange(!edit.active);$('rotatePiece').onclick=rotateSelected;
canvas.addEventListener('pointerdown',e=>{canvas.focus();drag={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false};canvas.setPointerCapture(e.pointerId);
 if(edit.active){if(pickStation(e.clientX,e.clientY))return;edit.selectedStation=null;const id=pickPiece(e.clientX,e.clientY);if(id&&!layout.find(p=>p.id===id).fixed){edit.selected=id;edit.dragging=true;edit.candidate=null;const p=layout.find(p=>p.id===id),c=centerOf(p.column,p.row),hit=floorPoint(e.clientX,e.clientY);edit.offset={x:c.x-hit.x,z:c.z-hit.z};updateSelection()}else{edit.selected=null;updateSelection()}}
});
canvas.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>7)drag.moved=true;
 if(edit.active&&edit.dragging&&drag.moved){if(edit.station){previewStation(e.clientX,e.clientY);return}const hit=floorPoint(e.clientX,e.clientY);if(!hit)return;const t=clampedTileAt(hit.x+edit.offset.x,hit.z+edit.offset.z);edit.candidate={...t,rotation:edit.candidate?.rotation??layout.find(p=>p.id===edit.selected).rotation};previewHeldPiece()}
});
canvas.addEventListener('pointerup',e=>{if(!drag||drag.id!==e.pointerId)return;if(edit.active){if(edit.station){const accepted=!drag.moved||!edit.candidate||moveStation(countertops,layout,edit.station,edit.candidate.counter);if(accepted&&edit.stationRotation!==null)countertops.stations.find(s=>s.id===edit.station).rotation=edit.stationRotation;cancelPieceDrag();return}if(edit.dragging&&drag.moved&&edit.candidate)placeSelected(edit.candidate.column,edit.candidate.row);cancelPieceDrag();return}
 drag=null});
canvas.addEventListener('pointercancel',()=>{if(edit.active)cancelPieceDrag();else drag=null});canvas.addEventListener('contextmenu',e=>e.preventDefault());canvas.addEventListener('wheel',e=>{e.preventDefault();view.zoom=THREE.MathUtils.clamp(view.zoom-e.deltaY*.0006,.75,1.45);resize()},{passive:false});
window.addEventListener('keydown',e=>{if(stationCloseups.active){if(e.key==='Escape')stationCloseups.close();return}if(e.key==='Escape'){if(edit.active){if(edit.dragging)cancelPieceDrag();else setArrange(false);return}}if(['BUTTON','SELECT','INPUT'].includes(e.target.tagName))return;const k=e.key.toLowerCase();if(edit.active){if(k==='r'){e.preventDefault();if(!e.repeat)rotateSelected()}else if(['arrowup','arrowdown','arrowleft','arrowright'].includes(k)){e.preventDefault()}return}if(k==='f'){e.preventDefault();keys.add('f');if(!e.repeat){const target=nearCounter();if(target){const station=stationAt(countertops,target.id);if(station?.id==='coffee'||station?.id==='sink'){const ready=station.id==='coffee'?countertops.brew?.remaining===0:countertops.sinkCup==='clean';if(ready&&!countertops.held){interactCup(countertops,target.id);refreshCups()}else{if(interactCup(countertops,target.id))refreshCups();stationCloseups.open(station.id)}}else if(interactCup(countertops,target.id))refreshCups()}}return}if(['arrowup','arrowleft','arrowdown','arrowright','r'].includes(k)){e.preventDefault();if(k==='r'){resetView();return}keys.add(k)}});
window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
function clearInput(){if(edit.dragging)cancelPieceDrag();keys.clear();player.vx=player.vz=0;drag=null}window.addEventListener('blur',clearInput);document.addEventListener('visibilitychange',()=>{if(document.hidden)clearInput()});
function updatePlayer(dt){let ix=(keys.has('arrowright')?1:0)-(keys.has('arrowleft')?1:0),iz=(keys.has('arrowdown')?1:0)-(keys.has('arrowup')?1:0);let dx=0,dz=0;const speed=4.0,len=Math.hypot(ix,iz);if(len>0){ix/=len;iz/=len;dx=Math.cos(view.yaw)*ix+Math.sin(view.yaw)*iz;dz=-Math.sin(view.yaw)*ix+Math.cos(view.yaw)*iz}
 const smooth=1-Math.exp(-dt*(len>0?11:13));player.vx=THREE.MathUtils.lerp(player.vx,dx*speed,smooth);player.vz=THREE.MathUtils.lerp(player.vz,dz*speed,smooth);const ox=player.x,oz=player.z;move(player.vx*dt,player.vz*dt);const moved=Math.hypot(player.x-ox,player.z-oz)/Math.max(dt,.001);if(moved>.03){const targetAngle=Math.atan2(player.vx,player.vz);const difference=Math.atan2(Math.sin(targetAngle-player.angle),Math.cos(targetAngle-player.angle));player.angle+=difference*(1-Math.exp(-dt*15));walkTime+=dt*14.5}actor.position.set(player.x,.10,player.z);actor.rotation.y=player.angle;const intensity=Math.min(1,moved/2);catTail.rotation.y=Math.sin(time*3)*.16+Math.sin(walkTime)*intensity*.12;body.position.y=Math.abs(Math.sin(walkTime))*intensity*.055+Math.sin(time*2.4)*.007*(1-intensity);body.rotation.z=Math.sin(walkTime)*intensity*.025;limbs.leftLeg.rotation.x=Math.sin(walkTime)*.55*intensity;limbs.rightLeg.rotation.x=-Math.sin(walkTime)*.55*intensity;limbs.leftArm.rotation.x=-Math.sin(walkTime)*.46*intensity;limbs.rightArm.rotation.x=Math.sin(walkTime)*.46*intensity;shadow.position.set(player.x,.11,player.z);shadow.scale.setScalar(1+Math.abs(Math.sin(walkTime))*.06*intensity)}

// Countertop contents are independent of the furniture placement model.
const countertops=initialStations(),stationModels=new Map(),cupModels=[];
const stationCloseups=createStationCloseups({state:countertops,refresh:refreshCups,clearInput,focusGame:()=>canvas.focus()});
const art=stationArt({THREE,group,box,cylinder,torus,pipe,M,mat,label});
for(const station of countertops.stations){const model=art.station(station.id);model.traverse(m=>m.userData.stationId=station.id);stationModels.set(station.id,model)}
function refreshCups(){for(const m of cupModels){m.removeFromParent();m.traverse(child=>{if(child.isMesh){child.geometry.dispose()}})}cupModels.length=0;
 const holder=countertops.stations.find(s=>s.id==='cups');
 for(let i=0;i<holder.cups;i++){const c=art.cup();stationModels.get('cups').add(c);c.position.set((i-1)*.32,.08,.04);c.rotation.y=-Math.PI/2;c.traverse(m=>m.userData.stationId='cups');cupModels.push(c)}
 for(const [id,kind] of Object.entries(countertops.loose)){const c=art.cup(kind==='dirty',kind==='coffee');furniture.get(id).add(c);c.position.set(0,1.145,layout.find(p=>p.id===id).kind==='order-counter'?-.375:0);c.traverse(m=>m.userData.looseCup=true);cupModels.push(c)}
 for(let i=0;i<countertops.returns.length;i++){const kind=countertops.returns[i],c=art.cup(kind==='dirty',kind==='coffee');furniture.get('return-counter').add(c);c.position.set((i-1)*.42,1.145,-.375);c.traverse(m=>m.userData.looseCup=true);cupModels.push(c)}
 if(countertops.brew){const c=art.cup(false,countertops.brew.remaining===0);stationModels.get('coffee').add(c);c.position.set(-.12,.22,.20);c.rotation.y=-Math.PI/2;c.traverse(m=>m.userData.stationId='coffee');cupModels.push(c)}
 if(countertops.sinkCup){const c=art.cup(countertops.sinkCup==='dirty');stationModels.get('sink').add(c);c.position.set(0,-.155,-.12);c.rotation.x=Math.PI/2;c.rotation.z=.30;c.traverse(m=>m.userData.stationId='sink');cupModels.push(c)}
 if(countertops.held){const c=art.cup(countertops.held==='dirty',countertops.held==='coffee');actor.add(c);c.position.set(0,.70,.40);cupModels.push(c)}
}
// Cut both the stone top and cabinet shell so the water is genuinely recessed.
function hollowCounterGeometry(width,height,depth,hole){const shape=new THREE.Shape();shape.moveTo(-width/2,-depth/2);shape.lineTo(width/2,-depth/2);shape.lineTo(width/2,depth/2);shape.lineTo(-width/2,depth/2);shape.closePath();const opening=new THREE.Path();opening.moveTo(-hole/2,-hole/2);opening.lineTo(-hole/2,hole/2);opening.lineTo(hole/2,hole/2);opening.lineTo(hole/2,-hole/2);opening.closePath();shape.holes.push(opening);const geometry=new THREE.ExtrudeGeometry(shape,{depth:height,bevelEnabled:false});geometry.rotateX(-Math.PI/2);geometry.translate(0,-height/2,0);return geometry}
const sinkTopGeometry=hollowCounterGeometry(1.49,.13,1.49,.97),sinkCabinetGeometry=hollowCounterGeometry(1.46,.91,1.40,1.04);
function syncSinkOpening(){const sink=countertops.stations.find(s=>s.id==='sink');let target=sink?.counter;if(edit.station==='sink'&&edit.candidate)target=stationPlacement(countertops,layout,'sink',edit.candidate.counter)?null:edit.candidate.counter;for(const p of layout){if(p.kind!=='counter')continue;const model=furniture.get(p.id);for(const [key,geometry] of [['top',sinkTopGeometry],['cabinet',sinkCabinetGeometry]]){const mesh=model.userData[key];mesh.userData.solidGeometry??=mesh.geometry;mesh.geometry=p.id===target?geometry:mesh.userData.solidGeometry}}}
function syncStations(){for(const station of countertops.stations){stationModels.get(station.id).rotation.y=(edit.station===station.id?(edit.stationRotation??station.rotation??0):(station.rotation??0))*Math.PI/2;if(edit.station===station.id&&edit.candidate)continue;const base=furniture.get(station.counter);stationModels.get(station.id).position.set(base.position.x,base.position.y+1.145,base.position.z)}}
function outlineSelectedStation(){if(!edit.active||!edit.selectedStation)return;const model=stationModels.get(edit.selectedStation);if(!model)return;const height=edit.selectedStation==='coffee'?.87:edit.selectedStation==='sink'?.72:.40;selectionOutline.visible=true;selectionOutline.scale.set(.80,height/1.15,.73);selectionOutline.position.set(model.position.x,model.position.y+height/2,model.position.z)}
function pickStation(x,y){floorPoint(x,y);const hits=raycaster.intersectObjects([...stationModels.values(),...furniture.values()],true);const hit=hits[0]?.object;if(hit?.userData.looseCup){edit.selectedStation=null;edit.selected=null;updateSelection();return true}const id=hit?.userData.stationId;if(!id)return false;edit.station=id;edit.stationRotation=countertops.stations.find(s=>s.id===id).rotation??0;edit.selectedStation=id;edit.selected=null;edit.dragging=true;edit.candidate=null;updateSelection();const model=stationModels.get(id);selectionOutline.visible=true;selectionOutline.scale.set(.78,.70,.70);selectionOutline.position.set(model.position.x,1.55,model.position.z);return true}
function previewStation(x,y){floorPoint(x,y);const hit=raycaster.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0,1,0),-1.145),new THREE.Vector3());if(!hit)return;const t=clampedTileAt(hit.x,hit.z),c=centerOf(t.column,t.row),counter=layout.find(p=>p.column===t.column&&p.row===t.row);edit.candidate={counter:counter?.id};const reason=stationPlacement(countertops,layout,edit.station,counter?.id);clearPlacementConflicts();const model=stationModels.get(edit.station);model.position.set(c.x,1.28,c.z);if(reason)model.traverse(mesh=>{if(mesh.isMesh){conflictMaterials.set(mesh,mesh.material);mesh.material=conflictMaterial}});selectionOutline.position.set(c.x,1.68,c.z);tileHighlight.visible=true;tileHighlight.position.set(c.x,1.155,c.z);tileHighlight.material.color.set(reason?'#b7614a':'#718f67');editMessage(reason||'Release to place station.')}
function nearCounter(){let best=null,distance=1.5;for(const p of layout){if(!['counter','order-counter','bin'].includes(p.kind))continue;const c=centerOf(p.column,p.row);if(p.kind==='order-counter')c.x-=.375;const dx=c.x-player.x,dz=c.z-player.z,d=Math.hypot(dx,dz);if(d<distance&&(dx*Math.sin(player.angle)+dz*Math.cos(player.angle))/Math.max(d,.01)>.35){best=p;distance=d}}return best}
function washingInRange(){if(edit.active||!keys.has('f')||(countertops.sinkCup!=='dirty'||countertops.held)||Math.hypot(player.vx,player.vz)>.15)return false;const sink=countertops.stations.find(s=>s.id==='sink'),target=nearCounter();if(target?.id!==sink.counter)return false;const c=centerOf(target.column,target.row),angle=(sink.rotation??0)*Math.PI/2,dx=player.x-c.x,dz=player.z-c.z;return dx*Math.sin(angle)+dz*Math.cos(angle)>.70&&Math.abs(dx*Math.cos(angle)-dz*Math.sin(angle))<.80}
const washBubbles=group(0,0,0,stationModels.get('sink'));
const bubbleMaterial=new THREE.MeshPhysicalMaterial({color:'#e5f7ff',transparent:true,opacity:.72,roughness:.16,metalness:0,clearcoat:1,depthWrite:false});
for(let i=0;i<18;i++){const bubble=new THREE.Mesh(new THREE.SphereGeometry(.025+(i%4)*.009,12,8),bubbleMaterial);washBubbles.add(bubble)}
function updateWashBubbles(){washBubbles.visible=!edit.active&&countertops.sinkCup==='dirty'&&washingInRange();if(!washBubbles.visible)return;washBubbles.children.forEach((bubble,i)=>{const phase=(time*1.6+i*.173)%1;const angle=i*2.4;bubble.position.set(Math.cos(angle)*(.10+(i%3)*.09),-.055+phase*.21,Math.sin(angle)*(.10+(i%4)*.06));bubble.scale.setScalar(Math.sin(phase*Math.PI)*.8+.25)})}
function updateWashTimer(){const el=$('washTimer');const ready=countertops.sinkCup==='clean';el.hidden=edit.active||(!ready&&countertops.washRemaining>=2);if(el.hidden)return;el.classList.toggle('complete',ready);el.setAttribute('aria-label',ready?'Clean cup ready':'Washing cup');el.style.setProperty('--progress',(countertops.washRemaining/2*100)+'%');const model=stationModels.get('sink'),v=new THREE.Vector3(model.position.x,2.25,model.position.z).project(camera);el.style.left=Math.max(90,Math.min(innerWidth-90,(v.x+1)*innerWidth/2))+'px';el.style.top=Math.max(70,(1-v.y)*innerHeight/2)+'px'}
function updateBrewTimer(){const el=$('brewTimer');el.hidden=!countertops.brew||countertops.brew.manual||edit.active;if(el.hidden)return;const remaining=countertops.brew.remaining;el.classList.toggle('complete',remaining<=0);el.setAttribute('aria-label',remaining<=0?'Coffee ready':'Making coffee');const model=stationModels.get('coffee'),v=new THREE.Vector3(model.position.x,model.position.y+1.08,model.position.z).project(camera);el.style.left=Math.max(90,Math.min(innerWidth-90,(v.x+1)*innerWidth/2))+'px';el.style.top=Math.max(70,(1-v.y)*innerHeight/2)+'px';el.style.setProperty('--progress',((3-remaining)/3*100)+'%')}
// Two copies of the same customer alternate at the hatch indefinitely.
const customers=initialCustomers();
const orderBadge=$('customerOrder');orderBadge.removeAttribute('role');orderBadge.insertAdjacentHTML('beforeend','<span class="customer-mood"></span><span class="patience-meter"><i></i></span>');
const angryBadges=customers.people.map(()=>{const el=document.createElement('div');el.className='customer-angry';el.textContent='😠 $0';el.hidden=true;document.body.append(el);return el});
let displayedMoney=0,payingCustomer=0;
function updateMoney(){const badge=$('moneyGain');badge.hidden=edit.active;if(customers.money!==displayedMoney){const gain=customers.money-displayedMoney;displayedMoney=customers.money;payingCustomer=customers.paidBy;$('moneyAmount').textContent='$'+displayedMoney.toLocaleString('en-AU');badge.textContent='+$'+gain;badge.getAnimations().forEach(animation=>animation.cancel());badge.animate([{opacity:1,transform:'translate(-50%,-100%)'},{opacity:0,transform:'translate(-50%,calc(-100% - 24px))'}],{duration:1400,easing:'ease-out',fill:'forwards'});}const model=customerModels[payingCustomer].model,v=new THREE.Vector3(model.position.x,2.06,model.position.z).project(camera);badge.style.left=Math.max(90,Math.min(innerWidth-90,(v.x+1)*innerWidth/2))+'px';badge.style.top=(Math.max(65,(1-v.y)*innerHeight/2)-55)+'px';}

const customerModels=[0,1,2,3].map(()=>{const model=customerTemplate.clone(true);scene.add(model);const drink=art.cup(false,true);model.add(drink);drink.position.set(0,1.03,.35);drink.visible=false;const customerLimbs={};for(const [name,index] of Object.entries(customerLimbIndices))customerLimbs[name]=model.children[0].children[index];return{model,drink,limbs:customerLimbs}});
function updateCustomers(){const serving=[-5.48,0],entry=[-5.55,3.42],returning=[-5.48,1.55];for(let i=0;i<customerModels.length;i++){const customer=customerModels[i],p=customers.people[i],sip=[-6.65,-1.8+i*.95];let from=serving,to=serving,t=1,moving=false;
 if(p.phase==='arriving'){from=entry;to=serving;t=Math.min(1,p.elapsed/1.7);moving=true}
 if(p.phase==='walking'){from=serving;to=sip;t=Math.min(1,p.elapsed/1.2);moving=true}
 if(p.phase==='drinking'){from=sip;to=sip}
 if(p.phase==='returning'){from=sip;to=returning;t=Math.min(1,p.elapsed/1.3);moving=t<1}
 if(p.phase==='leaving'||p.phase==='angry'){from=p.phase==='angry'?serving:returning;to=entry;t=Math.min(1,p.elapsed/1.7);moving=true}
 if(p.phase==='queued'){from=[-5.55,2.8+i*.16];to=from}
 customer.model.visible=!edit.active&&(p.phase!=='queued'||i===customers.people.findIndex(p=>p.phase==='queued'));
 customer.model.position.set(THREE.MathUtils.lerp(from[0],to[0],t),.10,THREE.MathUtils.lerp(from[1],to[1],t));customer.model.rotation.y=moving?Math.atan2(to[0]-from[0],to[1]-from[1]):Math.PI/2;customer.model.children[0].position.y=moving?Math.abs(Math.sin(time*11))*.035:0;customer.limbs.leftLeg.rotation.x=moving?Math.sin(time*11)*.40:0;customer.limbs.rightLeg.rotation.x=moving?-Math.sin(time*11)*.40:0;const holding=['walking','drinking','returning'].includes(p.phase);customer.drink.visible=holding;customer.drink.position.y=1.05+(p.phase==='drinking'?Math.sin(p.elapsed*7)*.035:0);customer.limbs.leftArm.rotation.x=holding?-1.1:0;customer.limbs.rightArm.rotation.x=holding?-1.1:0;}
 for(let i=0;i<angryBadges.length;i++){const el=angryBadges[i];el.hidden=edit.active||customers.people[i].phase!=='angry';if(!el.hidden){const model=customerModels[i].model,v=new THREE.Vector3(model.position.x,2.18,model.position.z).project(camera);el.style.left=((v.x+1)*innerWidth/2)+'px';el.style.top=((1-v.y)*innerHeight/2)+'px'}}
 const bubble=$('customerOrder');bubble.hidden=edit.active||customers.active<0;if(bubble.hidden)return;const mood=customerMood(customers.people[customers.active]);bubble.dataset.mood=mood.range;bubble.querySelector('.customer-mood').textContent=({happy:'☺',neutral:'😐',unhappy:'☹',angry:'😠'}[mood.range])+' $'+mood.price;bubble.querySelector('.patience-meter i').style.width=(mood.remaining/CUSTOMER_PATIENCE*100)+'%';bubble.setAttribute('aria-label','Coffee order: '+mood.range+', '+Math.ceil(mood.remaining)+' seconds remaining, pays $'+mood.price);const model=customerModels[customers.active].model,v=new THREE.Vector3(model.position.x,2.18,model.position.z).project(camera);bubble.style.left=Math.max(48,Math.min(innerWidth-48,(v.x+1)*innerWidth/2))+'px';bubble.style.top=Math.max(58,(1-v.y)*innerHeight/2)+'px'}

refreshCups();syncStations();
function frame(now){const dt=Math.min(.04,(now-last)/1000);last=now;time+=dt;if(!edit.active&&!document.hidden){if(!stationCloseups.active)updatePlayer(dt);if(tickCoffee(countertops,dt))refreshCups();if(tickCustomers(customers,countertops,dt))refreshCups()}cafeAudio.update(countertops,customers,Math.hypot(player.vx,player.vz)>.3,stationCloseups.washing,edit.active||document.hidden);syncCountertops();syncStations();syncSinkOpening();outlineSelectedStation();updateBrewTimer();updateWashTimer();updateWashBubbles();updateCustomers();updateMoney();renderer.render(scene,camera);positionRotateControl();if(!ready){ready=true;$('loading').classList.add('ready');setTimeout(()=>$('loading').hidden=true,600)}requestAnimationFrame(frame)}requestAnimationFrame(frame);
// Agent tools can inspect state and arrange furniture; character movement requires keyboard input.
if(document.modelContext?.registerTool){const lifecycle=new AbortController();const register=tool=>{try{Promise.resolve(document.modelContext.registerTool(tool,{signal:lifecycle.signal})).catch(()=>{})}catch{}};register({name:'read_kitchen_state',description:'Read the barista position and current camera angle in the 3D kitchen.',inputSchema:{type:'object',properties:{},additionalProperties:false},annotations:{readOnlyHint:true},execute:()=>({position:{x:+player.x.toFixed(2),z:+player.z.toFixed(2)},walking:Math.hypot(player.vx,player.vz)>.03,camera:{yaw:view.yaw,pitch:view.pitch,zoom:view.zoom},arranging:edit.active,customerEntry:CUSTOMER_ENTRY,grid:{columns:GRID.columns,rows:GRID.rows},outdoor:{...outdoor},pieces:layout.map(p=>({...p})),countertops:JSON.parse(JSON.stringify(countertops)),customers:{...customers}})});register({name:'set_kitchen_arrange_mode',description:'Enter or leave kitchen arrangement mode. Movement pauses while arranging.',inputSchema:{type:'object',properties:{active:{type:'boolean'}},required:['active'],additionalProperties:false},execute:input=>{if(typeof input?.active!=='boolean')throw Error('Provide a boolean active value.');setArrange(input.active);return{arranging:edit.active}}});
window.addEventListener('pagehide',()=>lifecycle.abort())}
