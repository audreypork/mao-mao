import {iceDrink} from './drinks.js';
import {startAutoMilk,returnFridgeMilk} from './milk.js?v=merged-release1';
import {stationAt,interactCup} from './stations.js?v=merged-release1';
// One synchronous transaction, shared by the host's and guest's action requests.
// Returns the close-up to open, if manual work is needed.
export function useStation(state,target){
 if(target.kind==='fridge'){if(iceDrink(state))return null;if(state.held==='milk')returnFridgeMilk(state);else if(!state.held)return 'fridge';return null}
 const station=stationAt(state,target.id);
 if(station?.id==='coffee'){
  if(state.held==='milk'){startAutoMilk(state);return null}
  if(state.held==='clean'||['coffee','matcha','iced-matcha'].includes(state.held)){interactCup(state,target.id);return null}
  if(state.held)return null;
  if(state.brew?.waiting){state.brew.waiting=false;return state.brew.manual?'coffee':null}
  if(state.brew?.manual)return 'coffee';
  if(state.brew?.remaining>0&&(state.upgrades?.coffee??0)<2)return null;
  interactCup(state,target.id);return null;
 }
 if(station?.id==='matcha'){if(state.held){interactCup(state,target.id);return null}interactCup(state,target.id);return state.matcha&&!state.matcha.automatic&&!state.matcha.poured&&!state.held?'matcha':null}
 if(station?.id==='sink'){if(state.held){interactCup(state,target.id);return null}interactCup(state,target.id);return state.sinkCup==='dirty'&&!state.held&&state.upgrades.sink<1?'sink':null}
 interactCup(state,target.id);return null;
}
