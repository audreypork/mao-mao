// Close-up hint glow: lights up the item to grab or the spot to drop on, instead of a dashed ring.
// Each glowing object gets its own copies of its materials, so the glow never leaks onto other parts that share a paint.
export function createCloseupGlow(THREE,color='#ffc95a'){
 const tracked=new Map(),glow=new THREE.Color(color);
 function materials(target){
  if(!tracked.has(target)){const list=[];for(const obj of [].concat(target))obj.traverse(m=>{if(!m.isMesh||m.userData.noGlow)return;m.material=m.material.clone();if(m.material.emissive)list.push({m:m.material,base:m.material.emissive.clone()})});tracked.set(target,list)}
  return tracked.get(target);
 }
 // lit: [[target, strength 0..1], ...]; everything else that has glowed before is turned back off.
 function update(lit,now){
  const on=new Map(lit.filter(([t])=>t).map(([t,s])=>[t,s]));
  for(const target of new Set([...tracked.keys(),...on.keys()])){const s=on.get(target)??0,pulse=s?s*(.55+.3*Math.sin(now*.006)):0;
   for(const {m,base} of materials(target)){m.emissive.copy(base).lerp(glow,Math.min(.6,pulse*.55))}}
 }
 return {update};
}
