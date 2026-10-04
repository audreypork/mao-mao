import {canOrderGroceries} from './groceries.js?v=between-rounds1';

// Both co-op players can accept the call; the café receives only one fridge.
export function deliverFriendFridge(layout,round){
 if(!canOrderGroceries(round))return{ok:false,message:'Clover will call after round 2.'};
 if(layout.some(piece=>piece.kind==='fridge'))return{ok:true,delivered:false};
 layout.push({id:'fridge',kind:'fridge',column:1,row:0,rotation:0,stored:true});
 return{ok:true,delivered:true};
}
