import {preparationCustomers} from './order-queue.js?v=lesson-staff2';
import {ingredients,RECIPES,isColdMilkCup} from './recipes.js?v=barista-handoff1';
import {machineSlotState} from './machines.js?v=buy-another2';
// auds (Dec 12): a cup with steamed (hot) milk can never become an iced drink, and a cold-milk cup never a hot one.
export const milkFits=(cup,recipe)=>{const parts=ingredients(cup);return !parts?.includes('milk')||parts.includes('ice')||isColdMilkCup(cup)===!!RECIPES[recipe]?.includes('ice')};
const compatible=(cup,recipe)=>{const parts=ingredients(cup);return parts&&milkFits(cup,recipe)&&parts.every(i=>RECIPES[recipe]?.includes(i))};
// Each ticket survives staff changes; cup locations are reconciled from physical inventory.
export function syncStaffOrders(k,customers,team,extraHeld){
 const staff=k.staff??={},previous=staff.drinks??[],live=[];
 for(const customer of customers.people)if(!['waiting','arriving'].includes(customer.phase))customer.staffDrinkIds=[];
 for(const {index:customerIndex,customer} of preparationCustomers(customers)){
  const ids=[...(customer.staffDrinkIds??[])],next=[];
  for(const recipe of customer.items??[customer.order]){if(!RECIPES[recipe])continue;const i=ids.findIndex(x=>x.recipe===recipe&&previous.some(d=>d.id===x.id));let drink;
   if(i>=0){const old=ids.splice(i,1)[0];drink=previous.find(d=>d.id===old.id)}
   else drink=previous.find(d=>d.customerIndex===customerIndex&&d.recipe===recipe&&!live.includes(d))??{id:'drink-'+(staff.nextDrink=(staff.nextDrink??0)+1),recipe,owner:null};
   drink.customerIndex=customerIndex;next.push({id:drink.id,recipe});live.push(drink);
  }customer.staffDrinkIds=next;
 }
 staff.drinks=live;const cups=[];
 for(const m of k.stations)if(['coffee','matcha'].includes(m.type))for(let i=0;i<m.slots.length;i++){const p=m.slots[i].production;if(p)cups.push({key:m.id+':'+i,cup:p.drink??m.type,p,machineId:m.id,ready:!!machineSlotState(m,i).output})}
 for(const p of team)if(p.role!=='washer'&&p.held&&p.held!=='milk')cups.push({key:'staff:'+p.id,cup:p.held,id:p.task?.drinkId,worker:p.id,ready:true});
 // A server's second cup riding on the serving tray.
 for(const p of team)if(p.spare?.cup)cups.push({key:'staff-tray:'+p.id,cup:p.spare.cup,id:p.spare.drinkId,worker:p.id,ready:true});
 for(const [key,cup] of [['player',k.held],['player-tray',k.trayDrink],['guest-tray',k.guestTrayDrink],['guest',extraHeld],...Object.entries(k.loose).map(([id,cup])=>['loose:'+id,cup])])if(ingredients(cup)?.length)cups.push({key,cup,ready:true});
 const claimed=new Set();
 for(const d of live){const old=d.location;d.location=null;d.cup=null;d.ready=false;d.machineId=null;
  let c=cups.find(c=>!claimed.has(c.key)&&(c.p?.drinkId===d.id||c.id===d.id))??cups.find(c=>!claimed.has(c.key)&&!c.p?.drinkId&&!c.id&&c.key===old&&compatible(c.cup,d.recipe));
  if(c?.worker&&!ingredients(c.cup)?.length)c=cups.find(other=>!claimed.has(other.key)&&!other.id&&!other.p?.drinkId&&ingredients(other.cup)?.length&&compatible(other.cup,d.recipe))??c;
  if(c)bind(d,c);
  if(!team.some(p=>p.id===d.owner&&p.onDuty&&(p.task?.drinkId===d.id||p.task?.second?.drinkId===d.id||p.spare?.drinkId===d.id)))d.owner=null;
 }
 for(const c of cups){if(claimed.has(c.key)||c.id)continue;const d=live.find(d=>!d.location&&compatible(c.cup,d.recipe));if(d)bind(d,c)}
 function bind(d,c){claimed.add(c.key);d.location=c.key;d.cup=c.cup;d.ready=c.ready;d.machineId=c.machineId??null;if(c.p)c.p.drinkId=d.id}
 // Retired owners cannot keep a cup locked after reassignment or cancellation.
 for(const c of cups)if(c.p?.staffOwner&&!team.some(p=>p.onDuty&&p.id===c.p.staffOwner&&p.task?.drinkId===c.p.drinkId&&p.machineId===c.machineId)){delete c.p.staffOwner;delete c.p.staffToken}
 return live;
}
export function canWorkDrink(d,person,k){
 if(d.owner&&d.owner!==person.id)return false;
 const machine=k.stations.find(m=>m.id===person.machineId&&m.counter),job=machine?.type,parts=ingredients(d.cup)??[];
 if(!RECIPES[d.recipe]?.includes(job))return false;
 if(d.machineId&&d.machineId!==machine.id&&k.staff.members.some(p=>p.onDuty&&p.id!==person.id&&p.machineId===d.machineId&&p.job===job&&(!p.task||p.task.drinkId===d.id)))return false;
 if(d.location&&(d.location==='player'||d.location==='guest'||d.location.startsWith('loose:order-counter')||d.location.startsWith('staff:')&&d.location!=='staff:'+person.id))return false;
 // Finish the other station's pending base before starting another two-base cup.
 // Otherwise two single-slot machines can fill up while each waits for the other.
 if(!parts.length&&RECIPES[d.recipe].includes('coffee')&&RECIPES[d.recipe].includes('matcha')&&(k.staff.drinks??[]).some(other=>{
  if(other.id===d.id||!RECIPES[other.recipe]?.includes(job))return false;
  const contents=ingredients(other.cup)??[],owner=k.staff.members.find(p=>p.id===other.owner);
  return !contents.includes(job)&&(contents.some(i=>i==='coffee'||i==='matcha')||owner&&owner.job!==job);
 }))return false;
 if(!parts.includes(job))return !d.location||d.ready;
 // Continue a partly prepared cup or add the hot milk after all bases are present.
 if(!d.ready)return true;
 const target=RECIPES[d.recipe];return !target.includes('ice')&&!parts.includes('milk')&&target.includes('milk')&&(target.filter(i=>i!=='milk').every(i=>parts.includes(i))||(job==='coffee'&&d.recipe==='dirty-matcha-latte'));
}

export function completeStaffDrink(k,customer){const d=k.staff?.drinks?.find(d=>d.location==='loose:order-counter'&&(customer.staffDrinkIds??[]).some(ticket=>ticket.id===d.id));if(!d)return;customer.staffDrinkIds=(customer.staffDrinkIds??[]).filter(x=>x.id!==d.id);k.staff.drinks=k.staff.drinks.filter(x=>x.id!==d.id)}
