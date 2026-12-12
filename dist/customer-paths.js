// Where each rat customer stands or walks in the garden, and how they keep out of each other's way.
// Arrivals walk the lane beside the wall; anyone leaving takes a second lane further out, so the
// two streams never meet head-on. Whatever overlap is left (a newcomer passing a rat at the return
// hatch, two rats waiting to hand back mugs) is solved by stepping aside, away from the wall.
export const CUSTOMER_GAP=.62;        // centre-to-centre distance two rats keep (2 x body radius + a little air)
export const CUSTOMER_LOOKAHEAD=.75;  // start side-stepping this far before two rats would touch
export const EXIT_LANE_OFFSET=1.0;
export const RETURN_ROW=3;             // rats waiting at the hatch stand three to a row    // the leaving lane sits this far out from the arrival lane
const RETURN_Z=1.55,ENTRY_Z=3.42,ARRIVE_S=1.7,SIP_S=1.2,RETURN_S=1.3,LEAVE_S=1.7;

function along(points,t){
 const lengths=points.slice(1).map((p,i)=>Math.hypot(p[0]-points[i][0],p[1]-points[i][1])),total=lengths.reduce((a,b)=>a+b,0);
 let left=Math.max(0,Math.min(1,t))*total;
 for(let i=0;i<lengths.length;i++){
  const a=points[i],b=points[i+1];
  if(left<=lengths[i]||i===lengths.length-1){const k=lengths[i]?Math.min(1,left/lengths[i]):1;return{pos:[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k],dir:[b[0]-a[0],b[1]-a[1]]}}
  left-=lengths[i];
 }
 return{pos:[...points.at(-1)],dir:[0,0]};
}

// Where rat i should be this frame, ignoring everyone else.
export function customerRoute(p,i,{laneX,sipSpot}){
 const serving=[laneX,0],entry=[laneX,ENTRY_Z],returning=[laneX,RETURN_Z],exitX=laneX-EXIT_LANE_OFFSET,sip=sipSpot(i);
 let points=[serving],t=1,moving=false,timed=1;
 if(p.phase==='arriving'){points=[entry,serving];timed=ARRIVE_S;moving=true}
 else if(p.phase==='walking'){points=[serving,sip];timed=SIP_S;moving=true}
 else if(p.phase==='drinking')points=[sip];
 else if(p.phase==='returning'){points=[sip,returning];timed=RETURN_S}
 else if(p.phase==='leaving')points=[returning,[exitX,RETURN_Z+.35],[exitX,ENTRY_Z+.35]];
 else if(p.phase==='angry')points=[serving,[exitX,1.7],[exitX,ENTRY_Z+.35]];
 else if(p.phase==='queued')points=[entry]; // the next customer waits right where they'll start walking from
 if(['leaving','angry'].includes(p.phase)){timed=LEAVE_S;moving=true}
 if(points.length>1){t=Math.min(1,(p.elapsed??0)/timed);if(p.phase==='returning')moving=t<1}
 const {pos,dir}=along(points,t);
 return{pos,dir,moving,phase:p.phase,elapsed:p.elapsed??0};
}

// Who gives way, fixed per phase so nobody swaps roles mid-step: rats standing still (at the
// counter, their seat, the start spot) never move for anyone; rats bringing a mug back come next;
// newcomers walk around them; rats on their way out give way to everybody.
const PRIORITY={waiting:0,queued:0,drinking:0,returning:1,arriving:2,walking:3,leaving:4,angry:4};
function rank(route){return PRIORITY[route.phase]??0}

// routes: customerRoute results (or null for hidden rats). offsets: per-rat smoothed sideways shift,
// kept between frames. maxX: nobody is pushed closer to the wall than this (the arrival lane). Returns the final [x,z] for each rat.
export function avoidCustomers(routes,offsets,dt,maxX=Infinity){
 const order=routes.map((r,i)=>i).filter(i=>routes[i]).sort((a,b)=>rank(routes[a])-rank(routes[b])||(routes[a].phase==='returning'?routes[b].elapsed-routes[a].elapsed:0)||a-b); // returners: first come, first served
 const placed=[],targets=routes.map(()=>[0,0]);
 // Rats waiting to hand back a mug line up behind each other instead of stacking on the hatch.
 const returners=order.filter(i=>routes[i].phase==='returning').sort((a,b)=>routes[b].elapsed-routes[a].elapsed||a-b); // first come, first served
 // Three to a row along the wall; a longer line starts a new row further out so it never reaches the start spot.
 returners.forEach((i,k)=>{targets[i][0]=-Math.floor(k/RETURN_ROW)*CUSTOMER_GAP;targets[i][1]=(k%RETURN_ROW)*CUSTOMER_GAP});
 for(const i of order){
  const r=routes[i],here=[r.pos[0]+targets[i][0],r.pos[1]+targets[i][1]];
  let x=here[0];
  for(const j of placed){
   const other=[routes[j].pos[0]+offsets[j][0],routes[j].pos[1]+offsets[j][1]];
   const dz=Math.max(0,Math.abs(here[1]-other[1])-(r.moving?CUSTOMER_LOOKAHEAD:0));
   if(dz>=CUSTOMER_GAP)continue;
   const need=Math.sqrt(CUSTOMER_GAP*CUSTOMER_GAP-dz*dz);
   if(Math.abs(x-other[0])>=need)continue;
   // Pass on the side you're already on; on the lane itself that means away from the wall.
   const outer=other[0]+need;
   x=x>other[0]+.05&&outer<=maxX?outer:other[0]-need;
  }
  targets[i][0]=x-r.pos[0];
  placed.push(i);
 }
 const k=1-Math.exp(-Math.max(0,dt)*9);
 return routes.map((r,i)=>{
  if(!r){offsets[i][0]=0;offsets[i][1]=0;return null}
  offsets[i][0]+=(targets[i][0]-offsets[i][0])*k;offsets[i][1]+=(targets[i][1]-offsets[i][1])*k;
  return[r.pos[0]+offsets[i][0],r.pos[1]+offsets[i][1]];
 });
}
