import {unlockedByProfit} from './progression.js?v=barista-handoff1';
import {syncFridgeState} from './fridge.js?v=machine-rewards1';
// Equipment unlocks use best completed-shift profit, independent of day count.
export function fridgeGiftEligible(round){return !!round&&unlockedByProfit(round,'fridge')}
export function canCallClover(round,unlocked=false){return ['ready','finished'].includes(round?.phase)&&(unlocked||fridgeGiftEligible(round))}
// Host-authoritative and idempotent, including simultaneous co-op acceptance.
export function deliverFriendFridge(layout,round,kitchen){
 if(layout.some(piece=>piece.kind==='fridge')){round.fridgeGiftClaimed=true;if(kitchen)syncFridgeState(kitchen,layout);return{ok:true,delivered:false}}
 if(round.fridgeGiftClaimed)return{ok:true,delivered:false};
 if(!fridgeGiftEligible(round))return{ok:false,message:'Reach $25 profit in one shift to unlock the fridge.'};
 (round.pendingMachineGifts??={})['fridge']=true;
 round.fridgeGiftClaimed=true;
 layout.push({purchaseValue:0,id:'fridge',kind:'fridge',column:1,row:0,rotation:0,stored:true});
 if(kitchen)syncFridgeState(kitchen,layout);
 return{ok:true,delivered:true};
}
