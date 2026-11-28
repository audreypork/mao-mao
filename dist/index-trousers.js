// Share only exactly identical positions and normals: preserve every triangle
// and shading seam while reducing deformation work and GPU buffer uploads.
export function indexTrousers(THREE,geometry){
 const position=geometry.attributes.position,normal=geometry.attributes.normal;
 const positions=[],normals=[],indices=[],seen=new Map();
 for(let i=0;i<position.count;i++){
  const p=[position.getX(i),position.getY(i),position.getZ(i)];
  const n=[normal.getX(i),normal.getY(i),normal.getZ(i)],key=p.concat(n).join(',');
  let index=seen.get(key);
  if(index===undefined){index=positions.length/3;seen.set(key,index);positions.push(...p);normals.push(...n)}
  indices.push(index);
 }
 geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
 geometry.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));
 geometry.setIndex(indices);return geometry;
}
