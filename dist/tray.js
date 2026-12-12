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
// The left (held) cup is always the one F works with (auds, Dec 12): F uses or puts down that cup, never grabs onto
// the right side by itself. To carry a second item: Q moves the cup to the right, then F picks up into the free left spot.
export function withTrayPickup(state,available,action){settleTray(state);const result=action();settleTray(state);return result}
