import {fridgeAvailable} from './fridge.js?v=machine-rewards1';
import {containsIngredient,canAddIngredient,availableRecipes} from './recipes.js?v=barista-handoff1';
import {isDrink} from './drinks.js?v=matcha-heart2';
// auds: the first order after the matcha station arrives is a matcha latte, with its own lesson card.
// Stored with the kitchen so saves keep it; retried next shift if it was never finished.
const hasMatchaStation=kitchen=>!!kitchen.stations?.some(s=>(s.type??s.id)==='matcha'&&s.counter!==null);
// auds (Dec 10): matcha drinks arrive one at a time, each with its own lesson card the first time it's ordered:
// matcha latte (the shift the station arrives), then plain matcha, then dirty matcha latte (only after the automatic whisk upgrade), one per shift.
export const MATCHA_LADDER=['matcha-latte','matcha','dirty-matcha-latte'];
const MATCHA_TITLES={'matcha-latte':'Make a matcha latte',matcha:'Make a plain matcha','dirty-matcha-latte':'Make a dirty matcha latte'};
export const matchaLessonTitle=drink=>MATCHA_TITLES[drink]??'Make a matcha';
const lessonDrink=lesson=>lesson.drink??(lesson.milk?'matcha-latte':'matcha');
export function learnedMatcha(kitchen){
 const lesson=kitchen.matchaLesson;if(!lesson)return null;
 const learned=new Set(lesson.learned??[]);if(lesson.complete)learned.add(lessonDrink(lesson));
 return [...learned];
}
// Matcha drinks customers may order. Before any matcha lesson (older saves, tests) every recipe is allowed.
// auds (Dec 11): the dirty matcha latte only joins the ladder once the first matcha upgrade (automatic whisk) is bought.
const dirtyReady=kitchen=>!!kitchen.upgrades?.matchaAuto;
export function matchaOnMenu(kitchen,drink){
 const base=drink?.replace('iced-','');if(!MATCHA_LADDER.includes(base))return true;
 if(base==='dirty-matcha-latte'&&!dirtyReady(kitchen))return false;
 const learned=learnedMatcha(kitchen);return !learned||learned.includes(base);
}
export function firstMatchaOrder(kitchen){
 if(!hasMatchaStation(kitchen))return false;
 const lesson=kitchen.matchaLesson,learned=learnedMatcha(kitchen)??[];
 // An unfinished lesson is retried next shift with the same drink.
 if(lesson&&!lesson.complete){lesson.started=false;return lessonDrink(lesson)}
 const available=availableRecipes(kitchen),drink=MATCHA_LADDER.find(d=>!learned.includes(d)&&available.includes(d)&&(d!=='dirty-matcha-latte'||dirtyReady(kitchen)));
 if(!drink)return false;
 kitchen.matchaLesson={drink,complete:false,started:false,milk:containsIngredient(drink,'milk'),learned};
 return drink;
}
export function matchaLessonPaused(kitchen,customers){
 const lesson=kitchen.matchaLesson;if(!lesson||lesson.complete)return false;
 const customer=customers.people[0];
 if(customer?.order===lessonDrink(lesson)&&['arriving','waiting'].includes(customer.phase))lesson.started=true;
 if(lesson.started&&!['arriving','waiting'].includes(customer?.phase)){lesson.complete=true;return false}
 return !!lesson.started;
}
const matchaPreps=kitchen=>kitchen.machineVersion?kitchen.stations.filter(m=>m.type==='matcha').flatMap(m=>m.slots.map(s=>s.production)).filter(Boolean):[kitchen.matcha].filter(Boolean);
const matchaMilkWaiting=kitchen=>kitchen.machineVersion?kitchen.stations.some(m=>m.type==='matcha'&&m.matchaMilk):!!kitchen.matchaMilk;
const coffeePreps=kitchen=>kitchen.machineVersion?kitchen.stations.filter(m=>m.type==='coffee').flatMap(m=>m.slots.map(s=>s.production)).filter(Boolean):[kitchen.brew,kitchen.brew2].filter(Boolean);
export function matchaLessonHint(kitchen,{near=null,fridgeOpen=false}={}){
 const lesson=kitchen.matchaLesson;if(!lesson?.started||lesson.complete)return null;
 const held=kitchen.held,wantsMilk=lesson.milk,wantsCoffee=containsIngredient(lessonDrink(lesson),'coffee');
 const hint=(target,text,action)=>({target,canInteract:!!action,text:near===target&&action?action:text});
 // Dirty matcha latte: make the matcha latte you already know, then add a coffee shot at the coffee machine.
 if(wantsCoffee){
  const brew=coffeePreps(kitchen).find(b=>containsIngredient(b.drink,'matcha'));
  if(brew){
   if(!brew.manual&&brew.remaining<=0)return held?hint('counter','Put down what you’re holding'):hint('coffee','Pick up your drink','Press F to get your drink');
   if(!brew.manual)return hint('coffee','It’s brewing...');
   return (brew.prep??0)>0?hint('coffee','Finish making the coffee'):hint('coffee','Make the coffee','Press F to use');
  }
  if(isDrink(held)&&containsIngredient(held,'matcha')&&containsIngredient(held,'milk')&&!containsIngredient(held,'coffee'))return hint('coffee','Walk to coffee machine','Press F to add coffee');
  if(isDrink(held)&&containsIngredient(held,'coffee')&&!containsIngredient(held,'matcha'))return hint('matcha','Go to matcha station','Press F to add matcha');
 }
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
 // auds (Dec 11): milk can go on the matcha station first, like the coffee machine's jug.
 if(held==='milk'&&wantsMilk&&!matchaMilkWaiting(kitchen))return hint('matcha','Go to matcha station','Press F to add milk');
 if(held)return hint('counter','Put down what you’re holding');
 return hint('cups','Go to the cup station','Press F to pick up a cup');
}
