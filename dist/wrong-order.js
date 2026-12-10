import {ingredients,recipeForCup,isColdMilkCup} from './recipes.js?v=barista-handoff1';
import {isDrink} from './drinks.js?v=barista-handoff1';
// auds: a wrong drink on the serving window makes the rat squeak and shake, and the order bubble
// highlights which drink is wrong and what it's missing or shouldn't have.
const NAMES={coffee:'coffee',matcha:'matcha',milk:'milk',ice:'ice'};
export function wrongOrder(person,drink){
 if(person?.phase!=='waiting'||!isDrink(drink))return null;
 const items=person.items??[person.order??'coffee'],made=recipeForCup(drink);
 if(made&&items.includes(made))return null;
 const have=ingredients(drink)??[];
 // Point at the ordered drink this cup is closest to (fewest ingredients off).
 let best=0,bestScore=Infinity;
 items.forEach((item,i)=>{const want=ingredients(item)??[],score=want.filter(x=>!have.includes(x)).length+have.filter(x=>!want.includes(x)).length;if(score<bestScore){best=i;bestScore=score}});
 const want=ingredients(items[best])??[],missing=want.filter(x=>!have.includes(x)),extra=have.filter(x=>!want.includes(x));
 const note=missing.length?'Needs '+missing.map(x=>NAMES[x]).join(' and '):extra.length?'No '+extra.map(x=>NAMES[x]).join(' or '):isColdMilkCup(drink)?'Needs steamed milk':'Wrong drink';
 return{index:best,missing,extra,note};
}
// Fires once each time a new wrong drink lands on the window.
export function createWrongOrderWatch(){
 let last=null;
 return{check(person,drink){const key=drink&&person?.phase==='waiting'?drink+'|'+(person.items??[person.order]).join(','):null;if(key===last)return null;last=key;return key?wrongOrder(person,drink):null}};
}
