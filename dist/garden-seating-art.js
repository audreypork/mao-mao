import * as THREE from 'three';
import {softBox,softCyl} from './soft-shapes.js';

// Garden table sets for seated rats, and the coffee-grounds flower bed. Colours come from the garden
// already in the game (chair wood, trunk brown, slat green, lawn and tree greens) and the café room.
export const GARDEN={wood:'#bc794d',dark:'#79513b',green:'#668571',light:'#d9a473',cream:'#f3e6cf',leaf:'#779854',leafLight:'#96ad65',leafDark:'#466943',soil:'#7a5a44',grounds:'#4a3426'};
// Chairs are sized for a seated rat: thighs on the seat, shins hanging, shoes just off the grass.
export const CHAIR_SEAT_Y=.28;
export const TABLE_TOP_Y=.74;

const materials=new Map();
function mat(color){if(!materials.has(color))materials.set(color,new THREE.MeshStandardMaterial({color,roughness:.82}));return materials.get(color)}
function add(g,geometry,color,x=0,y=0,z=0){const m=new THREE.Mesh(geometry,mat(color));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;g.add(m);return m}
const sbox=(g,w,h,d,r,color,x,y,z)=>add(g,softBox(THREE,w,h,d,r),color,x,y,z);
const scyl=(g,r1,r2,h,r,color,x,y,z,seg)=>add(g,softCyl(THREE,r1,r2,h,r,seg),color,x,y,z);
function leg(g,color,x,z,top,r=.034){return scyl(g,r,r*1.1,top,r*.6,color,x,top/2,z,16)}

// Chairs face +z (a rat sitting in one faces +z); the back is at -z.
export function gardenSetChair(style='wood'){
 const g=new THREE.Group(),y=CHAIR_SEAT_Y;
 if(style==='wood'){
  // The existing garden chair, rat-sized and softened: wood seat, trunk-brown legs, two green back slats.
  for(const x of [-.22,.22])for(const z of [-.18,.2])leg(g,GARDEN.dark,x,z,y-.03);
  sbox(g,.6,.07,.52,.03,GARDEN.wood,0,y-.035,.01);
  for(const x of [-.235,.235])scyl(g,.03,.03,.66,.02,GARDEN.dark,x,y+.30,-.245,14);
  for(const h of [.36,.55])sbox(g,.56,.12,.05,.024,GARDEN.green,0,y+h,-.245);
 }else if(style==='green'){
  // Painted garden chair: one rounded green shell with a soft hoop back.
  for(const x of [-.21,.21])for(const z of [-.17,.19])leg(g,GARDEN.green,x,z,y-.03,.03);
  sbox(g,.6,.08,.52,.035,GARDEN.green,0,y-.04,.01);
  const back=new THREE.Mesh(new THREE.TorusGeometry(.25,.035,12,40,Math.PI),mat(GARDEN.green));back.position.set(0,y+.30,-.25);back.castShadow=true;g.add(back);
  for(const x of [-.25,.25])scyl(g,.035,.035,.32,.02,GARDEN.green,x,y+.15,-.25,14);
  sbox(g,.44,.22,.04,.02,GARDEN.green,0,y+.34,-.25);
 }else{
  // Cosy chair: light wood frame with a plump cream cushion and back pad.
  for(const x of [-.23,.23])for(const z of [-.19,.2])leg(g,GARDEN.light,x,z,y-.08,.038);
  sbox(g,.62,.06,.54,.025,GARDEN.light,0,y-.095,.0);
  sbox(g,.58,.09,.5,.045,GARDEN.cream,0,y-.045,.02);
  sbox(g,.62,.5,.07,.035,GARDEN.light,0,y+.22,-.26);
  sbox(g,.52,.34,.06,.03,GARDEN.cream,0,y+.24,-.215);
 }
 return g;
}
export function gardenSetTable(style='wood'){
 const g=new THREE.Group(),top=TABLE_TOP_Y;
 if(style==='wood'){
  scyl(g,.46,.46,.07,.03,GARDEN.wood,0,top-.035,0,48);
  scyl(g,.055,.065,top-.07,.03,GARDEN.dark,0,(top-.07)/2,0,20);
  scyl(g,.24,.26,.05,.02,GARDEN.dark,0,.025,0,32);
 }else if(style==='green'){
  scyl(g,.46,.44,.06,.028,GARDEN.cream,0,top-.03,0,48);
  scyl(g,.05,.05,top-.06,.025,GARDEN.green,0,(top-.06)/2,0,20);
  for(const a of [0,2.09,4.19]){const foot=sbox(g,.34,.05,.07,.024,GARDEN.green,Math.cos(a)*.15,.025,Math.sin(a)*.15);foot.rotation.y=-a}
 }else{
  sbox(g,.86,.08,.86,.04,GARDEN.light,0,top-.04,0);
  for(const x of [-.33,.33])for(const z of [-.33,.33])leg(g,GARDEN.light,x,z,top-.08,.042);
 }
 return g;
}
// A table with two chairs facing each other along x. Seats are returned so rats can be placed on them.
export function gardenTableSet(style='wood'){
 const g=new THREE.Group(),table=gardenSetTable(style);g.add(table);const seats=[];
 for(const side of [-1,1]){const chair=gardenSetChair(style);chair.position.set(side*.66,0,0);chair.rotation.y=side>0?-Math.PI/2:Math.PI/2;g.add(chair);seats.push({x:side*.66,z:0,y:CHAIR_SEAT_Y,yaw:chair.rotation.y,backOffset:-.03})}
 g.userData.seats=seats;return g;
}

