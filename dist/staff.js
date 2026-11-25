import {bestShiftProfit} from './progression.js';
import {recipeForCup} from './recipes.js';
import {machineSlotState} from './machines.js';
export const WAITRESS_WAGE=20;
export const HIRING_TARGET=100;
export function bestShiftEarnings(round){return bestShiftProfit(round)}
export function hireWaitress(kitchen,round){
 if(round.phase==='playing')return{ok:false,message:'Hire between shifts.'};
 if(bestShiftEarnings(round)<HIRING_TARGET)return{ok:false,message:'Make $100 profit in one completed shift to unlock hiring.'};
 if(kitchen.staff?.hired)return{ok:false,message:'Your waitress is already hired.'};
 kitchen.staff={hired:true,onDuty:false,elapsed:0};return{ok:true,message:'Hired! $20 is paid at the start of each shift.'};
}
export function startStaffShift(kitchen,wallet){
 const staff=kitchen.staff;if(!staff?.hired)return;
 staff.onDuty=wallet.money>=WAITRESS_WAGE;staff.elapsed=0;
 if(staff.onDuty)wallet.money-=WAITRESS_WAGE;
}
// Quick service assistant: one completed drink or returned cup every three seconds.
// No production or customer payment is bypassed; the existing systems do that work.
export function tickStaff(kitchen,customers,dt,lockedIds=[]){
 const staff=kitchen.staff;if(!staff?.onDuty)return false;
 staff.elapsed=(staff.elapsed??0)+Math.max(0,dt);if(staff.elapsed<3)return false;staff.elapsed=0;
 const person=customers.people.find(p=>p.phase==='waiting'),orders=person?.items??(person?[person.order]:[]);
 if(orders.length&&!kitchen.loose['order-counter']){
  for(const [id,drink] of Object.entries(kitchen.loose))if(id!=='order-counter'&&orders.includes(recipeForCup(drink))){delete kitchen.loose[id];kitchen.loose['order-counter']=drink;return true}
  for(const m of kitchen.stations){if(!m.counter||!m.slots||lockedIds.includes(m.id)||m.type==='sink')continue;
   for(let i=0;i<m.slots.length;i++){const output=machineSlotState(m,i).output;if(output&&orders.includes(recipeForCup(output))){m.slots[i].production=null;m.slots[i].input=null;kitchen.loose['order-counter']=output;return true}}
  }
 }
 if(kitchen.returns.at(-1)==='dirty')for(const m of kitchen.stations){if(m.type!=='sink'||!m.counter||lockedIds.includes(m.id))continue;const slot=m.slots.find(s=>!s.production);if(slot){kitchen.returns.pop();slot.input='dirty';slot.production='dirty';slot.remaining=2;slot.detail=null;return true}}
 return false;
}
