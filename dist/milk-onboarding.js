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
 if(held==='latte')return hint('order-counter','Walk to Rat','Press F to serve');
 if(extraHeld==='latte')return hint('order-counter','Help your friend serve the Rat');
 if(brews.some(b=>b.drink==='latte'))return hint('coffee','Pick up your coffee','Press F to get your coffee');
 const ready=loose.find(([,item])=>item==='latte');if(ready)return hint(ready[0],'Pick up your coffee','Press F to get your coffee');
 if(held==='milk')return hint('coffee','Walk to coffee machine','Press F to add');
 if(held==='coffee')return hint('coffee','Walk to coffee machine','Press F to put it back');
 if(held&&held!=='clean')return hint('counter','Put down what you’re holding');
 if(!(kitchen.machineVersion?kitchen.stations.some(m=>m.milk?.amount>0):kitchen.milk?.amount>0)&&extraHeld!=='milk'){
  if(held==='clean')return hint('coffee','Walk to coffee machine','Press F to put the cup down');
  // Inside the fridge the milk glows, so the card has no line.
  if(fridgeOpen)return hint('fridge','');
  return hint('fridge','Walk to fridge','Press F to open');
 }
 if(brews.length)return hint('coffee','It’s brewing...');
 if(held==='clean')return hint('coffee','Walk to coffee machine','Press F to put the cup down');
 return hint('cups','Go to the cup station','Press F to pick up a cup');
}
