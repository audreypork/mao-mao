import {RECIPES,ingredients,addIngredient,canAddIngredient,containsIngredient} from './recipes.js?v=barista-handoff1';
import {machineSpeed,matchaSlot,machineView,machineSlots,forMachines} from './machines.js?v=machine-rewards1';
import {pieceFront} from './layout.js?v=counter-front1';
import {isDrink} from './drinks.js?v=barista-handoff1';
import {addMatchaMilk,canAddMatchaMilk} from './matcha.js?v=barista-handoff1';
export const STATION_NAMES={coffee:'Coffee machine',cups:'Clean cups',matcha:'Matcha station',sink:'Sink'};
export function initialStations({unplaced=false}={}){return{stations:[{id:'coffee',rotation:0,counter:unplaced?null:'counter-1'},{id:'cups',rotation:0,counter:unplaced?null:'counter-3',cups:3},{id:'sink',rotation:0,counter:unplaced?null:'counter-6'}],loose:{},returns:[],held:null,milkSupply:false,milk:null,brew:null,brew2:null,matcha:null,sinkCup:null,sinkCup2:null,washRemaining:2,washRemaining2:2}}
export function stationAt(state,id){return state.stations.find(s=>s.counter===id)}
export function stationPlacement(state,layout,id,counter){if(!layout.some(p=>p.id===counter&&p.kind==='counter'&&!p.stored))return 'Place stations on a full counter.';if(state.loose[counter])return 'Move the loose cup during play first.';if(state.stations.some(s=>s.counter===counter&&s.id!==id))return 'This counter already has a station.';return null}
export function moveStation(state,layout,id,counter){const station=state.stations.find(s=>s.id===id);if(!station)return false;if(stationPlacement(state,layout,id,counter))return false;station.counter=counter;station.rotation=layout.find(p=>p.id===counter).rotation??0;return true}
export function cupAction(state,counter){const machine=stationAt(state,counter);if(machine?.slots&&!state.machineView)return cupAction(machineView(state,machine.id,machine.type==='matcha'?matchaSlot(machine,state.held):0),counter);if(counter==='order-counter'&&state.servingBusy)return 'Customer is drinking';if(counter==='bin')return isDrink(state.held)?'Empty drink':state.held==='dirty'?'Take dirty cup to sink':'Bring a drink to empty';const station=stationAt(state,counter),cup=state.loose[counter];if((station?.type??station?.id)==='cups'){if(state.held&&state.held!=='clean')return 'Clean cups only';if(state.held)return station.cups<(state.upgrades?.cups??3)?'Return clean cup':'Cup holder full · 3/3';return station.cups?'Take clean cup':'Cup holder empty'}if((station?.type??station?.id)==='coffee'){const brews=coffeeSlots(state).map(key=>state[key]),space=brews.some(b=>!b);if(state.held==='milk')return state.milk?.amount>0?'Milk jug occupied':'Steam milk';if(isDrink(state.held)&&space)return !containsIngredient(state.held,'ice')&&state.milk?.steamed&&state.milk.amount>0?'Combine with steamed milk':containsIngredient(state.held,'coffee')?'Put coffee back':'Add coffee';if(state.held==='clean'&&space)return 'Fill cup · '+(2.5/(state.machine?machineSpeed(state.machine):state.upgrades?.coffee>=3?2:1)).toFixed(2).replace(/0$/,'')+'s';if(brews.some(b=>b&&!b.manual&&b.remaining<=0))return state.held?'Free your hands first':'Take coffee';if(!state.held&&(brews.some(b=>b&&!b.manual&&b.remaining>0)||((state.upgrades?.coffee??0)>=1&&state.milk?.remaining>0)))return 'Take back · cancel preparation';return brews.some(Boolean)?'Filling cup…':'Bring a clean cup'}if((station?.type??station?.id)==='matcha')return state.matcha?.milkRemaining>0?'Steaming milk…':state.held==='milk'&&canAddMatchaMilk(state)?'Steam milk into matcha':state.held==='milk'&&containsIngredient(state.matcha?.drink,'ice')?'Add cold milk at the fridge':!state.matcha&&containsIngredient(state.held,'matcha')?'Put matcha back':state.upgrades?.matchaAuto&&state.held==='milk'&&state.matcha&&canAddIngredient(state.matcha.drink??'matcha','milk')?'Add milk to matcha':state.matcha?.automatic&&!state.matcha.poured?(state.held?'Free your hands first':'Take back cup · cancel preparation'):state.matcha?.poured?(state.held?'Free your hands first':'Take matcha'):state.matcha?'Whisk matcha':canAddIngredient(state.held,'matcha')?'Add matcha':'Bring a clean cup';if((station?.type??station?.id)==='sink'){const cups=sinkSlots(state).map(key=>state[key]);if(state.held==='dirty'&&cups.some(c=>!c))return 'Put cup in sink';if(cups.includes('clean'))return state.held?'Free your hands first':'Pick up clean cup';if(cups.includes('dirty'))return state.upgrades?.sink>=1?'Washing cups…':'Hold F to wash · 2s';return 'Bring a dirty cup'}if(station)return null;if(cup)return state.held?'Counter occupied':`Pick up ${cup} cup`;return state.held?`Place ${state.held} cup`:null}
export function interactCup(state,counter){const machine=stationAt(state,counter);if(machine?.slots&&!state.machineView)return interactCup(machineView(state,machine.id,machine.type==='matcha'?matchaSlot(machine,state.held):0),counter);if(state.held==='milk'&&['order-counter','return-counter','bin'].includes(counter))return false;if(counter==='return-counter'){if(!state.held&&state.returns.length){state.held=state.returns.pop();if(state.coffeeLesson?.trash==='ready')state.coffeeLesson.trash='picked';return true}if(state.held&&state.returns.length<3){state.returns.push(state.held);state.held=null;return true}return false}if(counter==='order-counter'&&state.servingBusy)return false;if(counter==='bin'){if(isDrink(state.held)){state.held='dirty';if(state.coffeeLesson?.trash==='picked')state.coffeeLesson.trash='emptied';return true}return false}const station=stationAt(state,counter),cup=state.loose[counter];if((station?.type??station?.id)==='cups'){if(state.held==='clean'&&station.cups<(state.upgrades?.cups??3)){station.cups++;state.held=null;return true}if(!state.held&&station.cups>0){station.cups--;state.held='clean';return true}return false}if((station?.type??station?.id)==='coffee')return interactCoffee(state);if((station?.type??station?.id)==='matcha'){if(!state.matcha&&containsIngredient(state.held,'matcha')){state.matcha={step:3,progress:1,ready:true,poured:true,drink:state.held};state.held=null;return true}if(addMatchaMilk(state))return true;if(state.matcha){if(state.matcha.milkRemaining>0)return false;if(state.matcha.automatic&&!state.matcha.poured&&!state.held){state.held=state.matcha.inputCup??'clean';state.matcha=null;return true}if(state.matcha.poured&&!state.held){state.held=state.matcha.drink??'matcha';state.matcha=null;return true}return false}if(canAddIngredient(state.held,'matcha')){const inputCup=state.held,drink=addIngredient(inputCup,'matcha');state.held=null;state.matcha={inputCup,step:0,progress:0,ready:false,drink,...(state.upgrades?.matchaAuto?{automatic:true,remaining:4}:{})};return true}return false}if((station?.type??station?.id)==='sink')return interactSink(state);if(station)return false;if(cup&&!state.held){state.held=cup;delete state.loose[counter];return true}if(!cup&&state.held){state.loose[counter]=state.held;state.held=null;return true}return false}

