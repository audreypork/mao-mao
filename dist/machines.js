import {canAddIngredient,containsIngredient} from './recipes.js?v=barista-handoff1';
// Machine-owned production. Views adapt the established gesture APIs without
// moving player inventory, lessons, or the shared pantry into a machine.
export const MACHINE_TYPES=['coffee','matcha','sink'];
export const slotCount=level=>Math.min(3,Math.max(1,level-2));
export const machineSpeed=machine=>(machine.legacySpeed?2:1)*(machine.level>=3?1.5:1);
const freshSlot=()=>({input:null,production:null,remaining:2,detail:null});
export function createMachine(type,id,{level=1,counter=null,rotation=0}={}){
 if(!MACHINE_TYPES.includes(type)||!Number.isInteger(level)||level<1||level>5)throw Error('Invalid machine');
 return{id,type,level,counter,rotation,slots:Array.from({length:slotCount(level)},freshSlot),milk:null,milkSupply:false};
}
const fieldSlot=key=>/^(brew|matcha|sinkCup|washRemaining|washDetail)([23])?$/.exec(key);
function readField(machine,key,index=0){const m=fieldSlot(key);if(!m)return machine[key];const slot=machine.slots[m[2]?Number(m[2])-1:index];return slot?.[m[1]==='washRemaining'?'remaining':m[1]==='washDetail'?'detail':'production']??(m[1]==='washRemaining'?2:null)}
function writeField(machine,key,value,index=0){const m=fieldSlot(key);if(!m){machine[key]=value;return}const i=m[2]?Number(m[2])-1:index;if(!machine.slots[i])return;const slot=machine.slots[i];slot[m[1]==='washRemaining'?'remaining':m[1]==='washDetail'?'detail':'production']=value;if(!['washRemaining','washDetail'].includes(m[1]))slot.input=value?(machine.type==='sink'?'dirty':value.inputCup??value.drink??'clean'):null}
const owns=(type,key)=>type==='coffee'?/^(brew[23]?|milk|milkSupply)$/.test(key):type==='matcha'?/^(matcha[23]?|matchaMilk)$/.test(key):/^(sinkCup[23]?|washRemaining[23]?|washDetail)$/.test(key);
export function machineView(kitchen,id,index=0){
 const find=()=>kitchen.stations.find(s=>s.id===id);
 if(!find()?.slots)throw Error('Unknown machine: '+id);
 return new Proxy(kitchen,{
  get(target,key){const machine=find();if(key==='machine')return machine;if(key==='machineView')return true;if(key==='upgrades')return{...target.upgrades,coffee:machine.type==='coffee'?machine.level-1:target.upgrades?.coffee,sink:machine.type==='sink'?machine.level-1:target.upgrades?.sink,matchaAuto:machine.type==='matcha'?machine.level>=2:target.upgrades?.matchaAuto,matchaSpeed:machine.type==='matcha'?!!machine.legacySpeed:target.upgrades?.matchaSpeed};if(typeof key==='string'&&owns(machine.type,key))return readField(machine,key,index);return target[key]},
  set(target,key,value){const machine=find();if(typeof key==='string'&&owns(machine.type,key))writeField(machine,key,value,index);else target[key]=value;return true}
 });
}
export function migrateMachines(kitchen,upgrades=kitchen.upgrades??{}){
 for(let i=0;i<kitchen.stations.length;i++){
  const old=kitchen.stations[i],type=old.type??old.id;if(!MACHINE_TYPES.includes(type))continue;
  if(old.slots){if((kitchen.machineVersion??1)<2&&old.level>=3&&old.level<=4)old.level++;continue;}
  const oldLevel=type==='matcha'?(upgrades.matchaSpeed?3:upgrades.matchaAuto?2:1):Math.min(4,(upgrades[type]??0)+1);
  const level=oldLevel>=3?oldLevel+1:oldLevel;
  const machine=createMachine(type,old.id,{...old,level});machine.legacySpeed=type==='matcha'?!!upgrades.matchaSpeed:upgrades[type]>=3;
  for(const key of Object.keys(kitchen))if(owns(type,key))writeField(machine,key,kitchen[key]);
  if(old.purchasedRound!=null)machine.purchasedRound=old.purchasedRound;
  kitchen.stations[i]=machine;
 }
 kitchen.machineVersion=2;
 return bindMachineAliases(kitchen);
}
// Non-enumerable aliases keep old lessons working; serialized state has one owner.
export function bindMachineAliases(kitchen){
 for(const type of MACHINE_TYPES){const machine=kitchen.stations.find(s=>s.type===type);
  const fields=type==='coffee'?['brew','brew2','brew3','milk','milkSupply']:type==='matcha'?['matcha','matchaMilk']:['sinkCup','sinkCup2','sinkCup3','washRemaining','washRemaining2','washRemaining3','washDetail'];
  for(const key of fields){if(!machine){delete kitchen[key];continue}Object.defineProperty(kitchen,key,{configurable:true,enumerable:false,get(){return readField(kitchen.stations.find(s=>s.id===machine.id),key)},set(value){writeField(kitchen.stations.find(s=>s.id===machine.id),key,value)}});}
 }
 return kitchen;
}
export function resetMachines(kitchen){for(const m of kitchen.stations??[])if(m.slots){m.slots=Array.from({length:slotCount(m.level)},freshSlot);m.milk=null;m.milkSupply=false;if(m.type==='matcha')m.matchaMilk=null}}
export function machineSlots(state,prefix){return state.machine?state.machine.slots.map((_,i)=>prefix+(i?i+1:'')):null}
export function forMachines(kitchen,type,callback,skip=null){let changed=false;for(const m of kitchen.stations??[])if(m.type===type&&m.id!==skip){if(type==='matcha'){for(let i=0;i<m.slots.length;i++)changed=callback(machineView(kitchen,m.id,i))||changed}else changed=callback(machineView(kitchen,m.id))||changed}return changed}

