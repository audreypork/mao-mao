import {milkBonus} from './groceries.js?v=auto2';
export const COFFEE_PRICE=5;
export const CUSTOMER_PATIENCE=45;
export function customerMood(person){const remaining=Math.max(0,CUSTOMER_PATIENCE-(person.phase==='waiting'?person.elapsed:0));const range=remaining>30?'happy':remaining>15?'neutral':remaining>0?'unhappy':'angry';return{remaining,range,price:range==='happy'?6:range==='neutral'?5:range==='unhappy'?4:0}}
export const RETURN_CAPACITY=3;
export function initialCustomers(){return{active:0,nextOrder:1,paidBy:0,served:0,money:0,people:Array.from({length:4},(_,i)=>({phase:i===0?'arriving':'queued',elapsed:0,order:'coffee'}))}}
export function tickCustomers(customers,kitchen,dt){let changed=false;dt=Math.max(0,dt);
 for(let i=0;i<customers.people.length;i++){const p=customers.people[i];p.elapsed+=dt;
  if(p.phase==='arriving'&&p.elapsed>=1.7){p.phase='waiting';p.elapsed=0}
  if(p.phase==='waiting'&&p.elapsed>=CUSTOMER_PATIENCE){customers.active=-1;p.phase='angry';p.elapsed=0;changed=true}
  else if(p.phase==='waiting'&&(kitchen.loose['order-counter']===(p.order??'coffee')||((p.order??'coffee')==='coffee'&&kitchen.loose['order-counter']==='latte'))){const bonus=milkBonus(kitchen,kitchen.loose['order-counter']);delete kitchen.loose['order-counter'];customers.money+=customerMood(p).price+bonus;customers.paidBy=i;customers.active=-1;p.phase='walking';p.elapsed=0;changed=true}
  else if(p.phase==='walking'&&p.elapsed>=1.2){p.phase='drinking';p.elapsed=0}
  else if(p.phase==='drinking'&&p.elapsed>=3){p.phase='returning';p.elapsed=0}
  else if(p.phase==='returning'&&p.elapsed>=1.3&&kitchen.returns.length<RETURN_CAPACITY){kitchen.returns.push('dirty');customers.served++;p.phase='leaving';p.elapsed=0;changed=true}
  else if((p.phase==='leaving'||p.phase==='angry')&&p.elapsed>=1.7){p.phase='queued';p.elapsed=0}
 }
 if(customers.active<0){const next=customers.people.findIndex(p=>p.phase==='queued');if(next>=0){customers.active=next;customers.people[next]={phase:'arriving',elapsed:0,order:kitchen.stations.some(s=>s.id==='matcha')&&(customers.nextOrder++%2===1)?'matcha':'coffee'}}}
 return changed;
}
