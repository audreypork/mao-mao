// After an unlock or a purchase, the player places the new item first and then
// lands back on the Upgrades screen. This only remembers that a return is owed.
export function createPlacementReturn(){
 let pending=false;
 return{
  get pending(){return pending},
  start(){pending=true},
  cancel(){pending=false},
  // True once, when nothing is left to place and no other screen is in the way.
  due({placing,blocked}){
   if(!pending||placing||blocked)return false;
   pending=false;return true;
  }
 };
}
// A celebration can finish with nothing to place (for example a reward that was
// already placed), so decide between placing first or going straight to Upgrades.
export function afterUnlock({pendingItems,startPlacing,openUpgrades}){
 if(pendingItems>0){startPlacing();return 'place'}
 openUpgrades();return 'upgrades';
}
// Whether a waiting item has anywhere to go right now. Without room, the item is
// not held so the player can move or sell other pieces to make space for it.
export function roomFor({item,layout,kitchen,grid,validatePlacement,stationPlacement}){
 if(item.type==='station')return layout.some(p=>!stationPlacement(kitchen,layout,item.id,p.id));
 for(let column=0;column<grid.columns;column++)for(let row=0;row<grid.rows;row++)for(let rotation=0;rotation<4;rotation++){
  const candidate=layout.map(p=>p.id===item.id?{...p,rotation}:p);
  if(!validatePlacement(candidate,item.id,column,row))return true;
 }
 return false;
}
export function noRoomMessage(item){
 const name=item.title.toLowerCase();
 return item.type==='station'?'Free up a counter for the '+name+', or buy one in Upgrades.':'Make room for the '+name+'. Move or sell something first.';
}
