// Staff-only uniform pieces the player can't pick in the customiser, so hired dogs read as staff.
import * as THREE from 'three';
const mat=color=>new THREE.MeshStandardMaterial({color,roughness:.85});
function add(parent,geometry,color,x=0,y=0,z=0){const m=new THREE.Mesh(geometry,mat(color));m.position.set(x,y,z);m.castShadow=true;parent.add(m);return m}
function oval(parent,color,x,y,z,a,b,c){const m=add(parent,new THREE.SphereGeometry(1,24,16),color,x,y,z);m.scale.set(a,b,c);return m}
// A soft, rounded flat piece of cloth from a 2D outline.
function cloth(points,depth=.012,bevel=.012){const shape=new THREE.Shape();points.forEach(([x,y],i)=>i?shape.lineTo(x,y):shape.moveTo(x,y));shape.closePath();
 const g=new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:true,bevelThickness:bevel,bevelSize:bevel,bevelSegments:4,curveSegments:12});g.translate(0,0,-depth/2);g.computeVertexNormals();return g}
function rounded(points,r){const out=[];for(let i=0;i<points.length;i++){const p=new THREE.Vector2(...points[i]),a=new THREE.Vector2(...points[(i+points.length-1)%points.length]),b=new THREE.Vector2(...points[(i+1)%points.length]);
 const da=a.clone().sub(p).normalize().multiplyScalar(r),db=b.clone().sub(p).normalize().multiplyScalar(r);for(let t=0;t<=6;t++){const s=t/6,q=p.clone().add(da).multiplyScalar((1-s)**2).add(p.clone().multiplyScalar(2*s*(1-s))).add(p.clone().add(db).multiplyScalar(s*s));out.push([q.x,q.y])}}return out}

// Shared cream polka dots, placed on a flat cloth piece in its own coordinates.
function dots(parent,points,size=.016,z=.02){const geometry=new THREE.SphereGeometry(1,12,8),material=mat('#f3e7cf');for(const [x,y] of points){const d=new THREE.Mesh(geometry,material);d.position.set(x,y,z);d.scale.set(size,size,.005);parent.add(d)}}
const neckGroup=rig=>{const body=rig.body.getObjectByName('cat-physique')??rig.body,g=new THREE.Group();g.position.set(0,.955,0);body.add(g);return g};

// Bow tie: two soft dotted wings and a knot at the collar, like café waiting staff.
function bowTie(rig,color){
 const g=neckGroup(rig),bow=new THREE.Group();bow.position.set(0,-.045,.24);bow.rotation.x=-.25;bow.scale.setScalar(1.45);g.add(bow);
 for(const s of[-1,1]){const wing=add(bow,cloth(rounded([[0,-.04],[0,.04],[.15,.085],[.15,-.085]],.04),.03,.02),color);wing.scale.x=s;
  dots(wing,[[.07,.03],[.105,-.035],[.05,-.04]],.013,.04)}
 oval(bow,color,0,0,.02,.045,.05,.04);
 return[g]}

export const STAFF_WEAR=['bow-tie'];
export function addStaffWear(rig,kind,color){if(rig.staffWear)for(const o of rig.staffWear)o.removeFromParent();rig.staffWear=kind==='bow-tie'?bowTie(rig,color):[];return rig}
