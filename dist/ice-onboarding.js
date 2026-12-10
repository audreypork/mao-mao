import {fridgeAvailable} from './fridge.js?v=machine-rewards1';
import {containsIngredient,canAddIngredient} from './recipes.js?v=barista-handoff1';
import {iceAvailable} from './ice-dispenser.js?v=machine-rewards1';
import {isDrink} from './drinks.js?v=barista-handoff1';
// Shared kitchen progress survives retries, saves and co-op snapshots.
export function firstIceOrder(kitchen){
 if(!iceAvailable(kitchen)||kitchen.iceLesson?.complete)return false;
 // auds: the first iced order is an iced latte, so it also shows adding cold milk at the fridge.
 kitchen.iceLesson={complete:false,started:false,milk:fridgeAvailable(kitchen)};
 return true;
}
export function iceLessonPaused(kitchen,customers){
 const lesson=kitchen.iceLesson;if(!lesson||lesson.complete)return false;
 if(['iced-coffee','iced-latte'].includes(customers.people[0]?.order)&&customers.people[0].phase==='waiting')lesson.started=true;
 return !!lesson.started;
}
// The card shows up once the coffee is made: milk from the fridge, then ice.
export function iceLessonHint(kitchen,{near=null}={}){
 const lesson=kitchen.iceLesson,held=kitchen.held;
 if(!lesson?.started||lesson.complete||!isDrink(held)||containsIngredient(held,'ice'))return null;
 const hint=(target,text,action)=>({target,canInteract:true,text:near===target?action:text});
 if(lesson.milk&&!containsIngredient(held,'milk')&&canAddIngredient(held,'milk'))return hint('fridge','Go to fridge','Press F to add milk');
 return hint('ice-dispenser','Go to ice machine','Press F to add ice');
}
