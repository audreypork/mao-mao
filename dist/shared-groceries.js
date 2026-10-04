import {buyMilk} from './groceries.js?v=merged-release1';
// The host serializes purchases. Repeated network packets cannot charge twice.
export function buySharedGroceries(orders,kitchen,wallet,round,request,role){
 if(!['host','guest'].includes(role)||!Number.isSafeInteger(request.id)||request.id<1)return{ok:false,message:'Invalid grocery order.'};
 if(request.round!==round.number)return{ok:false,message:'That order belongs to an earlier round.'};
 if(request.id<=(orders[role]??0))return{ok:false,message:'This order has already been handled.'};
 orders[role]=request.id;
 return buyMilk(kitchen,wallet,round,request.quantity);
}
