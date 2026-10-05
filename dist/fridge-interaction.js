import {isDrink} from './drinks.js';
import {centerOf,FOOTPRINT} from './layout.js';
// Measure reach from the full footprint, independently of door rotation or facing.
export function nearbyIceFridge(layout,player,kitchen){
 if(!kitchen.upgrades?.freezer||!isDrink(kitchen.held)||kitchen.held.startsWith('iced-'))return null;
 let nearest=null,distance=.65;
 for(const piece of layout){
  if(piece.kind!=='fridge'||piece.stored)continue;
  const c=centerOf(piece.column,piece.row),dx=Math.max(0,Math.abs(player.x-c.x)-FOOTPRINT/2),dz=Math.max(0,Math.abs(player.z-c.z)-FOOTPRINT/2),d=Math.hypot(dx,dz);
  if(d<=distance){nearest=piece;distance=d}
 }
 return nearest;
}
