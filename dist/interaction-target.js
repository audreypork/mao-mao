import {collisionBounds} from './layout.js?v=counter-front1';
// Which piece F acts on: the one the cat is facing, as long as it is within reach.
export const INTERACT_KINDS=['counter','order-counter','return-counter','bin','fridge','ice-dispenser'];
export const INTERACT_REACH=.9; // from the cat's centre to the piece's edge
const CONE=.5; // fallback cone: within 60 degrees of straight ahead

export function facingPiece(layout,player,{kinds=INTERACT_KINDS,reach=INTERACT_REACH}={}){
 const fx=Math.sin(player.angle),fz=Math.cos(player.angle),pieces=layout.filter(p=>!p.stored),boxes=collisionBounds(pieces);
 let best=null,bestScore=-Infinity,bestEdge=Infinity;
 pieces.forEach((p,i)=>{
  if(!kinds.includes(p.kind))return;
  const b=boxes[i],nx=Math.min(Math.max(player.x,b.minX),b.maxX),nz=Math.min(Math.max(player.z,b.minZ),b.maxZ);
  const ex=nx-player.x,ez=nz-player.z,edge=Math.hypot(ex,ez);
  if(edge>reach)return;
  // It has to be in front of the cat: a straight line out of its face lands on it, or it is within the cone.
  const t=rayBox(player.x,player.z,fx,fz,b),near=edge>.05?(ex*fx+ez*fz)/edge:1;
  if(!(t!==null&&t<=reach)&&near<=CONE)return;
  // Of those, the one the cat is most turned towards wins, so turning to a neighbour picks the neighbour.
  const cx=(b.minX+b.maxX)/2-player.x,cz=(b.minZ+b.maxZ)/2-player.z,score=(cx*fx+cz*fz)/(Math.hypot(cx,cz)||1);
  if(score>bestScore+1e-6||(Math.abs(score-bestScore)<=1e-6&&edge<bestEdge)){best=p;bestScore=score;bestEdge=edge}
 });
 return best;
}

function rayBox(ox,oz,dx,dz,b){
 let t0=0,t1=Infinity;
 for(const [o,d,lo,hi] of [[ox,dx,b.minX,b.maxX],[oz,dz,b.minZ,b.maxZ]]){
  if(Math.abs(d)<1e-9){if(o<lo||o>hi)return null;continue}
  let a=(lo-o)/d,c=(hi-o)/d;if(a>c)[a,c]=[c,a];
  t0=Math.max(t0,a);t1=Math.min(t1,c);if(t0>t1)return null;
 }
 return t0;
}
