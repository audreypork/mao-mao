import {canAddIngredient} from './recipes.js?v=barista-handoff1';
import {isDrink} from './drinks.js?v=barista-handoff1';
import {centerOf,FOOTPRINT} from './layout.js?v=barista-handoff1';
// Measure reach from the full footprint, independently of door rotation or facing.
export function nearbyDrinkFixture(layout,player,kitchen){
 if(!isDrink(kitchen.held))return null;
 let nearest=null,distance=.65;
 for(const piece of layout){
  if(piece.stored)continue;
  if(piece.kind==='fridge'?!canAddIngredient(kitchen.held,'milk'):piece.kind==='ice-dispenser'?!canAddIngredient(kitchen.held,'ice'):true)continue;
  const c=centerOf(piece.column,piece.row),dx=Math.max(0,Math.abs(player.x-c.x)-FOOTPRINT/2),dz=Math.max(0,Math.abs(player.z-c.z)-FOOTPRINT/2),d=Math.hypot(dx,dz);
  if(d<=distance){nearest=piece;distance=d}
 }
 return nearest;
}
