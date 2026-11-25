import {syncFridgeState} from './fridge.js';
// Temporary timing policy. Replace this gate with bestShiftServed >= 10 when
// progression is introduced; the call, delivery and placement do not depend on it.
export function fridgeGiftEligible(round){return round?.number>=2&&round.phase==='finished'}
export function canCallClover(round,unlocked=false){return ['ready','finished'].includes(round?.phase)&&(unlocked||fridgeGiftEligible(round))}
// Host-authoritative and idempotent, including simultaneous co-op acceptance.
export function deliverFriendFridge(layout,round,kitchen){
 if(layout.some(piece=>piece.kind==='fridge')){if(kitchen)syncFridgeState(kitchen,layout);return{ok:true,delivered:false}}
 if(!fridgeGiftEligible(round))return{ok:false,message:'Clover will call after shift 2.'};
 layout.push({id:'fridge',kind:'fridge',column:1,row:0,rotation:0,stored:true});
 if(kitchen)syncFridgeState(kitchen,layout);
 return{ok:true,delivered:true};
}
