import {isDrink} from './drinks.js?v=matcha-heart2';
export const isTrayCup=kind=>kind==='clean'||kind==='dirty'||isDrink(kind);
// The active cup stays in held so every existing preparation action keeps working.
// trayParked: the player pressed Swap with one cup, so it sits on the tray's spare spot and their paws are free
// to pick up a second thing at a station (auds, Dec 12). It must not slide back into held until they swap again.
export function settleTray(state){
 if(state.held||!state.trayDrink){if(state.trayParked)state.trayParked=false;return}
 if(!state.trayParked){state.held=state.trayDrink;state.trayDrink=null}
}
export function swapTrayDrinks(state,upgrades=state.upgrades){
 if(!upgrades?.tray)return false;
 if(state.held&&state.trayDrink){if(!isTrayCup(state.held))return false;[state.held,state.trayDrink]=[state.trayDrink,state.held];return true}
 if(isTrayCup(state.held)){state.trayDrink=state.held;state.held=null;state.trayParked=true;return true}
 if(!state.held&&state.trayDrink){state.held=state.trayDrink;state.trayDrink=null;state.trayParked=false;return true}
 return false;
}
// The left (held) cup is the one F works with (auds, Dec 12): F first tries to use or put down that cup here.
// Only when it can't do anything at this spot does F pick the station's cup up onto the free right side.
export function withTrayPickup(state,available,action){
 settleTray(state);
 if(!state.upgrades?.tray||state.trayDrink||!isTrayCup(state.held)||!available){const result=action();settleTray(state);return result}
 const before=JSON.stringify(state),tried=action();
 if(tried||JSON.stringify(state)!==before){settleTray(state);return tried}
 const first=state.held;state.held=null;
 try{const result=action();if(isTrayCup(state.held))state.trayDrink=first;else if(!state.held)state.held=first;return result}
 catch(error){if(!state.held)state.held=first;else state.trayDrink=first;throw error}
}
