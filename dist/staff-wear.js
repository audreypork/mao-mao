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

// Bandana headband: a folded band round the head just above the eyes, dotted with cream,
// knotted at the back with two tails that poke out either side.
const EAR_OUT=.05,BAND_FRONT=.21,BAND_BACK=.02,BAND_HALF=.085,BAND_LIFT=.022;
// Centre line by angle round the head (0 = front): high on the forehead, dipping low at the sides so the
// ear roots sit above it and the floppy ears hang over it.
const BAND_DIP=.13,bandCentre=a=>BAND_BACK+(BAND_FRONT-BAND_BACK)*(1+Math.cos(a))/2-BAND_DIP*Math.sin(a)**2;
function headBandana(rig,color){
 const head=rig.head,skin=head.children[0],ray=new THREE.Raycaster(),probe=new THREE.Mesh(skin.geometry,new THREE.MeshBasicMaterial({side:THREE.DoubleSide}));
 // Where the head surface is at a given angle round the head and a height offset from the band's centre line.
 const surface=(a,offset)=>{ray.set(new THREE.Vector3(0,bandCentre(a)+offset,0),new THREE.Vector3(Math.sin(a),0,Math.cos(a)));return ray.intersectObject(probe,false)[0]??null};
 const rows=[[-1,.6],[-.5,.92],[0,1],[.5,.92],[1,.6]],steps=120,verts=[],index=[],lower=[],upper=[];
 for(let i=0;i<=steps;i++){const a=i/steps*Math.PI*2;for(const [t,puff] of rows){const hit=surface(a,t*BAND_HALF);const p=hit?hit.point.clone().addScaledVector(hit.face.normal,BAND_LIFT*puff+.004):new THREE.Vector3();verts.push(p.x,p.y,p.z);if(t===-1)lower.push(p);if(t===1)upper.push(p)}}
 for(let i=0;i<steps;i++)for(let r=0;r<rows.length-1;r++){const a=i*rows.length+r,b=a+rows.length;index.push(a,b,a+1,a+1,b,b+1)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));g.setIndex(index);g.computeVertexNormals();
 const band=new THREE.Mesh(g,mat(color));band.material.side=THREE.DoubleSide;band.castShadow=true;head.add(band);const parts=[band];
 // Soft rolled edges along the top and bottom of the fold.
 for(const edge of[lower,upper])parts.push(add(head,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(edge.slice(0,-1),true),steps,.014,8,true),color));
 // A classic bandana print: small cream dots along the band.
 const dotGeometry=new THREE.SphereGeometry(1,12,8),dotMaterial=mat('#f3e7cf'),out=new THREE.Vector3(0,0,1);
 for(let i=0;i<30;i++){const a=(i+.5)/30*Math.PI*2;for(const t of(i%2?[-.45,.45]:[0])){const hit=surface(a,t*BAND_HALF);if(!hit)continue;
  const dot=new THREE.Mesh(dotGeometry,dotMaterial);dot.position.copy(hit.point).addScaledVector(hit.face.normal,BAND_LIFT*.95+.006);dot.quaternion.setFromUnitVectors(out,hit.face.normal);dot.scale.set(.022,.022,.006);head.add(dot);parts.push(dot)}}
 // The knot at the back, with the tails sticking out to either side.
 const back=surface(Math.PI,0),knot=new THREE.Group();knot.position.copy(back.point).addScaledVector(back.face.normal,BAND_LIFT+.03);head.add(knot);parts.push(knot);
 oval(knot,color,0,0,0,.07,.07,.055);
 for(const s of[-1,1]){const tail=add(knot,cloth(rounded([[0,-.05],[0,.05],[.30,.12],[.33,-.04]],.04),.012,.012),color,s*.045,0,-.01);
  tail.quaternion.setFromUnitVectors(new THREE.Vector3(1,0,0),new THREE.Vector3(s*.72,.26,-.6).normalize());tail.rotateX(s*1.1)}
 // The floppy ears sit a little further out so they flop over the band instead of the band cutting through them.
 head.traverse(o=>{if(o.name==='dog-ear'){o.userData.bandanaRest??=o.position.x;o.position.x=o.userData.bandanaRest+Math.sign(o.userData.bandanaRest)*EAR_OUT}});
 parts.restore=()=>head.traverse(o=>{if(o.name==='dog-ear'&&o.userData.bandanaRest!==undefined)o.position.x=o.userData.bandanaRest});
 return parts}

export const STAFF_WEAR=['bandana'];
export function addStaffWear(rig,kind,color){if(rig.staffWear){for(const o of rig.staffWear)o.removeFromParent();rig.staffWear.restore?.()}rig.staffWear=kind==='bandana'?headBandana(rig,color):[];return rig}
