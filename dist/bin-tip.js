import {recipeForCup} from './recipes.js?v=barista-handoff1';
import {isDrink} from './drinks.js?v=matcha-heart2';
// auds (Dec 11): shift 1 no longer teaches the bin, so the bin gets its own tip. It shows when you carry a
// drink no Rat wants (or leave a wrong drink on the window) for a few seconds, and stops for good once
// you've emptied a drink into the bin. Copy rule: every line starts with a verb, no full stops.
export const BIN_TIP_DELAY=4;
export function wantedDrinks(customers){
 const people=[...(customers?.people??[]),customers?.upcoming].filter(p=>p&&['arriving','waiting'].includes(p.phase));
 return new Set(people.flatMap(p=>p.items??[p.order??'coffee']));
}
export function unwantedDrink(drink,customers){return isDrink(drink)&&!wantedDrinks(customers).has(recipeForCup(drink))}
export function binTipHint(kitchen,customers,{near=null,heldFor=0,windowFor=0}={}){
 if(kitchen.binLearned)return null;
 if(unwantedDrink(kitchen.held,customers)&&heldFor>=BIN_TIP_DELAY)return{target:'bin',canInteract:true,binTip:true,text:near==='bin'?'Press F to empty':'Go to bin'};
 if(!kitchen.held&&unwantedDrink(kitchen.loose?.['order-counter'],customers)&&windowFor>=BIN_TIP_DELAY)return{target:'order-counter',canInteract:true,binTip:true,text:near==='order-counter'?'Press F to pick up':'Pick up the drink'};
 return null;
}
// Tracks how long the same unwanted drink has been in your paws (or sitting on the window).
export function createBinTipClock(){
 let held=null,heldAt=0,win=null,winAt=0;
 return{tick(kitchen,customers,now){
  const h=unwantedDrink(kitchen.held,customers)?kitchen.held:null;if(h!==held){held=h;heldAt=now}
  const w=unwantedDrink(kitchen.loose?.['order-counter'],customers)?kitchen.loose['order-counter']:null;if(w!==win){win=w;winAt=now}
  return{heldFor:held?(now-heldAt)/1000:0,windowFor:win?(now-winAt)/1000:0};
 }};
}