export function coffeeSlots(state){return machineSlots(state,'brew')??((state.upgrades?.coffee??0)>=2?['brew','brew2']:['brew'])}
export function sinkSlots(state){return machineSlots(state,'sinkCup')??((state.upgrades?.sink??0)>=2?['sinkCup','sinkCup2']:['sinkCup'])}
export function washTimerKey(slot){return 'washRemaining'+slot.slice('sinkCup'.length)}
function interactCoffee(state){
  const slots=coffeeSlots(state),empty=slots.find(key=>!state[key]);
 if(isDrink(state.held)&&empty&&(containsIngredient(state.held,'coffee')&&canAddIngredient(state.held,'milk')||containsIngredient(state.held,'matcha')&&state.milk?.steamed&&canAddIngredient(state.held,'milk'))){
  if(state.milk?.steamed&&state.milk.amount>0&&!containsIngredient(state.held,'ice')&&canAddIngredient(state.held,'milk')){state.held=addIngredient(state.held,'milk');state.milk=null;state.milkSupply=false}
  else{state[empty]={remaining:0,manual:false,waiting:false,prep:5,drink:state.held};state.held=null}
  return true;
 }
 if(canAddIngredient(state.held,'coffee')&&empty){const inputCup=state.held,drink=addIngredient(inputCup,'coffee'),manual=(state.upgrades?.coffee??0)<1;state[empty]={inputCup,remaining:2.5,manual,waiting:manual,prep:manual?0:4,drink};state.held=null;return true}
 if(!state.held){const ready=slots.find(key=>state[key]&&!state[key].manual&&state[key].remaining<=0);if(ready){state.held=state[ready].drink??'coffee';state[ready]=null;return true}const busy=[...slots].reverse().find(key=>state[key]&&!state[key].manual&&state[key].remaining>0);if(busy){state.held=state[busy].inputCup??'clean';state[busy]=null;return true}if((state.upgrades?.coffee??0)>=1&&state.milk?.remaining>0){state.held='milk';state.milk=null;state.milkSupply=false;return true}}
 return false;
}
function interactSink(state){
 const slots=sinkSlots(state),empty=slots.find(key=>!state[key]);
 if(state.held==='dirty'&&empty){state[empty]='dirty';state[washTimerKey(empty)]=2;if(empty==='sinkCup')state.washDetail=null;state.held=null;return true}
 if(!state.held){const ready=slots.find(key=>state[key]==='clean');if(ready){state.held='clean';state[ready]=null;return true}}
 return false;
}
export function tickCoffee(state,dt){
 if(state.machineVersion&&!state.machineView)return forMachines(state,'coffee',view=>tickCoffee(view,dt));
 let changed=false;
 for(const key of coffeeSlots(state)){const brew=state[key];if(!brew||brew.manual||brew.remaining<=0)continue;brew.waiting=false;brew.remaining=Math.max(0,brew.remaining-Math.max(0,dt)*(state.machine?machineSpeed(state.machine):state.upgrades?.coffee>=3?2:1));if(brew.remaining<1e-9){brew.remaining=0;changed=true}}
 return changed;
}

