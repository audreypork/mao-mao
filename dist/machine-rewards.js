import {createMachine,bindMachineAliases} from './machines.js?v=machine-rewards1';
import {unlockedByProfit} from './progression.js?v=barista-handoff1';
import {deliverFriendFridge} from './friend-gift.js?v=gift-check1';
import {deliverIceDispenser} from './ice-dispenser.js?v=gift-check1';
// Ownership may drop to zero; unlocks and claimed gifts never do.
export function grantMachineRewards(kitchen,layout,round){
 const unlocked=kitchen.machineUnlocks??={};let changed=false;
 for(const type of ['coffee','sink','matcha'])if(kitchen.stations.some(m=>(m.type??m.id)===type))unlocked[type]=true;
 // Starter coffee and sink are already the free units. Legacy matcha purchases
 // count as receiving the first machine, including saves without machine records.
 unlocked.coffee=true;unlocked.sink=true;
 if(kitchen.upgrades?.matcha)unlocked.matcha=true;
 if(!unlocked.matcha&&unlockedByProfit(round,'matcha')){
 (round.pendingMachineGifts??={})['matcha']=true;
  kitchen.stations.push({...createMachine('matcha','matcha'),purchaseValue:0});unlocked.matcha=true;changed=true;
 }
 if(unlocked.matcha)kitchen.upgrades.matcha=true;
 const fridge=deliverFriendFridge(layout,round,kitchen);changed=fridge.delivered||changed;
 changed=deliverIceDispenser(layout,round,kitchen)||changed;
 if(round.fridgeGiftClaimed)unlocked.fridge=true;
 if(round.iceGiftClaimed)unlocked['ice-dispenser']=true;
 if(unlocked.fridge)kitchen.upgrades.fridge=true;
 bindMachineAliases(kitchen);return changed;
}
