import {fridgeAvailable} from './fridge.js?v=machine-rewards1';
import {containsIngredient,canAddIngredient} from './recipes.js?v=barista-handoff1';
import {isDrink} from './drinks.js?v=barista-handoff1';
// auds: the first order after the matcha station arrives is a matcha latte, with its own lesson card.
// Stored with the kitchen so saves keep it; retried next shift if it was never finished.
const hasMatchaStation=kitchen=>!!kitchen.stations?.some(s=>(s.type??s.id)==='matcha'&&s.counter!==null);
export function firstMatchaOrder(kitchen){
 if(!hasMatchaStation(kitchen)||kitchen.matchaLesson?.complete)return false;
 kitchen.matchaLesson={complete:false,started:false,milk:fridgeAvailable(kitchen)};
 return true;
}
export function matchaLessonPaused(kitchen,customers){
 const lesson=kitchen.matchaLesson;if(!lesson||lesson.complete)return false;
 const customer=customers.people[0];
 if(['matcha','matcha-latte'].includes(customer?.order)&&customer.phase==='waiting')lesson.started=true;
 if(lesson.started&&customer?.phase!=='waiting'){lesson.complete=true;return false}
 return !!lesson.started;
}
const matchaPreps=kitchen=>kitchen.machineVersion?kitchen.stations.filter(m=>m.type==='matcha').flatMap(m=>m.slots.map(s=>s.production)).filter(Boolean):[kitchen.matcha].filter(Boolean);
export function matchaLessonHint(kitchen,{near=null,fridgeOpen=false}={}){
 const lesson=kitchen.matchaLesson;if(!lesson?.started||lesson.complete)return null;
 const held=kitchen.held,wantsMilk=lesson.milk;
 const hint=(target,text,action)=>({target,canInteract:!!action,text:near===target&&action?action:text});
 const needsMilk=drink=>wantsMilk&&!containsIngredient(drink,'milk')&&canAddIngredient(drink,'milk')&&!containsIngredient(drink,'ice');
 // auds: steamed milk goes in AT the station. Fridge milk on a carried matcha makes it cold, so a plain
 // matcha in hand goes back on the station instead.
 if(isDrink(held)&&containsIngredient(held,'matcha')){
  if(needsMilk(held))return hint('matcha','Go to matcha station','Press F to put it back');
  return hint('order-counter','Walk to Rat','Press F to serve');
 }
 const prep=matchaPreps(kitchen)[0];
 if(prep){
  if(prep.milkRemaining>0)return hint('matcha','It’s steaming...');
  // Get the milk while it's being whisked (or once it's poured), before picking it up.
  if(prep.milkRemaining===undefined&&needsMilk(prep.drink??'matcha')&&(prep.automatic||prep.poured)){
   if(held==='milk')return hint('matcha','Add milk to matcha','Press F to add');
   if(held)return hint('counter','Put down what you’re holding');
   if(fridgeOpen)return hint('fridge','');
   return hint('fridge','Get milk','Press F to open');
  }
  if(!prep.poured)return prep.automatic?hint('matcha','It’s whisking...'):hint('matcha','Make the matcha','Press F to use');
  if(held)return hint('counter','Put down what you’re holding');
  return hint('matcha','Pick up your matcha','Press F to get your matcha');
 }
 if(held==='clean')return hint('matcha','Go to matcha station','Press F to put the cup down');
 if(held)return hint('counter','Put down what you’re holding');
 return hint('cups','Go to the cup station','Press F to pick up a cup');
}
