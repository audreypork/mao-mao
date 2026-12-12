// Cache the bind pose and weights; convert each joint rotation only once per pose.
// A joint may carry userData.seat = {hip,knee,H,K}: a sitting "L" (thigh along the seat, shin hanging),
// bending at the hip (body height H) and at the knee (body height K). auds (Dec 12): legs bend at the knees on the bench.
// shin>1 stretches the bit below the knee a touch, so the stubby legs read as dangling.
export function seatPoint(y,z,{hip,knee,H,K,shin=1},lower=false){
 if(lower||y<K){const ry=(y-K)*shin,rz=z;y=K+ry*Math.cos(knee)-rz*Math.sin(knee);z=ry*Math.sin(knee)+rz*Math.cos(knee)}
 const ry=y-H,rz=z;return[H+ry*Math.cos(hip)-rz*Math.sin(hip),ry*Math.sin(hip)+rz*Math.cos(hip)];
}
export function createTrouserAnimation(THREE,mesh,limbs){
 const positions=mesh.geometry.attributes.position,normals=mesh.geometry.attributes.normal;
 const base=positions.array.slice(),baseNormals=normals.array.slice(),vertices=[];
 const joints=[limbs.leftLeg,limbs.rightLeg],rotations=joints.map(()=>new THREE.Quaternion());
 const previous=joints.map(()=>new THREE.Euler(NaN,NaN,NaN)),previousSeat=joints.map(()=>'');
 const v=new THREE.Vector3(),n=new THREE.Vector3(),q=new THREE.Quaternion(),axis=new THREE.Vector3(1,0,0);
 for(let i=0;i<positions.count;i++){
  const y=base[i*3+1],weight=1-THREE.MathUtils.smoothstep(y,.12,.30);
  vertices.push({i,weight,joint:base[i*3]<0?0:1,y});
 }
 return()=>{
  const seats=joints.map(j=>j.userData.seat?JSON.stringify(j.userData.seat):'');
  if(joints.every((joint,i)=>joint.rotation.equals(previous[i])&&seats[i]===previousSeat[i]))return;
  for(let i=0;i<joints.length;i++){previous[i].copy(joints[i].rotation);previousSeat[i]=seats[i];rotations[i].setFromEuler(joints[i].rotation)}
  for(const {i,weight,joint,y} of vertices){
   const offset=i*3,x=base[offset],z=base[offset+2],seat=joints[joint].userData.seat;
   if(seat){
    // Full bend below the hip, fading out just above it so the seat of the trousers stays put.
    const w=1-THREE.MathUtils.smoothstep(y,seat.H-.02,seat.H+.08),[sy,sz]=seatPoint(y,z,seat);
    positions.setXYZ(i,x,y+(sy-y)*w,z+(sz-z)*w);
    q.setFromAxisAngle(axis,(y<seat.K?seat.knee:0)+seat.hip);n.fromArray(baseNormals,offset);v.copy(n).applyQuaternion(q);n.lerp(v,w).normalize();normals.setXYZ(i,n.x,n.y,n.z);continue;
   }
   if(weight<=0){positions.setXYZ(i,x,y,z);n.fromArray(baseNormals,offset);normals.setXYZ(i,n.x,n.y,n.z);continue}
   const pivot=joints[joint].position,r=rotations[joint];
   v.set(x,y,z).sub(pivot).applyQuaternion(r).add(pivot);
   positions.setXYZ(i,x+(v.x-x)*weight,y+(v.y-y)*weight,z+(v.z-z)*weight);
   n.fromArray(baseNormals,offset);v.copy(n).applyQuaternion(r);n.lerp(v,weight).normalize();normals.setXYZ(i,n.x,n.y,n.z);
  }
  positions.needsUpdate=true;normals.needsUpdate=true;
 };
}
