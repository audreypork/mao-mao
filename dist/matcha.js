import {canAddIngredient,addIngredient,containsIngredient} from './recipes.js?v=barista-handoff1';
import {forMachines,machineSpeed} from './machines.js?v=buy-another2';
// Matcha prep is separate from espresso so both stations can hold a drink.
export function prepareMatcha(state,action,amount=0){const m=state.matcha;if(!m)return false;if(action==='pour'&&m.ready&&!m.poured){m.poured=true;return true}if(m.ready)return false;
 if(action==='scoop'&&m.step===0){m.step=1;return true}
 if(action==='water'&&m.step===1){m.step=2;return true}
 if(action==='whisk'&&m.step===2){m.progress=Math.min(1,m.progress+2*Math.max(0,Math.min(.08,Number(amount)||0)));if(m.progress>=1-1e-9){m.progress=1;m.ready=true;m.step=3}return true}
 return false;
}

export function finishMatcha(state){if(!state.matcha?.poured||state.matcha.milkRemaining>0||state.held)return false;state.held=state.matcha.drink??'matcha';state.matcha=null;return true}

// Every matcha station includes a steamer. Fridge milk is the cold route.
export function canAddMatchaMilk(state){
 const m=state.matcha;
 return !!m&&m.milkRemaining===undefined&&canAddIngredient(m.drink??'matcha','milk')&&!containsIngredient(m.drink??'matcha','ice');
}
export function addMatchaMilk(state){
 if(state.held!=='milk'||!canAddMatchaMilk(state))return false;
 state.held=null;state.matcha.milkRemaining=3;state.matcha.milkTemperature=20;return true;
}
// auds (Dec 11): milk can go in first, like the coffee machine's jug. The jug waits on the station
// (state.matchaMilk) and steams; the next matcha made there takes it.
const milkSpeed=state=>state.machine?machineSpeed(state.machine):state.upgrades?.matchaSpeed?2:1;
export function parkMatchaMilk(state){
 if(state.held!=='milk'||state.matcha||state.matchaMilk)return false;
 state.held=null;state.matchaMilk={remaining:3,temperature:20};return true;
}
export function takeMatchaMilk(state){
 if(state.held||state.matcha||!state.matchaMilk)return false;
 state.held='milk';state.matchaMilk=null;return true;
}
// Hands parked milk to this slot's matcha, keeping however far it has already steamed.
export function pourParkedMatchaMilk(state){
 const milk=state.matchaMilk,m=state.matcha;
 if(!milk||!m||m.staffOwner||!canAddMatchaMilk(state))return false;
 state.matchaMilk=null;
 if(milk.remaining>1e-9){m.milkRemaining=milk.remaining;m.milkTemperature=milk.temperature}
 else{m.milkRemaining=0;m.milkTemperature=65;m.drink=addIngredient(m.drink??'matcha','milk')}
 return true;
}
function tickParkedMilk(state,dt,speed){
 const milk=state.matchaMilk;if(!milk||milk.remaining<=0)return false;
 milk.remaining=Math.max(0,milk.remaining-Math.max(0,dt)*speed);milk.temperature=20+(1-milk.remaining/3)*45;
 if(milk.remaining<=1e-9){milk.remaining=0;milk.temperature=65;return true}
 return false;
}
export function tickAutoMatcha(state,dt){
 if(state.machineVersion&&!state.machineView){let changed=false;for(const machine of state.stations??[])if(machine.type==='matcha'&&machine.slots)changed=tickParkedMilk(machine,dt,machineSpeed(machine))||changed;return forMachines(state,'matcha',view=>tickAutoMatcha(view,dt))||changed}
 const parked=!state.machineView&&tickParkedMilk(state,dt,milkSpeed(state));
 const m=state.matcha;if(!m)return parked;
 const speed=milkSpeed(state),step=Math.max(0,dt)*speed;let changed=pourParkedMatchaMilk(state)||parked;
 if(m.milkRemaining>0){m.milkRemaining=Math.max(0,m.milkRemaining-step);m.milkTemperature=20+(1-m.milkRemaining/3)*45;if(m.milkRemaining<=1e-9){m.milkRemaining=0;m.milkTemperature=65;m.drink=addIngredient(m.drink??'matcha','milk');changed=true}}
 if(!m.automatic||m.poured)return changed;
 m.remaining=Math.max(0,m.remaining-step);m.progress=1-m.remaining/4;
 if(m.remaining<=1e-9){m.remaining=0;m.progress=1;m.step=3;m.ready=true;m.poured=true;changed=true}
 return changed;
}
