import {isDrink} from './drinks.js?v=barista-handoff1';
export const isTrayCup=kind=>kind==='clean'||kind==='dirty'||isDrink(kind);
// The active cup stays in held so every existing preparation action keeps working.
export function settleTray(state){if(!state.held&&state.trayDrink){state.held=state.trayDrink;state.trayDrink=null}}
export function swapTrayDrinks(state,upgrades=state.upgrades){if(!upgrades?.tray||!state.held||!state.trayDrink)return false;[state.held,state.trayDrink]=[state.trayDrink,state.held];return true}
export function withTrayPickup(state,available,action){
 settleTray(state);
 if(!state.upgrades?.tray||state.trayDrink||!isTrayCup(state.held)||!available){const result=action();settleTray(state);return result}
 const first=state.held;state.held=null;
 try{const result=action();if(isTrayCup(state.held))state.trayDrink=first;else if(!state.held)state.held=first;return result}
 catch(error){if(!state.held)state.held=first;else state.trayDrink=first;throw error}
}
