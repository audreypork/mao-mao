import {canAddIngredient,addIngredient,containsIngredient} from './recipes.js?v=barista-handoff1';
import {forMachines,machineSpeed} from './machines.js?v=machine-rewards1';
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
export function tickAutoMatcha(state,dt){
 if(state.machineVersion&&!state.machineView)return forMachines(state,'matcha',view=>tickAutoMatcha(view,dt));
 const m=state.matcha;if(!m)return false;
 const speed=state.machine?machineSpeed(state.machine):state.upgrades?.matchaSpeed?2:1,step=Math.max(0,dt)*speed;let changed=false;
 if(m.milkRemaining>0){m.milkRemaining=Math.max(0,m.milkRemaining-step);m.milkTemperature=20+(1-m.milkRemaining/3)*45;if(m.milkRemaining<=1e-9){m.milkRemaining=0;m.milkTemperature=65;m.drink=addIngredient(m.drink??'matcha','milk');changed=true}}
 if(!m.automatic||m.poured)return changed;
 m.remaining=Math.max(0,m.remaining-step);m.progress=1-m.remaining/4;
 if(m.remaining<=1e-9){m.remaining=0;m.progress=1;m.step=3;m.ready=true;m.poured=true;changed=true}
 return changed;
}
