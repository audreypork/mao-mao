import {containsIngredient} from './recipes.js?v=barista-handoff1';
import {iceAvailable} from './ice-dispenser.js?v=barista-handoff1';
import {isDrink} from './drinks.js?v=barista-handoff1';
// Shared kitchen progress survives retries, saves and co-op snapshots.
export function firstIceOrder(kitchen){
 if(!iceAvailable(kitchen)||kitchen.iceLesson?.complete)return false;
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
 return{target:'ice-dispenser',canInteract:true,text:near==='ice-dispenser'?'Press F to add ice to your drink!':'Bring your drink to the ice dispenser and press F to add ice.'};
}
