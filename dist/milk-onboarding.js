import {fridgeAvailable} from './fridge.js?v=machine-rewards1';
// Stored with the kitchen so the first milk lesson is shared by both players.
export function firstMilkOrder(kitchen){
 if(!fridgeAvailable(kitchen)||kitchen.milkLesson?.complete)return false;
 kitchen.milkLesson??={complete:false};
 kitchen.milkLesson.started=false;
 return true;
}
export function milkLessonPaused(kitchen,customers){
 const lesson=kitchen.milkLesson;if(!lesson||lesson.complete)return false;
 const customer=customers.people[0];
 if(customer?.order==='latte'&&customer.phase==='waiting')lesson.started=true;
 if(lesson.started&&customer?.phase!=='waiting'){lesson.complete=true;return false}
 return !!lesson.started;
}
export function milkLessonHint(kitchen,{near=null,fridgeOpen=false,extraHeld=null}={}){
 const lesson=kitchen.milkLesson;if(!lesson?.started||lesson.complete)return null;
 const held=kitchen.held,brews=kitchen.machineVersion?kitchen.stations.filter(m=>m.type==='coffee').flatMap(m=>m.slots.map(s=>s.production)).filter(Boolean):[kitchen.brew,kitchen.brew2].filter(Boolean),loose=Object.entries(kitchen.loose??{});
 const hint=(target,text,action)=>({target,canInteract:!!action,text:near===target&&action? action:text});
 if(held==='latte')return hint('order-counter','Bring the milk coffee to the customer.','Press F to serve the milk coffee!');
 if(extraHeld==='latte')return hint('order-counter','Your friend has the milk coffee. Serve it to the customer!');
 if(brews.some(b=>b.drink==='latte'))return hint('coffee','Your milk coffee is ready! Pick it up from the machine.','Press F to pick up the milk coffee.');
 const ready=loose.find(([,item])=>item==='latte');if(ready)return hint(ready[0],'Pick up the milk coffee and serve it to the customer.','Press F to pick up the milk coffee.');
 if(held==='milk')return hint('coffee','Bring the milk to the coffee machine.','Press F to add the milk to the coffee machine.');
 if(held==='coffee')return hint('coffee','Put the coffee back on the machine to add milk.','Press F to put the coffee back on the machine.');
 if(held&&held!=='clean')return hint('counter','Put down what you’re holding so you can make milk coffee.');
 if(!(kitchen.machineVersion?kitchen.stations.some(m=>m.milk?.amount>0):kitchen.milk?.amount>0)&&extraHeld!=='milk'){
  if(held==='clean')return hint('coffee','Bring your cup to the coffee machine.','Press F to put your cup in the coffee machine.');
  if(fridgeOpen)return hint('fridge','Click the milk to pick it up.');
  return hint('fridge','This customer wants a milk coffee! Open the fridge.','Press F to open the fridge!');
 }
 if(brews.length)return hint('coffee','Let the machine finish making your milk coffee.');
 if(held==='clean')return hint('coffee','Bring your cup to the coffee machine.','Press F to make coffee with your cup.');
 return hint('cups','Now pick up a clean cup to make the coffee.','Press F to pick up a clean cup.');
}
