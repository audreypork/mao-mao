// Cache the bind pose and weights; convert each joint rotation only once per pose.
export function createTrouserAnimation(THREE,mesh,limbs){
 const positions=mesh.geometry.attributes.position,normals=mesh.geometry.attributes.normal;
 const base=positions.array.slice(),baseNormals=normals.array.slice(),vertices=[];
 const joints=[limbs.leftLeg,limbs.rightLeg],rotations=joints.map(()=>new THREE.Quaternion());
 const previous=joints.map(()=>new THREE.Euler(NaN,NaN,NaN));
 const v=new THREE.Vector3(),n=new THREE.Vector3();
 for(let i=0;i<positions.count;i++){
  const weight=1-THREE.MathUtils.smoothstep(base[i*3+1],.12,.30);
  if(weight>0)vertices.push({i,weight,joint:base[i*3]<0?0:1});
 }
 return()=>{
  if(joints.every((joint,i)=>joint.rotation.equals(previous[i])))return;
  for(let i=0;i<joints.length;i++){previous[i].copy(joints[i].rotation);rotations[i].setFromEuler(joints[i].rotation)}
  for(const {i,weight,joint} of vertices){
   const offset=i*3,x=base[offset],y=base[offset+1],z=base[offset+2],pivot=joints[joint].position,q=rotations[joint];
   v.set(x,y,z).sub(pivot).applyQuaternion(q).add(pivot);
   positions.setXYZ(i,x+(v.x-x)*weight,y+(v.y-y)*weight,z+(v.z-z)*weight);
   n.fromArray(baseNormals,offset);v.copy(n).applyQuaternion(q);n.lerp(v,weight).normalize();normals.setXYZ(i,n.x,n.y,n.z);
  }
  positions.needsUpdate=true;normals.needsUpdate=true;
 };
}
