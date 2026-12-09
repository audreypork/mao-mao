import {RECIPES,ingredients,canAddIngredient,addIngredient,containsIngredient,addColdMilk} from './recipes.js?v=barista-handoff1';
import {fridgeAvailable} from './fridge.js?v=machine-rewards1';
import {forMachines,machineSpeed} from './machines.js?v=machine-rewards1';
import {coffeeSlots} from './stations.js?v=counter-front1';
const milkSpeed=state=>state.machine?machineSpeed(state.machine):state.upgrades?.coffee>=3?2:1;
// Milk preparation is stored separately so leaving the station preserves your work.
export function freshMilk(){return{type:'regular',amount:0,temperature:20,texture:0,steamed:false,poured:0}}
export function milkState(state){return state.milk??=(freshMilk())}
export function milkStep(state){const milk=milkState(state);return milk.steamed?'pour':milk.amount>=1?'steam':'fill'}
export function canSteam(state){return !state.brew||(!state.brew.manual&&state.brew.remaining<=0)}
export function milkCoffeeTarget(state){return coffeeSlots(state).map(key=>state[key]).find(brew=>brew&&!brew.manual&&brew.remaining<=0&&canAddIngredient(brew.drink??'coffee','milk')&&!containsIngredient(brew.drink,'ice'))}
export function canPourMilk(state){return !!milkCoffeeTarget(state)}
export function prepareMilk(state,dt,{filling=false,steaming=false,depth=.5,pouring=false}={}){
 const milk=milkState(state);dt=Math.max(0,Math.min(.1,dt));const step=milkStep(state);
 if(step==='fill'&&filling&&state.milkSupply)milk.amount=Math.min(1,milk.amount+dt*.7);
 if(step==='steam'&&steaming&&canSteam(state)){
  milk.temperature=Math.min(85,milk.temperature+dt*9*milkSpeed(state));
  if(depth>=.25&&depth<=.75)milk.texture=Math.min(1,milk.texture+dt*.32*milkSpeed(state));
  if(milk.temperature>=60&&milk.temperature<=70&&milk.texture>=.85)milk.steamed=true;
  else if(milk.temperature>=80){state.milk=freshMilk();return'scalded'}
 }
 if(step==='pour'&&pouring&&canPourMilk(state)){
  milk.poured=Math.min(1,milk.poured+dt*.8);
  if(milk.poured>=1){addMilkToTarget(state);state.milk=freshMilk();return'done'}
 }
 return null;
}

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
