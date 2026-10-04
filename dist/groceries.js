import {hasMilk} from './drinks.js';
export const MILK_COST=5;
export const MILK_SERVINGS=10;
export function canOrderGroceries(round){return round?.number>=2&&round.phase==='finished'}
export function buyMilk(kitchen,wallet,round,quantity=1){
 if(!canOrderGroceries(round))return{ok:false,message:'Order groceries between rounds, after finishing round 2.'};
 if(!Number.isInteger(quantity)||quantity<1||quantity>99)return{ok:false,message:'Choose a quantity from 1 to 99.'};
 if(wallet.money<MILK_COST*quantity)return{ok:false,message:'Not enough cash for this basket.'};
 wallet.money-=MILK_COST*quantity;kitchen.groceryMilk=(kitchen.groceryMilk??0)+MILK_SERVINGS*quantity;
 return{ok:true,message:'Order complete.'};
}
export function milkBonus(kitchen,drink){return hasMilk(drink)?1:0}

export function deliverFridge(layout,round){
 if(!canOrderGroceries(round)||layout.some(p=>p.kind==='fridge'))return false;
 layout.push({id:'fridge',kind:'fridge',column:1,row:0,rotation:0,stored:true});
 return true;
}
