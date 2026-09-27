// Personal space between two cats; furniture keeps its existing collision bounds.
export const CAT_CLEARANCE=.72;
export function clearOfPlayer(x,z,other){return !other||Math.hypot(x-other.x,z-other.z)>=CAT_CLEARANCE}
export function moveCharacter(position,dx,dz,free,other=null){
 const result={x:position.x,z:position.z};
 const steps=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dz))/.06));
 function allowed(x,z){
  if(!free(x,z))return false;
  if(clearOfPlayer(x,z,other))return true;
  // If a delayed network update puts the cats too close, allow moving apart.
  return other&&Math.hypot(x-other.x,z-other.z)>Math.hypot(result.x-other.x,result.z-other.z)+1e-8;
 }
 for(let i=0;i<steps;i++){
  const sx=dx/steps,sz=dz/steps;
  if(allowed(result.x+sx,result.z+sz)){result.x+=sx;result.z+=sz}
  else{if(allowed(result.x+sx,result.z))result.x+=sx;if(allowed(result.x,result.z+sz))result.z+=sz}
 }
 return result;
}
export function findPlayerSpawn(preferred,other,free,candidates){
 if(free(preferred.x,preferred.z)&&clearOfPlayer(preferred.x,preferred.z,other))return preferred;
 return candidates.filter(p=>free(p.x,p.z)&&clearOfPlayer(p.x,p.z,other)).sort((a,b)=>Math.hypot(a.x-preferred.x,a.z-preferred.z)-Math.hypot(b.x-preferred.x,b.z-preferred.z))[0]??null;
}
