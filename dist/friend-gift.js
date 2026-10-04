import {canOrderGroceries,deliverFridge} from './groceries.js?v=merged-release1';

// Both co-op players can accept the call; the café receives only one fridge.
export function deliverFriendFridge(layout,round){
 if(!canOrderGroceries(round))return{ok:false,message:'Clover will call after round 2.'};
 if(layout.some(piece=>piece.kind==='fridge'))return{ok:true,delivered:false};
 return{ok:true,delivered:deliverFridge(layout,round)};
}
