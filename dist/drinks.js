import {ingredients,containsIngredient,addIngredient,recipeForCup} from './recipes.js';
import {fridgeAvailable} from './fridge.js';
export const baseDrink=kind=>typeof kind==='string'?kind.replace(/^iced-/,''):kind;
export const isDrink=kind=>(ingredients(kind)?.length??0)>0;
export const hasEspressoMatcha=kind=>containsIngredient(kind,'coffee')&&containsIngredient(kind,'matcha');
export const hasMilk=kind=>containsIngredient(kind,'milk');
export const drinkName=kind=>({'coffee':'Black coffee','latte':'Latte','iced-coffee':'Iced coffee','iced-latte':'Iced latte','matcha':'Matcha','matcha-latte':'Matcha latte','iced-matcha-latte':'Iced matcha latte','dirty-matcha-latte':'Dirty matcha latte','dirty-iced-matcha-latte':'Dirty iced matcha latte'}[kind]??ingredients(kind)?.join(' + ')??'Drink');
export const drinkColor=kind=>containsIngredient(kind,'matcha')?(hasMilk(kind)?'#c1d59a':'#90b34d'):(hasMilk(kind)?'#bd8b57':'#65412b');
export function iceDrink(state){
 if(!fridgeAvailable(state)||!isDrink(state.held)||containsIngredient(state.held,'ice'))return false;
 const iced=addIngredient(state.held,'ice');if(!iced)return false;state.held=iced;
 if(state.iceLesson?.started)state.iceLesson.complete=true;
 return true;
}
export function chooseTemperature(drink,kitchen,random=Math.random){const iced=addIngredient(drink,'ice');return fridgeAvailable(kitchen)&&iced&&recipeForCup(iced)&&random()<.35?iced:drink}
