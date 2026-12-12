import * as THREE from 'three';
import {indexTrousers} from './index-trousers.js';

// A seated pose for the shared barista/rat rig: an upright body, the bottom pushed back on the seat,
// thighs flat forward and shins hanging straight down, so the legs make a clear L with the body.
// The standing trousers are swapped for one continuous seated pair (no knee balls or seams).
export const SEAT={thighY:.215,thighR:.102,legX:.122,hemZ:.31,backZ:-.20,armLength:1.22};
// Height of the seat surface above the rat's own origin: the underside of its thighs.
export const SEAT_CONTACT=SEAT.thighY-SEAT.thighR;

let seatedGeometry;
function smin(a,b,k){const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25}
function capsule(px,py,pz,ax,ay,az,bx,by,bz,r){const abx=bx-ax,aby=by-ay,abz=bz-az,apx=px-ax,apy=py-ay,apz=pz-az,t=Math.max(0,Math.min(1,(apx*abx+apy*aby+apz*abz)/(abx*abx+aby*aby+abz*abz)));return Math.hypot(apx-abx*t,apy-aby*t,apz-abz*t)-r}
function roundBox(px,py,pz,cx,cy,cz,hx,hy,hz,r){const qx=Math.abs(px-cx)-hx+r,qy=Math.abs(py-cy)-hy+r,qz=Math.abs(pz-cz)-hz+r;return Math.hypot(Math.max(qx,0),Math.max(qy,0),Math.max(qz,0))+Math.min(Math.max(qx,qy,qz),0)-r}
function field(x,y,z){
 const {thighY:ty,thighR:tr,legX:lx,hemZ}=SEAT;
 // Seat of the trousers: a soft block tucked up under the shirt, flat underneath where it rests on the chair.
 let d=roundBox(x,y,z,0,.27,-.03,.255,.135,.175,.10);
 for(const side of [-1,1]){
  // One straight leg sticking out forward, no knee bend, with a flat hem at the front.
  const sx=side*lx,leg=Math.max(capsule(x,y,z,sx,ty,-.02,sx,ty,hemZ+.1,tr),z-hemZ);
  d=smin(d,leg,.06);
 }
 // A soft crease between the knees so the two legs read separately from the front.
 return d+.012*Math.exp(-((x/.03)**2))*THREE.MathUtils.smoothstep(z,.12,.30)*THREE.MathUtils.smoothstep(y,ty-.12,ty+.06);
}
function seatedTrouserGeometry(){
 if(seatedGeometry)return seatedGeometry;
 const vertices=[],normals=[],step=.011,origin=[-.33,-.06,-.26],nx=60,ny=48,nz=80;
 const at=(i,j,k)=>[origin[0]+i*step,origin[1]+j*step,origin[2]+k*step];
 const offsets=[[0,0,0],[1,0,0],[1,1,0],[0,1,0],[0,0,1],[1,0,1],[1,1,1],[0,1,1]],tets=[[0,5,1,6],[0,1,2,6],[0,2,3,6],[0,3,7,6],[0,7,4,6],[0,4,5,6]];
 const normal=p=>{const e=.0005;return new THREE.Vector3(field(p[0]+e,p[1],p[2])-field(p[0]-e,p[1],p[2]),field(p[0],p[1]+e,p[2])-field(p[0],p[1]-e,p[2]),field(p[0],p[1],p[2]+e)-field(p[0],p[1],p[2]-e)).normalize()};
 const triangle=(a,b,c)=>{const n=normal(a),ab=new THREE.Vector3(...b).sub(new THREE.Vector3(...a)),ac=new THREE.Vector3(...c).sub(new THREE.Vector3(...a));if(ab.cross(ac).dot(n)<0)[b,c]=[c,b];for(const p of[a,b,c]){vertices.push(...p);normals.push(...normal(p).toArray())}};
 const values=new Float32Array((nx+1)*(ny+1)*(nz+1)),id=(i,j,k)=>(i*(ny+1)+j)*(nz+1)+k;
 for(let i=0;i<=nx;i++)for(let j=0;j<=ny;j++)for(let k=0;k<=nz;k++)values[id(i,j,k)]=field(...at(i,j,k));
 for(let i=0;i<nx;i++)for(let j=0;j<ny;j++)for(let k=0;k<nz;k++){
  const p=offsets.map(([x,y,z])=>at(i+x,j+y,k+z)),v=offsets.map(([x,y,z])=>values[id(i+x,j+y,k+z)]);if(v.every(x=>x>=0)||v.every(x=>x<0))continue;
  const edge=(a,b)=>{const t=v[a]/(v[a]-v[b]);return p[a].map((x,c)=>x+(p[b][c]-x)*t)};
  for(const tet of tets){const inside=tet.filter(a=>v[a]<0),outside=tet.filter(a=>v[a]>=0);if(!inside.length||!outside.length)continue;
   if(inside.length===1){const a=inside[0];triangle(...outside.map(b=>edge(a,b)))}
   else if(inside.length===3){const a=outside[0];triangle(...inside.map(b=>edge(a,b)))}
   else{const[a,b]=inside,[c,d]=outside,A=edge(a,c),B=edge(a,d),C=edge(b,c),D=edge(b,d);triangle(A,B,C);triangle(B,D,C)}
  }
 }
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));
 seatedGeometry=indexTrousers(THREE,geo);return seatedGeometry;
}

// Switch a rig between standing and seated. The caller places the model so SEAT_CONTACT meets the seat top.
export function setSeated(rig,seated){
 const trousers=rig.trousers;if(!trousers)return;
 let state=rig.seatState;
 if(!state){
  const mesh=new THREE.Mesh(seatedTrouserGeometry(),trousers.material);mesh.castShadow=true;mesh.visible=false;trousers.parent.add(mesh);
  // Seated shoes: one soft rounded boot capping each straight leg, toe tipped up, so foot and leg read as one piece.
  const shoeMaterial=rig.limbs.leftLeg.children.find(m=>m.material)?.material;
  const shoes=[-1,1].map(side=>{const shoe=new THREE.Mesh(new THREE.SphereGeometry(1,28,20),shoeMaterial);shoe.scale.set(.09,.108,.062);shoe.position.set(side*SEAT.legX,SEAT.thighY+.012,SEAT.hemZ+.03);shoe.rotation.x=-.18;shoe.castShadow=true;shoe.visible=false;mesh.add(shoe);return shoe});
  state=rig.seatState={shoes,arms:[rig.limbs.leftArm,rig.limbs.rightArm].map(arm=>({arm,scale:arm.scale.clone()})),mesh,legs:[rig.limbs.leftLeg,rig.limbs.rightLeg].map(leg=>({leg,position:leg.position.clone()})),tail:rig.tail.rotation.clone(),seated:false};
 }
 if(state.seated===seated)return;state.seated=seated;
 trousers.visible=!seated;state.mesh.visible=seated;for(const shoe of state.shoes)shoe.visible=seated;
 for(const [i,{leg,position}] of state.legs.entries()){
  leg.rotation.set(0,0,0);
  leg.visible=!seated;leg.position.copy(position);
 }
 // Longer arms while seated, so paws reach a mug on the table.
 for(const {arm,scale} of state.arms){arm.scale.copy(scale);if(seated)arm.scale.y*=SEAT.armLength}
 // The tail slips out sideways over the seat edge instead of poking into the chair back.
 if(seated)rig.tail.rotation.set(.35,-1.05,-.25);else rig.tail.rotation.copy(state.tail);
}