// Flower bed: soil with leafy clumps and flowers. state: 'healthy' | 'wilting' | 'dead'.
// grounds (0..1) shows how much fresh coffee grounds is spread on the soil.
export function gardenFlowerBed(state='healthy',{grounds=0,style='planter'}={}){
 const g=new THREE.Group(),w=1.3,d=.62;let soilY;
 if(style==='planter'){sbox(g,w,.26,d,.06,GARDEN.wood,0,.13,0);sbox(g,w-.14,.06,d-.14,.03,GARDEN.soil,0,.25,0);soilY=.28}
 else{
  // An in-ground bed: a soft mound of soil sunk into the lawn, no border.
  const mound=add(g,new THREE.SphereGeometry(1,40,20,0,Math.PI*2,0,Math.PI/2),GARDEN.soil,0,0,0);mound.scale.set(w*.55,.16,d*.62);soilY=.12;
 }
 const rng=seeded(11);
 if(grounds>0)for(let i=0;i<Math.round(46*grounds);i++){const x=(rng()-.5)*(w-.3),z=(rng()-.5)*(d-.22),y=style==='planter'?soilY:.16*Math.sqrt(Math.max(0,1-(x/(w*.55))**2-(z/(d*.62))**2));const c=add(g,new THREE.SphereGeometry(1,8,6),GARDEN.grounds,x,y,z);c.scale.set(.028,.014,.028)}
 const leafColor={healthy:['#5f8a45',GARDEN.leaf,GARDEN.leafDark],wilting:['#a89a4e','#b8a35c','#93884a'],dead:['#8a7458','#97805f','#7a6650']}[state];
 const petals={healthy:['#e9776c','#f2b45a','#fff8ed','#e98a9a'],wilting:['#c98e72','#d0a866','#d6c4a3','#c08372'],dead:['#8f735e','#8a7258','#8f7a66','#86705f']}[state];
 const stemColor={healthy:'#5f8a45',wilting:'#a39a52',dead:'#7d6a4e'}[state],droop={healthy:0,wilting:1,dead:1.5}[state];
 // Leafy clumps along the bed; they slump and brown as the bed dries out.
 for(const [x,z,r] of [[-.45,-.08,.16],[-.15,.1,.15],[.15,-.1,.17],[.45,.08,.15],[-.3,.12,.11],[.3,-.12,.11]]){const k=state==='healthy'?1:state==='wilting'?.8:.55;const c=add(g,new THREE.SphereGeometry(1,20,14),leafColor[Math.floor(rng()*3)],x,soilY,z);c.scale.set(r,r*.75*k,r*.9)}
 const spots=[[-.5,.02,.40],[-.32,-.12,.46],[-.12,.08,.42],[.08,-.1,.48],[.28,.1,.43],[.48,-.04,.40],[-.22,.16,.34],[.2,-.16,.36]];
 spots.forEach(([x,z,h],i)=>{
  const flower=new THREE.Group();flower.position.set(x,soilY,z);g.add(flower);const dir=i%2?1:-1;
  // Stems bend from the base: a wilting flower nods, a dead one hangs to the soil.
  const path=new THREE.QuadraticBezierCurve3(new THREE.Vector3(0,0,0),new THREE.Vector3(0,h*.75,0),new THREE.Vector3(droop*.13*dir,h-droop*.17,droop*.05));
  const stem=new THREE.Mesh(new THREE.TubeGeometry(path,16,.016,8,false),mat(stemColor));stem.castShadow=true;flower.add(stem);
  const head=new THREE.Group();head.position.copy(path.getPoint(1));head.rotation.z=-dir*droop*.95;head.rotation.x=droop*.3;flower.add(head);
  const n=state==='dead'?3:5,size=state==='dead'?.045:state==='wilting'?.058:.07,color=petals[i%4];
  for(let p=0;p<n;p++){const a=p/n*Math.PI*2+i,petal=add(head,new THREE.SphereGeometry(1,14,10),color,Math.cos(a)*size,0,Math.sin(a)*size);petal.scale.set(size*.85,.026,size*.6);petal.rotation.y=-a;if(state!=='healthy')petal.rotation.z=.45}
  add(head,new THREE.SphereGeometry(1,14,10),state==='dead'?'#5d4636':'#f2c98a',0,.014,0).scale.set(.032,.026,.032);
 });
 if(state!=='healthy')for(let i=0;i<(state==='dead'?9:4);i++){const p=add(g,new THREE.SphereGeometry(1,10,8),petals[i%4],(rng()-.5)*(w-.3),soilY+.01,(rng()-.5)*(d-.22));p.scale.set(.04,.01,.028);p.rotation.y=rng()*3}
 return g;
}
function seeded(seed){return()=>{seed=(seed*16807)%2147483647;return(seed-1)/2147483646}}
