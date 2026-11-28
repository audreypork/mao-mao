import {startAutoMilk} from './milk.js?v=dirty-milk1';
import {addMatchaMilk} from './matcha.js?v=barista-handoff1';
import {GRID,centerOf,occupied,tileAt} from './layout.js?v=barista-handoff1';
import {bestShiftProfit} from './progression.js?v=barista-handoff1';
import {ingredients,RECIPES,addIngredient,isColdMilkCup} from './recipes.js?v=barista-handoff1';
import {machineSlotState,machineView} from './machines.js?v=machine-rewards1';
export const BARISTA_WAGE=20;
export const HIRING_TARGET=100;
export function bestShiftEarnings(round){return bestShiftProfit(round)}
const NAMES=['Mochi','Miso','Maple','Bean','Coco','Peach','Sesame','Olive'];
// The saved shortlist belongs to a completed-shift count, including retries.
export function recruitCandidates(kitchen,round){
 const key=Math.max(0,round.shiftsCompleted??round.number??0),staff=kitchen.staff??={};
 if(staff.shortlistRound!==key||!Array.isArray(staff.shortlist)){
  staff.shortlistRound=key;staff.shortlist=Array.from({length:3},(_,i)=>({candidateId:'candidate-'+key+'-'+i,name:NAMES[(key*3+i)%NAMES.length],face:(key*3+i)%NAMES.length,speed:[1.8,2.3,2.8][i],maxRadius:[6,5,4][i],specialty:(key+i)%2?'matcha':'coffee'}));
 }return staff.shortlist;
}
export function setStaffRadius(kitchen,round,id,radius){
 const person=staffMembers(kitchen).find(p=>p.id===id);
 if(round.phase==='playing'||!person||!Number.isInteger(radius)||radius<1||radius>person.maxRadius)return{ok:false,message:'Choose a radius within this cat’s limit.'};
 person.workRadius=radius;return{ok:true};
}
// One specialty tip per served drink; multiple matching hires do not stack.
export function specialtyTip(kitchen,drink){return staffMembers(kitchen).some(p=>p.onDuty&&p.specialty===p.job&&ingredients(drink)?.includes(p.specialty)&&kitchen.stations.some(m=>m.id===p.machineId&&m.counter))?1:0}
export function staffStations(kitchen){const counts={coffee:0,matcha:0};return kitchen.stations.filter(m=>['coffee','matcha'].includes(m.type??m.id)).map(m=>({id:m.id,type:m.type??m.id,placed:!!m.counter,label:((m.type??m.id)==='coffee'?'Coffee':'Matcha')+' '+(++counts[m.type??m.id])})).filter(m=>m.placed)}
export function staffMembers(kitchen){
 const team=kitchen.staff?.members??(kitchen.staff?.hired?[kitchen.staff]:[]);
 for(const [i,person] of team.entries()){person.id??='staff-'+(i+1);person.name??=NAMES[i%NAMES.length];person.face??=i%NAMES.length;person.present??=true;person.speed??=2.3;person.maxRadius??=8;person.workRadius??=person.maxRadius;
  if(person.machineId===undefined)person.machineId=staffStations(kitchen).find(m=>m.type===(person.job??'coffee'))?.id??null;
 }
 return team;
}
export function hireBarista(kitchen,round,money=Infinity,candidateId=null){
 if(round.phase==='playing')return{ok:false,message:'Hire between shifts.'};
 if(bestShiftEarnings(round)<HIRING_TARGET)return{ok:false,message:'Hiring unlocks at $100 profit.'};
 const members=staffMembers(kitchen),stations=staffStations(kitchen),machine=stations.find(m=>!members.some(p=>p.machineId===m.id));
 if(!machine)return{ok:false,message:'All stations are staffed.'};
 if(money<(members.length+1)*BARISTA_WAGE)return{ok:false,message:'Not enough for this shift’s wages.'};
 const candidates=recruitCandidates(kitchen,round),candidate=candidates.find(c=>candidateId?c.candidateId===candidateId:!members.some(p=>p.candidateId===c.candidateId));
 if(!candidate||members.some(p=>p.candidateId===candidate.candidateId))return{ok:false,message:'Choose an available candidate.'};
 const serial=kitchen.staff?.nextId??members.length+1;
 const person={id:'staff-'+serial,name:NAMES[(serial-1)%NAMES.length],face:(serial-1)%NAMES.length,...candidate,workRadius:candidate.maxRadius,hired:true,role:'barista',machineId:machine.id,job:machine.type,onDuty:false,present:false};
 kitchen.staff={...kitchen.staff,members:[...members,person],nextId:serial+1};return{ok:true};
}
export function confirmStaff(kitchen,round,money){
 const members=staffMembers(kitchen);if(round.phase==='playing'||members.length*BARISTA_WAGE>money||members.some(p=>!staffStations(kitchen).some(m=>m.id===p.machineId)))return{ok:false};
 for(const person of members){person.present=true;person.displayMachineId=person.machineId;person.scheduled=true;delete person.motion;delete person.task;person.held=null}return{ok:true};
}
export function removeStaff(kitchen,round,id){
 if(round.phase==='playing')return{ok:false};
 const members=staffMembers(kitchen);if(!members.some(p=>p.id===id))return{ok:false};
 kitchen.staff={...kitchen.staff,members:members.filter(p=>p.id!==id),nextId:kitchen.staff?.nextId??members.length+1};return{ok:true};
}
export function assignStaff(kitchen,round,id,machineId){
 if(round.phase==='playing')return{ok:false};
 const members=staffMembers(kitchen),person=members.find(p=>p.id===id),machine=staffStations(kitchen).find(m=>m.id===machineId);
 if(!person||!machine)return{ok:false};
 const other=members.find(p=>p.id!==id&&p.machineId===machineId);
 if(other){other.machineId=person.machineId;other.job=staffStations(kitchen).find(m=>m.id===other.machineId)?.type??other.job}
 person.machineId=machine.id;person.job=machine.type;person.scheduled=true;return{ok:true};
}
// Choose clear floor inside the kitchen, even after stations are rearranged.
export function staffPosition(kitchen,layout,person=staffMembers(kitchen)[0],used=[]){
 const machine=kitchen.stations.find(m=>m.id===person?.machineId&&m.counter);
 const counter=layout.find(p=>p.id===machine?.counter&&!p.stored),tiles=[];
 for(let row=0;row<GRID.rows;row++)for(let column=0;column<GRID.columns;column++)if(!occupied(layout,column,row)&&!used.some(p=>p.column===column&&p.row===row))tiles.push({column,row});
 const front=counter?[[0,1],[1,0],[0,-1],[-1,0]][machine?.rotation??0]:[0,0];
 tiles.sort((a,b)=>Math.hypot(a.column-((counter?.column??2)+front[0]),a.row-((counter?.row??2)+front[1]))-Math.hypot(b.column-((counter?.column??2)+front[0]),b.row-((counter?.row??2)+front[1])));
 if(!tiles.length)return null;const at=centerOf(tiles[0].column,tiles[0].row),target=counter?centerOf(counter.column,counter.row):at;
 return{...at,column:tiles[0].column,row:tiles[0].row,angle:Math.atan2(target.x-at.x,target.z-at.z)};
}
export function startStaffShift(kitchen,wallet,layout=[]){
 for(const person of staffMembers(kitchen)){
  person.task=null;person.held=null;person.moving=false;person.motion=layout.length?staffPosition(kitchen,layout,person):null;
  const placed=staffStations(kitchen).some(m=>m.id===person.machineId);
  person.onDuty=placed&&person.scheduled!==false&&wallet.money>=BARISTA_WAGE;
  if(person.onDuty)wallet.money-=BARISTA_WAGE;
 }
}
export function endStaffShift(kitchen){for(const person of staffMembers(kitchen)){person.onDuty=false;person.task=null;person.held=null;person.moving=false;person.motion=null}}
// Movement and tasks are host-owned serialized state. No item moves until the
// worker reaches it; the same physical inventory is shared with both players.
const WALK_SPEED=2.3;
const directions=[[0,1],[1,0],[0,-1],[-1,0]];
const cellKey=p=>p.column+','+p.row;
const openTile=(layout,p)=>p.column>=0&&p.column<GRID.columns&&p.row>=0&&p.row<GRID.rows&&!occupied(layout,p.column,p.row);
function approach(layout,piece,rotation){
 if(!piece||piece.stored)return null;const [dx,dz]=directions[rotation??piece.rotation??0];const p={column:piece.column+dx,row:piece.row+dz};return openTile(layout,p)?p:null;
}
export function staffPath(layout,position,destination,bounds=null){
 const within=p=>!bounds||Math.hypot(p.column-bounds.column,p.row-bounds.row)<=bounds.radius+1e-8;
 if(!within(destination??{}))return null;
 if(!position||!destination||!openTile(layout,destination))return null;
 const start=tileAt(position.x,position.z);if(!openTile(layout,start))return null;
 const queue=[start],seen=new Map([[cellKey(start),null]]);let found=false;
 for(let i=0;i<queue.length;i++){const p=queue[i];if(cellKey(p)===cellKey(destination)){found=true;break}
  for(const [dx,dz] of directions){const next={column:p.column+dx,row:p.row+dz},key=cellKey(next);if(openTile(layout,next)&&within(next)&&!seen.has(key)){seen.set(key,p);queue.push(next)}}
 }
 if(!found)return null;const path=[];let at=destination;while(at){path.unshift(centerOf(at.column,at.row));at=seen.get(cellKey(at))}return path;
}
function workerPath(person,layout,target){return staffPath(layout,person.motion,target,person.workArea)}
function walk(person,layout,target,dt,players){
 const path=workerPath(person,layout,target);if(!path)return false;
 // Recenter only along the current corridor, never cut diagonally through a corner.
 if(path.length>1){const next=path[1];if((Math.abs(next.x-person.motion.x)<.001||Math.abs(next.z-person.motion.z)<.001)&&Math.hypot(next.x-person.motion.x,next.z-person.motion.z)<=GRID.size+.001)path.shift()}
 let budget=Math.max(0,dt)*(person.speed??WALK_SPEED);
 for(const point of path){const dx=point.x-person.motion.x,dz=point.z-person.motion.z,distance=Math.hypot(dx,dz);if(distance<.001)continue;if(budget<=0)return false;
  const amount=Math.min(distance,budget),x=person.motion.x+dx/distance*amount,z=person.motion.z+dz/distance*amount;
  if(players.some(p=>Math.hypot(x-p.x,z-p.z)<.55&&Math.hypot(x-p.x,z-p.z)<Math.hypot(person.motion.x-p.x,person.motion.z-p.z)))return false;
  person.motion.angle=Math.atan2(dx,dz);person.motion.x=x;person.motion.z=z;person.moving=true;budget-=amount;if(amount<distance)return false;
 }
 return true;
}
function facePiece(person,piece){if(!piece)return;const at=centerOf(piece.column,piece.row);person.motion.angle=Math.atan2(at.x-person.motion.x,at.z-person.motion.z)}
function waitingOrders(customers){return customers.people.filter(p=>p.phase==='waiting').flatMap(p=>p.items??[p.order]).filter(r=>RECIPES[r])}
function neededOrders(kitchen,customers,job,extraHeld){
 const orders=waitingOrders(customers).filter(r=>RECIPES[r].includes(job));
 const cups=[kitchen.held,extraHeld,...Object.values(kitchen.loose),...staffMembers(kitchen).map(p=>p.held)];
 for(const machine of kitchen.stations)if(machine.type!=='sink')for(const slot of machine.slots??[])if(slot.production)cups.push(slot.production.drink??machine.type);
 const available=cups.map(c=>({parts:ingredients(c),cold:isColdMilkCup(c)})).filter(c=>c.parts?.includes(job)).sort((a,b)=>b.parts.length-a.parts.length);
 for(const cup of available){const i=orders.findIndex(r=>(!cup.cold||RECIPES[r].includes('ice'))&&cup.parts.every(x=>RECIPES[r].includes(x)));if(i>=0)orders.splice(i,1)}
 for(const worker of staffMembers(kitchen)){const t=worker.task;if(t?.job===job&&['fetch','deliver'].includes(t.phase)){const i=orders.indexOf(t.recipe);if(i>=0)orders.splice(i,1)}}
 return orders;
}
function sources(kitchen,recipe,job,lockedIds){
 const list=[],valid=cup=>{const parts=ingredients(cup);return parts&&(!isColdMilkCup(cup)||RECIPES[recipe].includes('ice'))&&!parts.includes(job)&&parts.every(i=>RECIPES[recipe].includes(i))&&!(job==='coffee'&&RECIPES[recipe].includes('matcha')&&!parts.includes('matcha')&&staffMembers(kitchen).some(p=>p.onDuty&&p.job==='matcha'))};
 for(const machine of kitchen.stations){if(!machine.counter||lockedIds.includes(machine.id))continue;
  if((machine.type??machine.id)==='cups'&&machine.cups>0&&valid('clean'))list.push({kind:'holder',id:machine.id,counter:machine.counter,rotation:machine.rotation,cup:'clean'});
  for(let index=0;index<(machine.slots?.length??0);index++){const cup=machineSlotState(machine,index).output;if(cup&&valid(cup))list.push({kind:'machine',id:machine.id,counter:machine.counter,rotation:machine.rotation,index,cup})}
 }
 for(const [counter,cup] of Object.entries(kitchen.loose))if(!['order-counter','return-counter'].includes(counter)&&valid(cup))list.push({kind:'loose',counter,cup});
 // Wait for an existing mixed-drink base instead of starting a parallel cup.
 const pendingBase=RECIPES[recipe].includes('coffee')&&RECIPES[recipe].includes('matcha')&&kitchen.stations.some(m=>m.slots?.some(s=>s.production&&valid(s.production.drink)&&ingredients(s.production.drink).length>0));
 return list.filter(s=>!pendingBase||s.cup!=='clean').sort((a,b)=>ingredients(b.cup).length-ingredients(a.cup).length);
}
function takeSource(kitchen,source,lockedIds){
 if(source.kind==='loose'){if(kitchen.loose[source.counter]!==source.cup)return false;delete kitchen.loose[source.counter];return true}
 const machine=kitchen.stations.find(m=>m.id===source.id&&m.counter===source.counter);if(!machine||lockedIds.includes(machine.id))return false;
 if(source.kind==='holder'){if(machine.cups<=0)return false;machine.cups--;return true}
 if(machineSlotState(machine,source.index).output!==source.cup)return false;machine.slots[source.index].production=null;machine.slots[source.index].input=null;return true;
}
function returnTargets(kitchen,layout,person,lockedIds){
 if(person.held==='milk')return layout.filter(p=>p.kind==='fridge'&&!p.stored).map(p=>({kind:'fridge',counter:p.id}));
 const targets=[];if(person.held==='clean')for(const m of kitchen.stations)if((m.type??m.id)==='cups'&&m.counter&&m.cups<(kitchen.upgrades?.cups??3))targets.push({kind:'holder',id:m.id,counter:m.counter,rotation:m.rotation});
 for(const p of layout)if(p.kind==='counter'&&!p.stored&&!kitchen.loose[p.id]&&!kitchen.stations.some(m=>m.counter===p.id))targets.push({kind:'loose',counter:p.id});return targets;
}
function ownedProduction(machine,person){const t=person.task,p=machine?.slots?.[t?.slot]?.production;return p?.staffToken===t?.token&&p?.staffOwner===person.id?p:null}
function finishTask(person,machine){const p=ownedProduction(machine,person);if(p){delete p.staffOwner;delete p.staffToken}person.task=null}
// Claim player-started work without replacing its cup or preparation progress.
function claimProduction(person,machine,index,recipe){
 const p=machine.slots[index].production;
 const token=(person.serial??0)+1;person.serial=token;
 p.staffOwner=person.id;p.staffToken=token;
 person.task={recipe,job:machine.type,phase:'brew',slot:index,token};
 if(machine.type==='coffee'&&p.manual){p.manual=false;p.waiting=false;p.prep=4}
 if(machine.type==='matcha'&&!p.poured&&!p.automatic){p.automatic=true;p.remaining=p.ready?0:4*(1-(p.progress??0))}
}
function prepDirtyMilk(kitchen,machine,recipe,drink){
 return machine.type==='coffee'&&recipe==='dirty-matcha-latte'&&ingredients(drink)?.includes('coffee')&&!ingredients(drink).includes('matcha')&&!ingredients(drink).includes('milk')&&!(machine.milk?.amount>0)&&!staffMembers(kitchen).some(p=>p.onDuty&&p.job==='matcha');
}
function hotMilkNeeded(recipe,drink){const target=RECIPES[recipe],parts=ingredients(drink);return target?.includes('milk')&&!target.includes('ice')&&parts&&!parts.includes('milk')&&target.filter(i=>i!=='milk').every(i=>parts.includes(i))}
export function tickStaff(kitchen,customers,dt,lockedIds=[],extraHeld=null,layout=[],players=[]){
 if(!layout.length)return false;let changed=false;
 for(const person of staffMembers(kitchen)){person.moving=false;if(!person.onDuty)continue;
  person.motion??=staffPosition(kitchen,layout,person);if(!person.motion)continue;
  changed=workStation(kitchen,customers,person,Math.max(0,dt),lockedIds,extraHeld,layout,players)||changed;
 }
 return changed;
}
function workStation(kitchen,customers,person,dt,lockedIds,extraHeld,layout,players){
 const machine=kitchen.stations.find(m=>m.id===person.machineId&&m.counter),piece=layout.find(p=>p.id===machine?.counter),home=approach(layout,piece,machine?.rotation);
 person.workArea=home?{...home,radius:Math.min(person.workRadius??8,person.maxRadius??8)}:null;
 const liveOrders=waitingOrders(customers);let task=person.task;
 // A player may supply the order while the worker is fetching its cup.
 if(task&&['fetch','deliver'].includes(task.phase)&&machine?.slots.some(s=>{const p=s.production,parts=ingredients(p?.drink??(p?machine.type:null));return p&&!p.staffOwner&&parts&&(!isColdMilkCup(p.drink)||RECIPES[task.recipe].includes('ice'))&&parts.every(i=>RECIPES[task.recipe].includes(i))})){
  if(person.held)task.phase='return';else finishTask(person,machine);
 }

 if(task&&['fetch','deliver'].includes(task.phase)&&!liveOrders.includes(task.recipe)){if(person.held)task.phase='return';else finishTask(person,machine)}
 task=person.task;
 if(task&&['milk-fetch','milk-deliver','steam'].includes(task.phase)&&((!task.prepMilk&&!ownedProduction(machine,person))||!liveOrders.includes(task.recipe))){if(person.held)task.phase='return';else finishTask(person,machine)}
 task=person.task;
 if(task?.phase==='return'){
  const target=returnTargets(kitchen,layout,person,lockedIds).find(s=>workerPath(person,layout,approach(layout,layout.find(p=>p.id===s.counter),s.rotation)));
  if(!target)return false;if(!walk(person,layout,approach(layout,layout.find(p=>p.id===target.counter),target.rotation),dt,players))return false;
  if(target.kind==='holder'){const holder=kitchen.stations.find(m=>m.id===target.id);if(holder.cups>=(kitchen.upgrades?.cups??3))return false;holder.cups++}
  else if(target.kind==='loose'){if(kitchen.loose[target.counter])return false;kitchen.loose[target.counter]=person.held}
  person.held=null;finishTask(person,machine);return true;
 }
 if(!machine||!home)return false;
 if(!task){
  if(lockedIds.includes(machine.id))return false;
  for(let index=0;index<machine.slots.length;index++){
   const p=machine.slots[index].production;if(!p||p.staffOwner)continue;
   const drink=p.drink??machine.type,parts=ingredients(drink);
   const recipe=liveOrders.find(r=>parts&&(!isColdMilkCup(drink)||RECIPES[r].includes('ice'))&&parts.every(i=>RECIPES[r].includes(i))&&(!machineSlotState(machine,index).output||hotMilkNeeded(r,drink)||prepDirtyMilk(kitchen,machine,r,drink)));
   if(recipe){if(!walk(person,layout,home,dt,players))return false;claimProduction(person,machine,index,recipe);return true}
  }
  if(!machine.slots.some(s=>!s.production))return false;
  const orders=neededOrders(kitchen,customers,machine.type,extraHeld);
  for(const recipe of orders){const source=sources(kitchen,recipe,machine.type,lockedIds).find(s=>workerPath(person,layout,approach(layout,layout.find(p=>p.id===s.counter),s.rotation)));
   if(source&&workerPath(person,layout,home)){person.task={recipe,job:machine.type,phase:'fetch',source};break}}
  return false;
 }
 if(task.phase==='fetch'){
  const source=task.source,target=approach(layout,layout.find(p=>p.id===source.counter),source.rotation);if(!target||!workerPath(person,layout,target)){finishTask(person,machine);return false}
  if(!walk(person,layout,target,dt,players))return false;
  facePiece(person,layout.find(p=>p.id===source.counter));
  if(!takeSource(kitchen,source,lockedIds)){finishTask(person,machine);return false}person.held=source.cup;task.phase='deliver';return true;
 }
 if(task.phase==='deliver'){
  if(!walk(person,layout,home,dt,players)||lockedIds.includes(machine.id))return false;const index=machine.slots.findIndex(s=>!s.production);if(index<0)return false;
  facePiece(person,piece);const drink=addIngredient(person.held,machine.type);if(!drink){task.phase='return';return false}
  const slot=machine.slots[index],input=person.held;person.held=null;slot.input=input;task.slot=index;task.token=(person.serial??0)+1;person.serial=task.token;
  slot.production={...(machine.type==='matcha'?{remaining:4,automatic:true,step:0,progress:0,ready:false,poured:false}:{remaining:2.5,manual:false,waiting:false,prep:4}),inputCup:input,drink,staffOwner:person.id,staffToken:task.token};task.phase='brew';return true;
 }
 if(task.phase==='brew'){
  facePiece(person,piece);
  const p=ownedProduction(machine,person);if(!p){finishTask(person,machine);return false}
  const earlyMilk=prepDirtyMilk(kitchen,machine,task.recipe,p.drink);
  if(!earlyMilk&&!machineSlotState(machine,task.slot).output)return false;
  if(!liveOrders.includes(task.recipe)||(!earlyMilk&&!hotMilkNeeded(task.recipe,p.drink))){finishTask(person,machine);return false}
  if(machine.type==='coffee'&&machine.milk?.amount>0&&(!machine.milk.targetRecipe||machine.milk.targetRecipe===task.recipe)&&(!machine.milk.targetToken||!machine.slots.some(s=>s.production?.staffToken===machine.milk.targetToken))){machine.milk.targetToken=task.token;task.phase='steam';return true}
  const fridge=layout.find(p=>p.kind==='fridge'&&!p.stored&&workerPath(person,layout,approach(layout,p)));if(!fridge)return false;
  task.prepMilk=earlyMilk;task.fridge=fridge.id;task.phase='milk-fetch';return false;
 }
 if(task.phase==='milk-fetch'){
  const fridge=layout.find(p=>p.id===task.fridge&&!p.stored),target=approach(layout,fridge);if(!target)return false;
  if(!walk(person,layout,target,dt,players))return false;facePiece(person,fridge);person.held='milk';task.phase='milk-deliver';return true;
 }
 if(task.phase==='milk-deliver'){
  if(!walk(person,layout,home,dt,players)||lockedIds.includes(machine.id))return false;
  facePiece(person,piece);const view=machineView(kitchen,machine.id,task.slot);const hands=new Proxy(view,{get:(s,key)=>key==='held'?person.held:s[key],set:(s,key,value)=>{if(key==='held')person.held=value;else s[key]=value;return true}});
  const started=machine.type==='coffee'?startAutoMilk(hands):addMatchaMilk(hands);if(!started)return false;
  if(machine.type==='coffee'){machine.milk.targetRecipe=task.recipe;if(!task.prepMilk)machine.milk.targetToken=task.token}task.phase='steam';return true;
 }
 if(task.phase==='steam'){
  if(lockedIds.includes(machine.id))return false;const p=ownedProduction(machine,person);
  if(task.prepMilk?(!machine.milk||machine.milk.steamed):(!p||ingredients(p.drink)?.includes('milk'))){finishTask(person,machine);return true}return false;
 }
 return false;
}
