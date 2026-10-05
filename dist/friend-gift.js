import {canOrderGroceries,deliverFridge} from './groceries.js?v=merged-perf2';

// Both co-op players can accept the call; the café receives the fridge and starter milk only once.
export function deliverFriendFridge(layout,round,kitchen){
 if(!canOrderGroceries(round))return{ok:false,message:'Clover will call after round 2.'};
 if(layout.some(piece=>piece.kind==='fridge'))return{ok:true,delivered:false};
 const delivered=deliverFridge(layout,round);
 if(delivered&&kitchen)kitchen.groceryMilk=(kitchen.groceryMilk??0)+10;
 return{ok:true,delivered};
}
