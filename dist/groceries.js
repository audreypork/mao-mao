export const MILK_COST=5;
export const MILK_SERVINGS=10;
export function buyMilk(kitchen,wallet,roundNumber){
 if(roundNumber<3)return{ok:false,message:'The grocery store opens in round 3.'};
 if(wallet.money<MILK_COST)return{ok:false,message:'You need $5 to order milk.'};
 wallet.money-=MILK_COST;kitchen.groceryMilk=(kitchen.groceryMilk??0)+MILK_SERVINGS;
 return{ok:true,message:'Special delivery! 10 milk servings added.'};
}
export function milkBonus(kitchen,drink){
 if(!['coffee','latte'].includes(drink)||(kitchen.groceryMilk??0)<=0)return 0;
 kitchen.groceryMilk--;return 1;
}
