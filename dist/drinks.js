import {ingredients,containsIngredient,addIngredient,recipeForCup,cupFromIngredients,isColdMilkCup} from './recipes.js?v=barista-handoff1';
import {iceAvailable} from './ice-dispenser.js?v=machine-rewards1';
export const baseDrink=kind=>typeof kind==='string'?kind.replace(/^iced-/,''):kind;
export const isDrink=kind=>(ingredients(kind)?.length??0)>0;
export const isHotDrink=kind=>isDrink(kind)&&!isColdMilkCup(kind)&&!containsIngredient(kind,'ice');
export const hasEspressoMatcha=kind=>containsIngredient(kind,'coffee')&&containsIngredient(kind,'matcha');
// Hot milk drinks get the cream heart: lattes and (auds, Dec 10) matcha lattes, so they read apart from plain matcha.
// A dirty matcha latte keeps its espresso top instead.
export const hasFoam=kind=>!isColdMilkCup(kind)&&containsIngredient(kind,'milk')&&!containsIngredient(kind,'ice')&&!hasEspressoMatcha(kind);
export const hasMilk=kind=>containsIngredient(kind,'milk');
export const drinkName=kind=>isColdMilkCup(kind)?'Cold '+drinkName(kind.slice(5)):({'coffee':'Black coffee','latte':'Latte','iced-coffee':'Iced coffee','iced-latte':'Iced latte','matcha':'Matcha','matcha-latte':'Matcha latte','iced-matcha-latte':'Iced matcha latte','dirty-matcha-latte':'Dirty matcha latte','dirty-iced-matcha-latte':'Dirty iced matcha latte'}[kind]??ingredients(kind)?.join(' + ')??'Drink');
export const drinkColor=kind=>containsIngredient(kind,'matcha')?(hasMilk(kind)?'#90b34d':'#42672c'):(hasMilk(kind)?'#bd8b57':'#65412b');
export function iceDrink(state){
 if(!iceAvailable(state)||!isDrink(state.held)||containsIngredient(state.held,'ice'))return false;
 const iced=addIngredient(state.held,'ice');if(!iced)return false;state.held=iced;
 if(state.iceLesson?.started)state.iceLesson.complete=true;
 return true;
}
export function chooseTemperature(drink,kitchen,random=Math.random){const list=ingredients(drink),iced=list&&!list.includes('ice')?cupFromIngredients([...list,'ice']):null;return iceAvailable(kitchen)&&iced&&recipeForCup(iced)&&random()<.35?iced:drink}
