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

// Head bandana: cloth shrink-wrapped over the top of the head skin, a rolled hem along its edge,
// and a knot with two tails at the back.
const bandanaEdge=z=>.27-.33*(1-(z+.375)/.75);
function headBandana(rig,color){
 const head=rig.head,skin=head.children[0],src=skin.geometry.toNonIndexed(),pos=src.attributes.position,nor=src.attributes.normal;
 const keep=[],normals=[];
 for(let i=0;i<pos.count;i+=3){let above=0;for(let k=0;k<3;k++)if(pos.getY(i+k)>bandanaEdge(pos.getZ(i+k)))above++;if(above<2)continue;
  for(let k=0;k<3;k++){const n=new THREE.Vector3(nor.getX(i+k),nor.getY(i+k),nor.getZ(i+k));keep.push(pos.getX(i+k)+n.x*.02,pos.getY(i+k)+n.y*.02,pos.getZ(i+k)+n.z*.02);normals.push(n.x,n.y,n.z)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(keep,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));
 const wrap=new THREE.Mesh(g,mat(color));wrap.material.side=THREE.DoubleSide;wrap.castShadow=true;head.add(wrap);
 // Find the hem line on the head surface by casting out from the middle of the head.
 const ray=new THREE.Raycaster(),hem=[],probe=new THREE.Mesh(skin.geometry,new THREE.MeshBasicMaterial({side:THREE.DoubleSide}));
 for(let i=0;i<72;i++){const a=i/72*Math.PI*2;let z=Math.cos(a)*.375,hit=null;
  for(let pass=0;pass<3;pass++){const y=bandanaEdge(z);ray.set(new THREE.Vector3(0,y,0),new THREE.Vector3(Math.sin(a),0,Math.cos(a)));hit=ray.intersectObject(probe,false)[0];if(!hit)break;z=hit.point.z}
  if(hit)hem.push(hit.point.clone().addScaledVector(hit.face.normal,.022))}
 const parts=[wrap];
 if(hem.length>8){const tube=add(head,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(hem,true),96,.03,10,true),color);parts.push(tube)}
 // Tied on top at the front: a round knot with two perky corners, so it reads as a bandana from the café camera.
 const knot=new THREE.Group();knot.position.set(0,.405,.16);knot.rotation.x=-.25;head.add(knot);parts.push(knot);
 oval(knot,color,0,.01,0,.07,.06,.055);
 for(const s of[-1,1]){const corner=add(knot,cloth(rounded([[0,-.04],[0,.04],[.18,.08],[.16,-.04]],.026),.014,.014),color,s*.045,.01,0);corner.rotation.set(0,s<0?Math.PI:0,0);corner.rotateZ(.75)}
 return parts}

// Neckerchief: a soft roll round the collar with a triangle point over the chest.
function neckerchief(rig,color){
 const body=rig.body.getObjectByName('cat-physique')??rig.body,g=new THREE.Group();g.position.set(0,.955,.0);body.add(g);
 const roll=add(g,new THREE.TorusGeometry(.215,.042,14,40),color);roll.rotation.x=Math.PI/2;roll.scale.set(1.05,.85,1);
 const point=add(g,cloth(rounded([[-.22,0],[.22,0],[0,-.25]],.045),.012,.016),color,0,-.03,.225);point.rotation.x=-.22;
 oval(g,color,0,-.04,.25,.055,.05,.04);
 return[g]}

export const STAFF_WEAR=['bandana','neckerchief','bandana-set'];
export function addStaffWear(rig,kind,color){if(rig.staffWear)for(const o of rig.staffWear)o.removeFromParent();rig.staffWear=kind==='bandana'?headBandana(rig,color):kind==='neckerchief'?neckerchief(rig,color):kind==='bandana-set'?[...headBandana(rig,color),...neckerchief(rig,color)]:[];return rig}
