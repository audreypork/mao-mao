import {GRID,centerOf,occupied} from './layout.js';
import {bestShiftProfit} from './progression.js';
import {ingredients,RECIPES} from './recipes.js';
import {machineSlotState} from './machines.js';
export const BARISTA_WAGE=20;
export const HIRING_TARGET=100;
export function bestShiftEarnings(round){return bestShiftProfit(round)}
const NAMES=['Mochi','Miso','Maple','Bean','Coco','Peach','Sesame','Olive'];
export function staffStations(kitchen){const counts={coffee:0,matcha:0};return kitchen.stations.filter(m=>['coffee','matcha'].includes(m.type??m.id)).map(m=>({id:m.id,type:m.type??m.id,placed:!!m.counter,label:((m.type??m.id)==='coffee'?'Coffee':'Matcha')+' '+(++counts[m.type??m.id])})).filter(m=>m.placed)}
export function staffMembers(kitchen){
 const team=kitchen.staff?.members??(kitchen.staff?.hired?[kitchen.staff]:[]);
 for(const [i,person] of team.entries()){person.id??='staff-'+(i+1);person.name??=NAMES[i%NAMES.length];person.face??=i%NAMES.length;person.present??=true;
  if(person.machineId===undefined)person.machineId=staffStations(kitchen).find(m=>m.type===(person.job??'coffee'))?.id??null;
 }
 return team;
}
export function hireBarista(kitchen,round,money=Infinity){
 if(round.phase==='playing')return{ok:false,message:'Hire between shifts.'};
 if(bestShiftEarnings(round)<HIRING_TARGET)return{ok:false,message:'Hiring unlocks at $100 profit.'};
 const members=staffMembers(kitchen),stations=staffStations(kitchen),machine=stations.find(m=>!members.some(p=>p.machineId===m.id));
 if(!machine)return{ok:false,message:'All stations are staffed.'};
 if(money<(members.length+1)*BARISTA_WAGE)return{ok:false,message:'Not enough for this shift’s wages.'};
 const serial=kitchen.staff?.nextId??members.length+1;
 const person={id:'staff-'+serial,name:NAMES[(serial-1)%NAMES.length],face:(serial-1)%NAMES.length,hired:true,role:'barista',machineId:machine.id,job:machine.type,onDuty:false,present:false};
 kitchen.staff={members:[...members,person],nextId:serial+1};return{ok:true};
}
export function confirmStaff(kitchen,round,money){
 const members=staffMembers(kitchen);if(round.phase==='playing'||members.length*BARISTA_WAGE>money||members.some(p=>!staffStations(kitchen).some(m=>m.id===p.machineId)))return{ok:false};
 for(const person of members){person.present=true;person.displayMachineId=person.machineId;person.scheduled=true}return{ok:true};
}
export function removeStaff(kitchen,round,id){
 if(round.phase==='playing')return{ok:false};
 const members=staffMembers(kitchen);if(!members.some(p=>p.id===id))return{ok:false};
 kitchen.staff={members:members.filter(p=>p.id!==id),nextId:kitchen.staff?.nextId??members.length+1};return{ok:true};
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
export function startStaffShift(kitchen,wallet){
 for(const person of staffMembers(kitchen)){
  const placed=staffStations(kitchen).some(m=>m.id===person.machineId);
  person.onDuty=placed&&person.scheduled!==false&&wallet.money>=BARISTA_WAGE;
  if(person.onDuty)wallet.money-=BARISTA_WAGE;
 }
}
export function endStaffShift(kitchen){for(const person of staffMembers(kitchen))person.onDuty=false}
// Demand is checked every simulation step; only brewing itself takes time.
// Reserve existing coffee cups against orders before starting another one.
export function tickStaff(kitchen,customers,dt,lockedIds=[],extraHeld=null){
 let changed=false;for(const person of staffMembers(kitchen))if(person.onDuty)changed=workStation(kitchen,customers,person,lockedIds,extraHeld)||changed;return changed;
}
function workStation(kitchen,customers,person,lockedIds,extraHeld){
 const machine=kitchen.stations.find(m=>m.id===person.machineId&&m.counter&&!lockedIds.includes(m.id)&&m.slots?.some(s=>!s.production));
 if(!machine)return false;const job=machine.type;

 const orders=customers.people.filter(p=>p.phase==='waiting').flatMap(p=>p.items??[p.order]).filter(r=>RECIPES[r]?.includes(job));
 const cups=[kitchen.held,extraHeld,...Object.values(kitchen.loose)];
 for(const m of kitchen.stations)for(const slot of m.slots??[]){
  const p=slot.production;if(p&&m.type!=='sink')cups.push(p.drink??machineSlotState(m,m.slots.indexOf(slot)).output);
 }
 // Most complete drinks claim their matching order before plain coffee bases.
 const available=cups.map(ingredients).filter(c=>c?.includes(job)).sort((a,b)=>b.length-a.length);
 for(const cup of available){const i=orders.findIndex(r=>cup.every(x=>RECIPES[r].includes(x)));if(i>=0)orders.splice(i,1)}
 if(!orders.length)return false;

 const holder=kitchen.stations.find(m=>(m.type??m.id)==='cups'&&m.counter&&m.cups>0);
 const loose=Object.keys(kitchen.loose).find(id=>kitchen.loose[id]==='clean'&&!['order-counter','return-counter'].includes(id));
 const sink=kitchen.stations.find(m=>m.type==='sink'&&m.counter&&!lockedIds.includes(m.id)&&m.slots.some(s=>s.production==='clean'));
 if(holder)holder.cups--;
 else if(loose)delete kitchen.loose[loose];
 else if(sink){const slot=sink.slots.find(s=>s.production==='clean');slot.production=null;slot.input=null}
 else return false;
 const slot=machine.slots.find(s=>!s.production);
 slot.input='clean';slot.production=job==='matcha'?{inputCup:'clean',remaining:4,automatic:true,step:0,progress:0,ready:false,poured:false,drink:'matcha'}:{inputCup:'clean',remaining:2.5,manual:false,waiting:false,prep:4,drink:'coffee'};

 return true;
}
