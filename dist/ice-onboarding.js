import {fridgeAvailable} from './fridge.js?v=machine-rewards1';
import {containsIngredient,canAddIngredient} from './recipes.js?v=barista-handoff1';
import {iceAvailable} from './ice-dispenser.js?v=machine-rewards1';
import {isDrink} from './drinks.js?v=matcha-heart2';
// Shared kitchen progress survives retries, saves and co-op snapshots.
export function firstIceOrder(kitchen){
 if(!iceAvailable(kitchen)||kitchen.iceLesson?.complete)return false;
 // auds: the first iced order is an iced latte, so it also shows adding cold milk at the fridge.
 kitchen.iceLesson={complete:false,started:false,milk:fridgeAvailable(kitchen)};
 return true;
}
export function iceLessonPaused(kitchen,customers){
 const lesson=kitchen.iceLesson;if(!lesson||lesson.complete)return false;
 if(['iced-coffee','iced-latte'].includes(customers.people[0]?.order)&&['arriving','waiting'].includes(customers.people[0].phase))lesson.started=true;
 return !!lesson.started;
}
const coffeeBrews=kitchen=>kitchen.machineVersion?kitchen.stations.filter(m=>m.type==='coffee').flatMap(m=>m.slots.map(s=>s.production)).filter(Boolean):[kitchen.brew,kitchen.brew2].filter(Boolean);
// auds (Dec 11): walked through from the start: cup, coffee, milk from the fridge, then ice.
export function iceLessonHint(kitchen,{near=null}={}){
 const lesson=kitchen.iceLesson,held=kitchen.held;
 if(!lesson?.started||lesson.complete)return null;
 const hint=(target,text,action)=>({target,canInteract:!!action,text:near===target&&action?action:text});
 // Adding the ice finishes the lesson (drinks.js), so an iced drink in paws needs no line.
 if(isDrink(held)&&containsIngredient(held,'ice'))return null;
 if(isDrink(held)){
  if(lesson.milk&&!containsIngredient(held,'milk')&&canAddIngredient(held,'milk'))return hint('fridge','Go to fridge','Press F to add milk');
  return hint('ice-dispenser','Go to ice machine','Press F to add ice');
 }
 if(held==='clean')return hint('coffee','Walk to coffee machine','Press F to put the cup down');
 if(held)return hint('counter','Put down what you’re holding');
 const brew=coffeeBrews(kitchen)[0];
 if(brew){
  if(!brew.manual&&brew.remaining<=0)return hint('coffee','Pick up your coffee','Press F to get your coffee');
  if(!brew.manual)return hint('coffee','It’s brewing...');
  return hint('coffee',(brew.prep??0)>0?'Finish making the coffee':'Walk to coffee machine','Press F to use');
 }
 const ready=Object.entries(kitchen.loose??{}).find(([,item])=>isDrink(item));
 if(ready)return hint(ready[0],'Pick up your coffee','Press F to get your coffee');
 return hint('cups','Go to the cup station','Press F to pick up a cup');
}
