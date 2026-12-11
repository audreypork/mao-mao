import {withTrayPickup,isTrayCup} from './tray.js?v=tray-cups1';
import {matchaSlot,machineView} from './machines.js?v=machine-rewards1';
import {coffeeLessonHint} from './coffee-onboarding.js?v=rat-cleanup1';
import {matchaLessonHint} from './matcha-onboarding.js?v=dirty-later1';
import {milkLessonHint} from './milk-onboarding.js?v=get-coffee1';
import {iceDrink,isDrink} from './drinks.js?v=matcha-heart2';
import {startAutoMilk,returnFridgeMilk,addFridgeMilk} from './milk.js?v=ready-milk1';
import {stationAt,interactCup} from './stations.js?v=counter-front1';
// One synchronous transaction, shared by the host's and guest's action requests.
// Returns the close-up to open, if manual work is needed.
export function useStation(state,target,extraHeld=null){
 if(state.machineView)return performStation(state,target,extraHeld);
 const machine=stationAt(state,target.id),type=machine?.type??machine?.id;
 const ready=type==='cups'?machine.cups>0:type==='sink'?(machine.slots?.some(s=>s.production==='clean')??[state.sinkCup,state.sinkCup2,state.sinkCup3].includes('clean')):target.id==='return-counter'?state.returns.length>0:type==='coffee'?(machine.slots?.some(s=>s.production&&!s.production.manual&&s.production.remaining<=0)??[state.brew,state.brew2,state.brew3].some(p=>p&&!p.manual&&p.remaining<=0)):type==='matcha'?(machine.slots?.some(s=>s.production?.poured&&!(s.production.milkRemaining>0))??(state.matcha?.poured&&!(state.matcha.milkRemaining>0))):!machine&&target.kind!=='bin'&&isTrayCup(state.loose[target.id]);
 return withTrayPickup(state,!!ready,()=>performStation(state,target,extraHeld));
}
function performStation(state,target,extraHeld=null){
 const machine=stationAt(state,target.id);if(machine?.slots&&!state.machineView)return useStation(machineView(state,machine.id,machine.type==='matcha'?matchaSlot(machine,state.held):0),target,extraHeld);
 const lesson=coffeeLessonHint(state,{extraHeld})??milkLessonHint(state,{extraHeld})??matchaLessonHint(state);
 const targetStation=stationAt(state,target.id),targetName=targetStation?.type??targetStation?.id??target.kind;
 if(lesson&&(!lesson.canInteract||![targetName,target.id].includes(lesson.target)))return null;
 if(target.kind==='ice-dispenser'){iceDrink(state);return null}
 if(target.kind==='fridge'){if(addFridgeMilk(state))return null;if(state.held==='milk')returnFridgeMilk(state);else if(!state.held)return 'fridge';return null}
 const station=stationAt(state,target.id);
 if((station?.type??station?.id)==='coffee'){
  if(state.held==='milk'){startAutoMilk(state);return null}
  if(state.held==='clean'||isDrink(state.held)){interactCup(state,target.id);return null}
  if(state.held)return null;
  if(state.brew?.waiting){state.brew.waiting=false;return state.brew.manual?'coffee':null}
  if(state.brew?.manual)return 'coffee';
  interactCup(state,target.id);return null;
 }
 if((station?.type??station?.id)==='matcha'){if(state.held){interactCup(state,target.id);return null}interactCup(state,target.id);return state.matcha&&!state.matcha.automatic&&!state.matcha.poured&&!state.held?'matcha':null}
 if((station?.type??station?.id)==='sink'){if(state.held){interactCup(state,target.id);return null}interactCup(state,target.id);return state.sinkCup==='dirty'&&!state.held&&state.upgrades.sink<1?'sink':null}
 interactCup(state,target.id);return null;
}
