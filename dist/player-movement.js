import {CHARACTER_RADIUS} from './counter-dimensions.js';
// Keep rendered bodies apart, including during large network movement steps.
export const CAT_CLEARANCE=CHARACTER_RADIUS*2;
export function clearOfPlayer(x,z,other){return !other||Math.hypot(x-other.x,z-other.z)>=CAT_CLEARANCE}
export function canPassActors(from,to,actors=[]){
 return actors.every(other=>{
  const dx=to.x-from.x,dz=to.z-from.z,length=dx*dx+dz*dz;
  const t=length?Math.max(0,Math.min(1,((other.x-from.x)*dx+(other.z-from.z)*dz)/length)):0;
  const start=Math.hypot(from.x-other.x,from.z-other.z),end=Math.hypot(to.x-other.x,to.z-other.z);
  const nearest=Math.hypot(from.x+dx*t-other.x,from.z+dz*t-other.z);
  return nearest>=CAT_CLEARANCE-1e-8||(start<CAT_CLEARANCE&&end>start+1e-8&&nearest>=start-1e-8);
 });
}
export function moveCharacter(position,dx,dz,free,other=null){
 const result={x:position.x,z:position.z};
 const steps=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dz))/.06));
 function allowed(x,z){
  if(!free(x,z))return false;
  return canPassActors(result,{x,z},Array.isArray(other)?other:other?[other]:[]);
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
