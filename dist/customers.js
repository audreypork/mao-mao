import {completeStaffDrink} from './staff-orders.js?v=hot-milk2';
import {specialtyTip} from './staff.js?v=hot-milk2';
import {recordDrinkSale} from './shift-summary.js?v=ching1';
import {availableRecipes,recipeForCup,containsIngredient} from './recipes.js?v=barista-handoff1';
import {fridgeAvailable} from './fridge.js?v=machine-rewards1';
import {firstIceOrder} from './ice-onboarding.js?v=on-order1';
import {isDrink,chooseTemperature,hasMilk} from './drinks.js?v=matcha-heart2';
import {firstMatchaOrder,matchaOnMenu} from './matcha-onboarding.js?v=milk-first2';
import {firstMilkOrder} from './milk-onboarding.js?v=on-order1';
import {DRINK_PRICES,recipeBonus} from './recipe-levels.js?v=levels1';
import {earningsTarget} from './rounds.js?v=tray-park1';
// Prices live with the recipe levels (recipe-levels.js); re-exported here for older callers.
export {COFFEE_PRICE,DRINK_PRICES} from './recipe-levels.js?v=levels1';
export const CUSTOMER_PATIENCE=45;
// Freeze the early-game curve after round 5 until later rounds are balanced.
export function customerDifficulty(roundNumber=1){return [
 {doubleEvery:5},{doubleEvery:5},{doubleEvery:5},
 {doubleEvery:4},{doubleEvery:3}
][Math.max(0,Math.min(4,roundNumber-1))]}
export function customerMood(person){const patience=person.patience??CUSTOMER_PATIENCE,remaining=Math.max(0,patience-(person.phase==='waiting'?person.elapsed:0));const range=remaining>patience*2/3?'happy':remaining>patience/3?'neutral':remaining>0?'unhappy':'angry';return{remaining,patience,range,price:range==='happy'?6:range==='neutral'?5:range==='unhappy'?4:0}}
export const RETURN_CAPACITY=3;
export const BASE_CUSTOMER_SPOTS=4,MAX_CUSTOMER_SPOTS=16;
// Rats in the garden live in fixed spots (customers.people). A rat waiting to hand back a mug holds its
// spot, so when the hatch is full and nobody empties it they could fill every spot. Always keep one spot
// free for the next customer, growing the list past 4 when needed and shrinking it back once the line clears.
export function fitCustomerSpots(customers,trim=true){
 const people=customers.people,queued=()=>people.filter(p=>p.phase==='queued').length;
 while(trim&&people.length>BASE_CUSTOMER_SPOTS&&people.at(-1).phase==='queued'&&queued()>1)people.pop();
 if(!queued()&&people.length<MAX_CUSTOMER_SPOTS)people.push({phase:'queued',elapsed:0,order:'coffee'});
}
export function chooseCustomerOrder(kitchen={},extraHeld=null,random=Math.random){
 const menu=availableRecipes(kitchen).filter(k=>['coffee','latte'].includes(k));
 const milkAvailable=fridgeAvailable(kitchen);
 if(!menu.length)return availableRecipes(kitchen)[0]??null;
 return chooseTemperature(menu[Math.min(menu.length-1,Math.floor(random()*menu.length))],kitchen,random);
}
export function chooseMatchaOrder(kitchen,extraHeld=null,random=Math.random){const menu=availableRecipes(kitchen).filter(k=>['matcha','matcha-latte','dirty-matcha-latte'].includes(k)&&matchaOnMenu(kitchen,k));return chooseTemperature(menu[Math.min(menu.length-1,Math.floor(random()*menu.length))]??chooseCustomerOrder(kitchen,extraHeld,random),kitchen,random)}
export function nextCustomer(customers,kitchen={},extraHeld=null,random=Math.random){
 const ticket=++customers.nextOrder,difficulty=customerDifficulty(customers.roundNumber),matcha=kitchen.stations?.some(s=>(s.type??s.id)==='matcha'&&s.counter!==null);
 const milkAvailable=fridgeAvailable(kitchen);
 // Keep the opening customer simple, including the first milk lesson.
 const triple=customers.roundNumber>=5&&matcha&&ticket===2&&!customers.tripleIssued;
 const size=triple?3:ticket>1&&milkAvailable&&ticket%difficulty.doubleEvery===0&&(customers.roundNumber!==3||!customers.doubleIssued)?2:1;
 if(triple)customers.tripleIssued=true;
 if(size===2)customers.doubleIssued=true;
 let matchaLesson=false,lesson=false;
 const proposed=ticket===1&&(lesson=firstIceOrder(kitchen))?(kitchen.iceLesson.milk?'iced-latte':'iced-coffee'):ticket===1&&(lesson=firstMilkOrder(kitchen))?'latte':ticket===1&&(lesson=matchaLesson=firstMatchaOrder(kitchen))?matchaLesson:matcha&&ticket%2===0?chooseMatchaOrder(kitchen,extraHeld,random):chooseCustomerOrder(kitchen,extraHeld,random);
 const available=availableRecipes(kitchen),first=available.includes(proposed)?proposed:available[0]??null;
 const items=[first];
 for(let n=1;n<size;n++){
  // auds (Dec 12): before the $200 shifts a group order never holds more than one dirty matcha, hot and iced counted together.
  const dirty=drink=>containsIngredient(drink,'coffee')&&containsIngredient(drink,'matcha');
  const oneDirty=earningsTarget(customers.roundNumber??1)<200;
  const menu=availableRecipes(kitchen).filter(k=>!containsIngredient(k,'ice')&&matchaOnMenu(kitchen,k)&&!(oneDirty&&items.some(dirty)&&dirty(k)));
  const drink=chooseTemperature(menu[Math.min(menu.length-1,Math.floor(random()*menu.length))],kitchen,random);items.push(drink);
 }
 return{phase:first?'arriving':'queued',elapsed:0,order:first,...(lesson&&first===proposed?{lesson:true}:{}),...(size>1?{items}:{}),totalItems:size,delivered:0,patience:CUSTOMER_PATIENCE};
}
export function initialCustomers(kitchen={},roundNumber=1){
 const customers={active:0,nextOrder:0,roundNumber,doubleIssued:false,tripleIssued:false,paidBy:0,served:0,money:0,drinkSales:{},shiftTips:0,people:[],upcoming:null};
 customers.people=Array.from({length:4},(_,i)=>i===0?nextCustomer(customers,kitchen):{phase:'queued',elapsed:0,order:'coffee'});return customers;
}
export function tickCustomers(customers,kitchen,dt,extraHeld=null,freezePatience=false){let changed=false;dt=Math.max(0,dt);
 for(let i=0;i<customers.people.length;i++){const p=customers.people[i];if(Array.isArray(p.delivered)){const delivered=p.delivered;p.items=[...(p.orders??[p.order])];for(const drink of delivered){const at=p.items.indexOf(drink);if(at>=0)p.items.splice(at,1)}p.totalItems=p.orders?.length??1;p.delivered=delivered.length;delete p.orders}p.elapsed+=freezePatience&&p.phase==='waiting'?0:dt;
  if(p.phase==='arriving'&&p.elapsed>=1.7){p.phase='waiting';p.elapsed=0}
  if(p.phase==='waiting'&&p.elapsed>=(p.patience??CUSTOMER_PATIENCE)){customers.active=-1;p.phase='angry';p.elapsed=0;changed=true}
  else if(p.phase==='waiting'&&isDrink(kitchen.loose['order-counter'])&&(p.items??[p.order??'coffee']).includes((recipeForCup(kitchen.loose['order-counter'])??(kitchen.loose['order-counter']==='iced-matcha'?'iced-matcha':null)))){
   completeStaffDrink(kitchen,p);const drink=kitchen.loose['order-counter'],bonus=hasMilk(drink)?1:0;delete kitchen.loose['order-counter'];
   // auds (Dec 11, playtest): a perfect shot's +$1 tip is paid when that coffee reaches the Rat, not at the machine.
   const shotTip=(kitchen.perfectShots??0)>0&&containsIngredient(drink,'coffee')?1:0;if(shotTip){kitchen.perfectShots--;customers.perfectShotTips=(customers.perfectShotTips??0)+1}
   const tip=specialtyTip(kitchen,drink)+shotTip,payment=(DRINK_PRICES[drink]??((containsIngredient(drink,'matcha')?10:customerMood(p).price)+bonus))+recipeBonus(kitchen,recipeForCup(drink)??drink)+tip;customers.specialtyTips=(customers.specialtyTips??0)+tip-shotTip;customers.money+=payment;recordDrinkSale(customers,drink,payment-tip,tip);if(containsIngredient(drink,'matcha'))kitchen.matchaSold=(kitchen.matchaSold??0)+1;customers.paidBy=i;p.delivered=(p.delivered??0)+1;changed=true;
   if(p.items){p.items.splice(p.items.indexOf(drink),1);if(p.items.length)p.order=p.items[0]}
   if(!p.items?.length){customers.served++;customers.active=-1;p.phase='walking';p.elapsed=0}
  }
  else if(p.phase==='walking'&&p.elapsed>=1.2){p.phase='drinking';p.elapsed=0}
  else if(p.phase==='drinking'&&p.elapsed>=3){p.phase='returning';p.elapsed=0}
  else if(p.phase==='returning'&&p.elapsed>=1.3&&!['waiting','ready'].includes(kitchen.coffeeLesson?.trash)&&kitchen.returns.length<RETURN_CAPACITY){kitchen.returns.push('dirty');p.returned=(p.returned??0)+1;if(p.returned>=(p.delivered??1)){p.phase='leaving';p.elapsed=0}changed=true}
  else if(p.phase==='angry'&&(p.returned??0)<(p.delivered??0)){if(kitchen.returns.length<RETURN_CAPACITY){kitchen.returns.push('dirty');p.returned=(p.returned??0)+1;changed=true}}
  else if((p.phase==='leaving'||p.phase==='angry')&&p.elapsed>=1.7){p.phase='queued';p.elapsed=0}
 }
 if(customers.active<0&&!customers.people.some(p=>p.phase==='queued'))fitCustomerSpots(customers,false); // a new spot takes index people.length, the same index the lined-up next rat was prepared under
 if(customers.active<0){const next=customers.people.findIndex(p=>p.phase==='queued');if(next>=0){customers.active=next;customers.people[next]=customers.upcoming??nextCustomer(customers,kitchen,extraHeld);customers.people[next].phase='arriving';customers.people[next].elapsed=0;customers.upcoming=null}}
 // auds (Dec 12): rats stuck holding a mug at a full hatch must never stop new customers coming.
 // Keep one free spot for the next rat; extra spots are only added or dropped while no next rat is lined up.
 if(!customers.upcoming)fitCustomerSpots(customers);
 if(!customers.upcoming&&customers.active>=0){customers.upcoming=nextCustomer(customers,kitchen,extraHeld);customers.upcoming.phase='queued';customers.upcoming.elapsed=0}
 return changed;
}
