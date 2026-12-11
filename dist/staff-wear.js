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

// Head bandana: a thin cloth over the crown, its front edge just above the eyes, wrapping down to the
// back of the head where it ties in a knot with two tails and the folded point hanging below.
// The floppy ears come out from under the cloth at the sides.
const bandanaEdge=z=>z>-.05?.25:.25-(-.05-z)*1.05;
function headBandana(rig,color){
 const head=rig.head,skin=head.children[0],src=skin.geometry.toNonIndexed(),pos=src.attributes.position,nor=src.attributes.normal;
 const keep=[],normals=[],lift=.014;
 for(let i=0;i<pos.count;i+=3){let above=0;for(let k=0;k<3;k++)if(pos.getY(i+k)>bandanaEdge(pos.getZ(i+k)))above++;if(above<2)continue;
  for(let k=0;k<3;k++){const n=new THREE.Vector3(nor.getX(i+k),nor.getY(i+k),nor.getZ(i+k));keep.push(pos.getX(i+k)+n.x*lift,pos.getY(i+k)+n.y*lift,pos.getZ(i+k)+n.z*lift);normals.push(n.x,n.y,n.z)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(keep,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));
 const wrap=new THREE.Mesh(g,mat(color));wrap.material.side=THREE.DoubleSide;wrap.castShadow=true;head.add(wrap);
 // A slim folded hem along the edge, found by casting out from the middle of the head.
 const ray=new THREE.Raycaster(),hem=[],probe=new THREE.Mesh(skin.geometry,new THREE.MeshBasicMaterial({side:THREE.DoubleSide}));
 for(let i=0;i<96;i++){const a=i/96*Math.PI*2;let z=Math.cos(a)*.375,hit=null;
  for(let pass=0;pass<3;pass++){const y=bandanaEdge(z);ray.set(new THREE.Vector3(0,y,0),new THREE.Vector3(Math.sin(a),0,Math.cos(a)));hit=ray.intersectObject(probe,false)[0];if(!hit)break;z=hit.point.z}
  if(hit)hem.push(hit.point.clone().addScaledVector(hit.face.normal,lift))}
 const parts=[wrap];
 if(hem.length>8)parts.push(add(head,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(hem,true),160,.016,8,true),color));
 // A classic bandana print: small cream dots spread over the cloth.
 const dotGeometry=new THREE.SphereGeometry(1,12,8),dotMaterial=mat('#f3e7cf'),up=new THREE.Vector3(0,0,1);
 for(let i=0;i<70;i++){const y=1-2*(i+.5)/70,r=Math.sqrt(1-y*y),a=i*2.39996,dir=new THREE.Vector3(Math.cos(a)*r,y,Math.sin(a)*r);ray.set(new THREE.Vector3(0,0,0),dir);const hit=ray.intersectObject(probe,false)[0];
  if(!hit||hit.point.y<bandanaEdge(hit.point.z)+.05)continue;const dot=new THREE.Mesh(dotGeometry,dotMaterial);dot.position.copy(hit.point).addScaledVector(hit.face.normal,lift);dot.quaternion.setFromUnitVectors(up,hit.face.normal);dot.scale.set(.026,.026,.006);head.add(dot);parts.push(dot)}
 // The knot sits low on the back of the head; the tails and the folded point hang from it.
 const knot=new THREE.Group();knot.position.set(0,-.02,-.385);head.add(knot);parts.push(knot);
 oval(knot,color,0,0,-.01,.075,.065,.05);
 for(const s of[-1,1]){const tail=add(knot,cloth(rounded([[0,-.04],[0,.04],[.2,.07],[.24,-.05]],.03),.012,.012),color,s*.05,0,-.02);
  tail.rotation.set(0,s<0?Math.PI:0,0);tail.rotateY(.35);tail.rotateZ(-1.05)}
 const point=add(knot,cloth(rounded([[-.12,.07],[.12,.07],[0,-.13]],.03),.01,.012),color,0,-.02,-.035);point.rotation.x=-.1;
 return parts}

export const STAFF_WEAR=['bandana'];
export function addStaffWear(rig,kind,color){if(rig.staffWear)for(const o of rig.staffWear)o.removeFromParent();rig.staffWear=kind==='bandana'?headBandana(rig,color):[];return rig}