export function matchaSlot(machine,held){
 if(!held){const ready=machine.slots.findIndex(s=>s.production?.poured);if(ready>=0)return ready;const busy=machine.slots.findLastIndex(s=>s.production?.automatic);if(busy>=0)return busy;return Math.max(0,machine.slots.findIndex(s=>s.production))}
 if(held==='milk'){const i=machine.slots.findIndex(s=>s.production&&canAddIngredient(s.production.drink??'matcha','milk')&&!containsIngredient(s.production.drink??'matcha','ice')&&s.production.milkRemaining===undefined);if(i>=0)return i}
 return Math.max(0,machine.slots.findIndex(s=>!s.production));
}

// A recipe-independent projection for renderers and future station transfers.
// The current recipes retain their detailed gesture progress in `production`.
export function machineSlotState(machine,index){
 const slot=machine.slots[index],p=slot?.production;
 if(!p)return{input:slot?.input??null,progress:0,output:null};
 if(machine.type==='sink')return{input:slot.input,progress:p==='clean'?1:1-slot.remaining/2,output:p==='clean'?'clean':null};
 const ready=machine.type==='coffee'?!p.manual&&p.remaining===0:p.poured&&!(p.milkRemaining>0);
 return{input:slot.input,progress:machine.type==='coffee'?1-p.remaining/2.5:p.progress??0,output:ready?(p.drink??machine.type):null};
}
export function validMachines(kitchen){
 const ids=new Set();
 return kitchen.stations.every(m=>{
  if(ids.has(m.id))return false;ids.add(m.id);
  if(!m.slots)return !kitchen.machineVersion||(m.type??m.id)==='cups';
  return MACHINE_TYPES.includes(m.type)&&Number.isInteger(m.level)&&m.level>=1&&m.level<=5&&Array.isArray(m.slots)&&m.slots.length===((kitchen.machineVersion??1)<2?Math.min(3,Math.max(1,m.level-1)):slotCount(m.level))&&m.slots.every(s=>s&&Number.isFinite(s.remaining)&&s.remaining>=0&&s.remaining<=2&&(s.production===null||typeof s.production==='object'||['clean','dirty'].includes(s.production)));
 });
}
