// Recipe levels (auds, Dec 2026): every drink can be levelled up 5 times in the recipe book.
// Each level adds 20% of the drink's base price (level 5 sells for double). A level costs
// 3 x base price x the new level, so every level pays for itself after about 15 sales of that drink.
// Levels are stored on the kitchen (kitchen.recipeLevels) so saves keep them.
export const COFFEE_PRICE=5;
export const DRINK_PRICES={'iced-latte':8,matcha:10,'matcha-latte':12,'iced-matcha-latte':12,'dirty-matcha-latte':17,'dirty-iced-matcha-latte':16};
export const RECIPE_MAX_LEVEL=5;
const MILK_BONUS=1;
// What a drink sells for before levels (coffee, latte and iced coffee are paid by mood: this is the calm price).
export function basePrice(kind){
 if(DRINK_PRICES[kind]!=null)return DRINK_PRICES[kind];
 if(typeof kind!=='string')return COFFEE_PRICE;
 return kind.includes('matcha')?10:COFFEE_PRICE+(kind.includes('latte')?MILK_BONUS:0);
}
export function recipeLevel(kitchen,kind){const level=kitchen?.recipeLevels?.[kind];return Number.isInteger(level)?Math.max(0,Math.min(RECIPE_MAX_LEVEL,level)):0}
export const levelBonus=(kind,level)=>Math.round(basePrice(kind)*.2*Math.max(0,Math.min(RECIPE_MAX_LEVEL,level)));
export const recipeBonus=(kitchen,kind)=>levelBonus(kind,recipeLevel(kitchen,kind));
export const levelledPrice=(kind,level)=>basePrice(kind)+levelBonus(kind,level);
export function recipeUpgradeCost(kind,level){return level>=RECIPE_MAX_LEVEL?null:3*basePrice(kind)*(level+1)}
export function upgradeRecipe(kitchen,wallet,kind){
 const level=recipeLevel(kitchen,kind),cost=recipeUpgradeCost(kind,level);
 if(cost==null)return{ok:false,message:'Fully upgraded'};
 if(wallet.money<cost)return{ok:false,message:'Not enough money yet'};
 wallet.money-=cost;kitchen.recipeLevels={...(kitchen.recipeLevels??{}),[kind]:level+1};
 return{ok:true,cost,level:level+1};
}
