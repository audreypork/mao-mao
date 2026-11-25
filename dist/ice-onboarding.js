import {containsIngredient} from './recipes.js';
import {fridgeAvailable} from './fridge.js';
import {isDrink} from './drinks.js';
// Shared kitchen progress survives retries, saves and co-op snapshots.
export function firstIceOrder(kitchen){
 if(!fridgeAvailable(kitchen)||kitchen.iceLesson?.complete)return false;
 kitchen.iceLesson={complete:false,started:false};
 return true;
}
export function iceLessonPaused(kitchen,customers){
 const lesson=kitchen.iceLesson;if(!lesson||lesson.complete)return false;
 if(customers.people[0]?.order==='iced-coffee'&&customers.people[0].phase==='waiting')lesson.started=true;
 return !!lesson.started;
}
export function iceLessonHint(kitchen,{near=null}={}){
 if(!kitchen.iceLesson?.started||kitchen.iceLesson.complete||!isDrink(kitchen.held)||containsIngredient(kitchen.held,'ice'))return null;
 return{target:'fridge',canInteract:true,text:near==='fridge'?'Press F to add ice to your drink!':'Bring your drink to any side of the fridge and press F to add ice.'};
}
