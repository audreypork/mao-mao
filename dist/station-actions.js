import {stationAt,interactCup} from './stations.js?v=place-first1';
// One synchronous transaction, shared by the host's and guest's action requests.
// Returns the close-up to open, if manual work is needed.
export function useStation(state,target){
 if(target.kind==='fridge'){if(state.held==='milk')state.held=null;else if(!state.held)return 'fridge';return null}
 const station=stationAt(state,target.id);
 if(station?.id==='coffee'){
  if(state.held==='milk'){state.held=null;state.milkSupply=true;return null}
  if(state.held==='clean'&&!state.brew){interactCup(state,target.id);if(state.brew)state.brew.waiting=state.brew.manual;return null}
  if(state.held)return null;
  if(state.brew?.waiting){state.brew.waiting=false;return state.brew.manual?'coffee':null}
  if(state.brew?.manual)return 'coffee';
  if(state.brew?.remaining>0)return null;
  if(state.milkSupply&&state.brew?.drink!=='latte')return 'milk';
  interactCup(state,target.id);return null;
 }
 if(station?.id==='matcha'){if(state.held){interactCup(state,target.id);return null}interactCup(state,target.id);return state.matcha&&!state.matcha.poured&&!state.held?'matcha':null}
 if(station?.id==='sink'){if(state.held){interactCup(state,target.id);return null}interactCup(state,target.id);return state.sinkCup==='dirty'&&!state.held&&state.upgrades.sink<1?'sink':null}
 interactCup(state,target.id);return null;
}
