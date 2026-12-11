import {unlockedByProfit} from './progression.js?v=goals200';
export const iceAvailable=kitchen=>kitchen?.iceDispenserPlaced===true;
export function deliverIceDispenser(layout,round,kitchen){
 if(layout.some(p=>p.kind==='ice-dispenser'||p.id==='ice-dispenser')){round.iceGiftClaimed=true;round.iceUnlockShown=true;return false}
 if(round.iceGiftClaimed)return false;
 if(!unlockedByProfit(round,'ice'))return false;
 (round.pendingMachineGifts??={})['ice-dispenser']=true;
 round.iceGiftClaimed=true;
 layout.push({purchaseValue:0,id:'ice-dispenser',kind:'ice-dispenser',column:1,row:0,rotation:0,stored:true});
 kitchen.iceDispenserUnlocked=true;kitchen.iceDispenserPlaced=false;return true;
}
