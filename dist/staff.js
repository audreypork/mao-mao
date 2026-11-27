import {GRID,centerOf,occupied} from './layout.js';
import {bestShiftProfit} from './progression.js';
import {ingredients,RECIPES} from './recipes.js';
import {machineSlotState} from './machines.js';
export const BARISTA_WAGE=20;
export const HIRING_TARGET=100;
export function bestShiftEarnings(round){return bestShiftProfit(round)}
export function hireBarista(kitchen,round){
 if(round.phase==='playing')return{ok:false,message:'Hire between shifts.'};
 if(bestShiftEarnings(round)<HIRING_TARGET)return{ok:false,message:'Make $100 profit in one completed shift to unlock hiring.'};
 if(kitchen.staff?.hired)return{ok:false,message:'Your barista is already hired.'};
 kitchen.staff={hired:true,role:'barista',onDuty:false};return{ok:true,message:'Hired! $20 is paid at the start of each shift.'};
}
export function setStaffScheduled(kitchen,round,scheduled){
 if(round.phase==='playing')return{ok:false,message:'Manage staff between shifts.'};
 if(!kitchen.staff?.hired||typeof scheduled!=='boolean')return{ok:false,message:'Hire your barista first.'};
 kitchen.staff.scheduled=scheduled;return{ok:true};
}
export function setStaffJob(kitchen,round,job){
 if(round.phase==='playing')return{ok:false,message:'Choose a job before the shift starts.'};
 if(!kitchen.staff?.hired||!['coffee','matcha'].includes(job))return{ok:false,message:'Hire your barista first.'};
 if(!kitchen.stations.some(m=>(m.type??m.id)===job&&m.counter))return{ok:false,message:'Place a '+job+' station first.'};
 kitchen.staff.job=job;delete kitchen.staff.machineId;return{ok:true};
}
// Choose clear floor inside the kitchen, even after stations are rearranged.
export function staffPosition(kitchen,layout){
 const job=kitchen.staff?.job??'coffee';
 const machine=kitchen.stations.find(m=>m.id===kitchen.staff?.machineId&&m.type===job&&m.counter)??kitchen.stations.find(m=>(m.type??m.id)===job&&m.counter);
 const counter=layout.find(p=>p.id===machine?.counter&&!p.stored),tiles=[];
 for(let row=0;row<GRID.rows;row++)for(let column=0;column<GRID.columns;column++)if(!occupied(layout,column,row))tiles.push({column,row});
 tiles.sort((a,b)=>Math.hypot(a.column-(counter?.column??2),a.row-(counter?.row??2))-Math.hypot(b.column-(counter?.column??2),b.row-(counter?.row??2)));
 if(!tiles.length)return null;const at=centerOf(tiles[0].column,tiles[0].row),target=counter?centerOf(counter.column,counter.row):at;
 return{...at,angle:Math.atan2(target.x-at.x,target.z-at.z)};
}
export function startStaffShift(kitchen,wallet){
 const staff=kitchen.staff;if(!staff?.hired)return;
 staff.onDuty=staff.scheduled!==false&&wallet.money>=BARISTA_WAGE;staff.role='barista';staff.job??='coffee';delete staff.machineId;
 if(staff.onDuty)wallet.money-=BARISTA_WAGE;
}
// Demand is checked every simulation step; only brewing itself takes time.
// Reserve existing coffee cups against orders before starting another one.
export function tickStaff(kitchen,customers,dt,lockedIds=[],extraHeld=null){
 if(!kitchen.staff?.onDuty)return false;
 const job=kitchen.staff.job??'coffee';
 const orders=customers.people.filter(p=>p.phase==='waiting').flatMap(p=>p.items??[p.order]).filter(r=>RECIPES[r]?.includes(job));
 const cups=[kitchen.held,extraHeld,...Object.values(kitchen.loose)];
 for(const m of kitchen.stations)for(const slot of m.slots??[]){
  const p=slot.production;if(p&&m.type!=='sink')cups.push(p.drink??machineSlotState(m,m.slots.indexOf(slot)).output);
 }
 // Most complete drinks claim their matching order before plain coffee bases.
 const available=cups.map(ingredients).filter(c=>c?.includes(job)).sort((a,b)=>b.length-a.length);
 for(const cup of available){const i=orders.findIndex(r=>cup.every(x=>RECIPES[r].includes(x)));if(i>=0)orders.splice(i,1)}
 if(!orders.length)return false;
 const machine=kitchen.stations.find(m=>m.type===job&&m.counter&&!lockedIds.includes(m.id)&&m.slots.some(s=>!s.production));
 if(!machine)return false;
 const holder=kitchen.stations.find(m=>(m.type??m.id)==='cups'&&m.counter&&m.cups>0);
 const loose=Object.keys(kitchen.loose).find(id=>kitchen.loose[id]==='clean'&&!['order-counter','return-counter'].includes(id));
 const sink=kitchen.stations.find(m=>m.type==='sink'&&m.counter&&!lockedIds.includes(m.id)&&m.slots.some(s=>s.production==='clean'));
 if(holder)holder.cups--;
 else if(loose)delete kitchen.loose[loose];
 else if(sink){const slot=sink.slots.find(s=>s.production==='clean');slot.production=null;slot.input=null}
 else return false;
 const slot=machine.slots.find(s=>!s.production);
 slot.input='clean';slot.production=job==='matcha'?{inputCup:'clean',remaining:4,automatic:true,step:0,progress:0,ready:false,poured:false,drink:'matcha'}:{inputCup:'clean',remaining:2.5,manual:false,waiting:false,prep:4,drink:'coffee'};
 kitchen.staff.machineId=machine.id;
 return true;
}