export function tickWash(state,dt,active){if(!active||state.sinkCup!=='dirty'||state.held)return false;state.washRemaining=Math.max(0,state.washRemaining-Math.max(0,dt));if(state.washRemaining<1e-9){state.sinkCup='clean';state.washRemaining=2;return true}return false}
export function tickAutoSink(state,dt){
 if(state.machineVersion&&!state.machineView)return forMachines(state,'sink',view=>tickAutoSink(view,dt));
 if((state.upgrades?.sink??0)<1)return false;
 let changed=false;
 for(const slot of sinkSlots(state)){if(state[slot]!=='dirty')continue;const key=washTimerKey(slot);state[key]=Math.max(0,state[key]-Math.max(0,dt)*(state.machine?machineSpeed(state.machine):state.upgrades?.sink>=3?2:1));if(state[key]<=1e-9){state[slot]='clean';state[key]=2;changed=true}}
 return changed;
}

export function availableStationCounters(state,layout){return layout.filter(p=>!stationPlacement(state,layout,'matcha',p.id))}

export function rotateCounterContents(state,counter,turns){for(const station of state.stations){if(station.counter===counter)station.rotation=((station.rotation??0)+turns%4+4)%4}}

// Stations snap to their counter and always face the counter's front, so staff have one proper side to work from.
export function snapStationsToCounters(state,layout){let changed=false;for(const station of state.stations??[]){const rotation=layout.find(p=>p.id===station.counter)?.rotation;if(Number.isInteger(rotation)&&station.rotation!==rotation){station.rotation=rotation;changed=true}}return changed}
// Where a worker stands to use a station: the open tile in front of its counter.
export function stationFront(state,layout,id){const station=state.stations.find(s=>s.id===id),piece=layout.find(p=>p.id===station?.counter&&!p.stored);return piece?{counter:piece.id,...pieceFront(piece)}:null}
