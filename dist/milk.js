import {RECIPES,ingredients,canAddIngredient,addIngredient,containsIngredient,addColdMilk} from './recipes.js?v=barista-handoff1';
import {fridgeAvailable} from './fridge.js?v=machine-rewards1';
import {forMachines,machineSpeed} from './machines.js?v=buy-another2';
import {coffeeSlots} from './stations.js?v=milk-first1';
const milkSpeed=state=>state.machine?machineSpeed(state.machine):state.upgrades?.coffee>=3?2:1;
// Milk is always steamed automatically at the coffee machine (no manual steaming).
export function freshMilk(){return{type:'regular',amount:0,temperature:20,texture:0,steamed:false,poured:0}}
export function milkState(state){return state.milk??=(freshMilk())}
// auds (Dec 12): steamed milk goes into the cup it was steamed for (the dog's own latte), never into
// another order's cup that happens to sit in the other slot (e.g. a dirty matcha base for an ICED order).
export function milkCoffeeTarget(state){
 const ok=brew=>brew&&!brew.manual&&brew.remaining<=0&&canAddIngredient(brew.drink??'coffee','milk')&&!containsIngredient(brew.drink,'ice')&&wantsHotMilk(state,brew);
 const brews=coffeeSlots(state).map(key=>state[key]),token=state.milk?.targetToken;
 return (token&&brews.find(brew=>ok(brew)&&brew.staffToken===token))||brews.find(ok);
}
// A cup a dog is making for an order only takes hot milk if that order is a hot milk drink.
function wantsHotMilk(state,brew){const order=brew.drinkId&&state.staff?.drinks?.find(d=>d.id===brew.drinkId);if(!order)return true;const recipe=RECIPES[order.recipe];return !!recipe?.includes('milk')&&!recipe.includes('ice')&&(ingredients(brew.drink??'coffee')??[]).every(i=>recipe.includes(i))}
export function canPourMilk(state){return !!milkCoffeeTarget(state)}
// The fridge supplies a carton whenever the player has empty hands.
export function takeFridgeMilk(state){
 if(state.held||!fridgeAvailable(state))return false;
 state.held='milk';return true;
}
export function returnFridgeMilk(state){
 if(state.held!=='milk')return false;
 state.held=null;return true;
}
export function startAutoMilk(state){
 if(state.held!=='milk'||(state.milk?.amount??0)>0)return false;
 state.held=null;state.milkSupply=true;state.milk={...freshMilk(),amount:1,remaining:3};return true;
}
export function tickAutoMilk(state,dt){
 if(state.machineVersion&&!state.machineView)return forMachines(state,'coffee',view=>tickAutoMilk(view,dt));
 const milk=state.milk;if(!milk||milk.amount<=0)return false;
 // A prepared jug belongs to this machine, not a recipe or staff task.
 if(milk.steamed&&canPourMilk(state)){addMilkToTarget(state);state.milk=null;state.milkSupply=false;return true}
 if(milk.remaining===undefined)return false;
 const wasSteamed=milk.steamed;
 milk.remaining=Math.max(0,milk.remaining-Math.max(0,dt)*milkSpeed(state));
 milk.temperature=20+(1-milk.remaining/3)*45;milk.texture=1-milk.remaining/3;
 milk.steamed=milk.remaining<=1e-9;
 if(milk.steamed&&canPourMilk(state)){addMilkToTarget(state);state.milk=null;state.milkSupply=false;return true}
 return !wasSteamed&&milk.steamed;
}

function addMilkToTarget(state){const target=milkCoffeeTarget(state);target.drink=addIngredient(target.drink??'coffee','milk')}

export function addFridgeMilk(state){
 if(!fridgeAvailable(state))return false;
 const drink=addColdMilk(state.held);if(!drink)return false;
 state.held=drink;return true;
}
