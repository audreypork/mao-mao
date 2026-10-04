import {baseDrink,chooseTemperature} from './drinks.js';
import {firstMilkOrder} from './milk-onboarding.js?v=milk-lesson1';
import {milkBonus} from './groceries.js?v=capacity2';
export const COFFEE_PRICE=5;
export const CUSTOMER_PATIENCE=45;
export function customerMood(person){const patience=CUSTOMER_PATIENCE*(person.orders?.length??1),remaining=Math.max(0,patience-(person.phase==='waiting'?person.elapsed:0));const range=remaining>patience*2/3?'happy':remaining>patience/3?'neutral':remaining>0?'unhappy':'angry';return{remaining,patience,range,price:range==='happy'?6:range==='neutral'?5:range==='unhappy'?4:0}}
export const RETURN_CAPACITY=3;
export function milkAvailable(kitchen={},extraHeld=null){return (kitchen.groceryMilk??0)>0||(kitchen.milk?.amount??0)>0||kitchen.brew?.drink==='latte'||kitchen.brew2?.drink==='latte'||kitchen.matcha?.drink==='matcha-latte'||[kitchen.held,extraHeld,...Object.values(kitchen.loose??{})].some(item=>['milk','latte','matcha-latte'].includes(baseDrink(item)))}
export function chooseMatchaOrder(kitchen,extraHeld=null,random=Math.random){return chooseTemperature(((kitchen.groceryMilk??0)>0||(kitchen.milk?.amount??0)>0||kitchen.matcha?.drink==='matcha-latte'||[kitchen.held,extraHeld,...Object.values(kitchen.loose??{})].some(item=>['milk','matcha-latte'].includes(baseDrink(item))))&&random()<.5?'matcha-latte':'matcha',kitchen,random)}
export function chooseCustomerOrder(kitchen={},extraHeld=null,random=Math.random){
 const menu=['coffee'];
 if(milkAvailable(kitchen,extraHeld))menu.push('latte');
 return chooseTemperature(menu[Math.min(menu.length-1,Math.floor(random()*menu.length))],kitchen,random);
}
export function initialCustomers(kitchen,roundNumber=1){const double=roundNumber===3;if(double&&kitchen)firstMilkOrder(kitchen);return{active:0,nextOrder:1,paidBy:0,served:0,money:0,people:Array.from({length:4},(_,i)=>({phase:i===0?'arriving':'queued',elapsed:0,...(double&&i===0?{orders:['coffee','latte'],delivered:[]}:{}),order:double&&i===0?'coffee':i===0&&kitchen?(firstMilkOrder(kitchen)?'latte':chooseCustomerOrder(kitchen)):'coffee'}))}}
export function tickCustomers(customers,kitchen,dt,extraHeld=null){let changed=false;dt=Math.max(0,dt);
 for(let i=0;i<customers.people.length;i++){const p=customers.people[i];p.elapsed+=dt;
  if(p.phase==='arriving'&&p.elapsed>=1.7){p.phase='waiting';p.elapsed=0}
  if(p.phase==='waiting'&&p.elapsed>=CUSTOMER_PATIENCE*(p.orders?.length??1)){customers.active=-1;p.phase='angry';p.elapsed=0;changed=true}
  else if(p.phase==='waiting'){
   const drink=kitchen.loose['order-counter'],orders=p.orders??[p.order??'coffee'],delivered=p.delivered??[];
   if(orders.includes(drink)&&!delivered.includes(drink)){
    const bonus=milkBonus(kitchen,drink);delete kitchen.loose['order-counter'];customers.money+=customerMood(p).price+bonus;customers.paidBy=i;changed=true;
    p.delivered=[...delivered,drink];
    if(p.delivered.length===orders.length){customers.served++;customers.active=-1;p.phase='walking';p.elapsed=0;p.cupsToReturn=orders.length}
   }
  }
  else if(p.phase==='walking'&&p.elapsed>=1.2){p.phase='drinking';p.elapsed=0}
  else if(p.phase==='drinking'&&p.elapsed>=3){p.phase='returning';p.elapsed=0}
  else if(p.phase==='returning'&&p.elapsed>=1.3&&kitchen.returns.length<RETURN_CAPACITY){kitchen.returns.push('dirty');p.cupsToReturn=(p.cupsToReturn??1)-1;if(p.cupsToReturn<=0){p.phase='leaving';p.elapsed=0}changed=true}
  else if((p.phase==='leaving'||p.phase==='angry')&&p.elapsed>=1.7){p.phase='queued';p.elapsed=0}
 }
 if(customers.active<0){const next=customers.people.findIndex(p=>p.phase==='queued');if(next>=0){customers.active=next;customers.people[next]={phase:'arriving',elapsed:0,order:kitchen.stations.some(s=>s.id==='matcha')&&(customers.nextOrder++%2===1)?chooseMatchaOrder(kitchen,extraHeld):chooseCustomerOrder(kitchen,extraHeld)}}}
 return changed;
}
