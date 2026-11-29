import {centerOf,FOOTPRINT} from './layout.js?v=barista-handoff1';
import {nearbyDrinkFixture} from './fridge-interaction.js?v=barista-handoff1';
import {machineSlotState} from './machines.js?v=machine-rewards1';
export function interactionTarget(layout,player,kitchen){
 const fixture=nearbyDrinkFixture(layout,player,kitchen);if(fixture)return fixture;
 let best=null,score=Infinity;
 for(const piece of layout){
  if(piece.stored||!['counter','order-counter','return-counter','bin','fridge','ice-dispenser'].includes(piece.kind))continue;
  const c=centerOf(piece.column,piece.row);if(piece.kind==='order-counter')c.x-=.375;
  const dx=c.x-player.x,dz=c.z-player.z,d=Math.hypot(dx,dz),facing=(dx*Math.sin(player.angle)+dz*Math.cos(player.angle))/Math.max(d,.01);
  if(facing<=.35)continue;
  const machine=kitchen.stations.find(s=>s.counter===piece.id);
  const ready=!kitchen.held&&['coffee','matcha'].includes(machine?.type)&&machine.slots?.some((_,i)=>machineSlotState(machine,i).output);
  // Reach past a staff member to a finished drink, without reaching through furniture.
  const edgeDistance=Math.hypot(Math.max(0,Math.abs(dx)-FOOTPRINT/2),Math.max(0,Math.abs(dz)-FOOTPRINT/2));
  if(d>=1.5&&!(ready&&edgeDistance<=1.25))continue;
  const blocked=layout.some(other=>{
   if(other.stored||other.id===piece.id)return false;
   const at=centerOf(other.column,other.row);
   for(let t=.1;t<1;t+=.1)if(Math.abs(player.x+dx*t-at.x)<FOOTPRINT/2&&Math.abs(player.z+dz*t-at.z)<FOOTPRINT/2)return true;
   return false;
  });
  if(blocked)continue;
  const rank=d+(1-facing)*.5;if(rank<score){best=piece;score=rank}
 }
 return best;
}
