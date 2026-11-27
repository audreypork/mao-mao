import {unlockedByProfit} from './progression.js?v=barista-handoff1';
import {syncFridgeState} from './fridge.js?v=barista-handoff1';
// Equipment unlocks use best completed-shift profit, independent of day count.
export function fridgeGiftEligible(round){return !!round&&unlockedByProfit(round,'fridge')}
export function canCallClover(round,unlocked=false){return ['ready','finished'].includes(round?.phase)&&(unlocked||fridgeGiftEligible(round))}
// Host-authoritative and idempotent, including simultaneous co-op acceptance.
export function deliverFriendFridge(layout,round,kitchen){
 if(layout.some(piece=>piece.kind==='fridge')){if(kitchen)syncFridgeState(kitchen,layout);return{ok:true,delivered:false}}
 if(!fridgeGiftEligible(round))return{ok:false,message:'Reach $25 profit in one shift to unlock the fridge.'};
 layout.push({id:'fridge',kind:'fridge',column:1,row:0,rotation:0,stored:true});
 if(kitchen)syncFridgeState(kitchen,layout);
 return{ok:true,delivered:true};
}
