// Capabilities follow the placed fixture, never a purchased ingredient balance.
export const fridgeAvailable=kitchen=>kitchen?.fridgePlaced===true;
export function syncFridgeState(kitchen,layout){
 kitchen.iceDispenserUnlocked=!!kitchen.machineUnlocks?.['ice-dispenser']||layout.some(p=>p.kind==='ice-dispenser');
 kitchen.iceDispenserPlaced=layout.some(p=>p.kind==='ice-dispenser'&&!p.stored);
 kitchen.fridgeUnlocked=!!kitchen.machineUnlocks?.fridge||layout.some(piece=>piece.kind==='fridge');
 kitchen.fridgePlaced=layout.some(piece=>piece.kind==='fridge'&&!piece.stored);
 if(kitchen.upgrades)kitchen.upgrades.fridge=kitchen.fridgeUnlocked;
 return kitchen;
}
export function migrateFridgeSave(game){
 delete game.kitchen.groceryMilk;
 delete game.round.startingMilk;
 delete game.upgrades.freezer;
 if(game.kitchen.upgrades)delete game.kitchen.upgrades.freezer;
 syncFridgeState(game.kitchen,game.layout);
 game.upgrades.fridge=game.kitchen.fridgeUnlocked;
 if(game.phone){
  if(game.phone.stage==='shop')game.phone.stage='complete';
  if(game.phone.stage==='ingredients')game.phone.stage='welcome';
  if(game.phone.stage==='celebration')game.phone.stage='placement';
 }
 return game;
}
