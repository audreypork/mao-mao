export const baseDrink=kind=>typeof kind==='string'?kind.replace(/^iced-/,''):kind;
export const isDrink=kind=>['coffee','latte','matcha','matcha-latte'].includes(baseDrink(kind));
export const hasMilk=kind=>['latte','matcha-latte'].includes(baseDrink(kind));
export const drinkName=kind=>(kind?.startsWith('iced-')?'Iced ':'')+({'coffee':'Coffee','latte':'Milk coffee','matcha':'Matcha','matcha-latte':'Milk matcha'}[baseDrink(kind)]??'Drink');
export const drinkColor=kind=>({'coffee':'#65412b','latte':'#bd8b57','matcha':'#90b34d','matcha-latte':'#c1d59a'}[baseDrink(kind)]??'#65412b');
export function iceDrink(state){
 if(!state.upgrades?.freezer||!isDrink(state.held)||state.held.startsWith('iced-'))return false;
 state.held='iced-'+state.held;
 if(state.iceLesson?.started)state.iceLesson.complete=true;
 return true;
}
export function chooseTemperature(drink,kitchen,random=Math.random){return kitchen.upgrades?.freezer&&random()<.35?'iced-'+drink:drink}
