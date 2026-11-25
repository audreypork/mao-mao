// Cups are immutable ingredient sets, serialized as legacy recipe keys where
// possible. Unfinished combinations use a + separated key, never a recipe guess.
// Keeping this wire format preserves saved cups and multiplayer inventory.
export const INGREDIENTS=['coffee','matcha','milk','ice'];
export const RECIPES={
 coffee:['coffee'],latte:['coffee','milk'],'iced-coffee':['coffee','ice'],
 'iced-latte':['coffee','milk','ice'],matcha:['matcha'],
 'matcha-latte':['matcha','milk'],'iced-matcha-latte':['matcha','milk','ice'],
 'dirty-matcha-latte':['coffee','matcha','milk'],
 'dirty-iced-matcha-latte':['coffee','matcha','milk','ice']
};
const legacy={'iced-matcha':['matcha','ice']};
export const isColdMilkCup=cup=>typeof cup==='string'&&cup.startsWith('cold:');
export function ingredients(cup){
 if(isColdMilkCup(cup)){const list=ingredients(cup.slice(5));return list?.includes('milk')&&!list.includes('ice')?list:null}
 if(cup==='clean')return [];
 const list=RECIPES[cup]??legacy[cup]??(typeof cup==='string'&&cup.includes('+')?cup.split('+'):null);
 return list&&list.length===new Set(list).size&&list.every(i=>INGREDIENTS.includes(i))?[...list]:null;
}
export function cupFromIngredients(list){
 if(!Array.isArray(list)||new Set(list).size!==list.length||list.some(i=>!INGREDIENTS.includes(i)))return null;
 if(!list.length)return 'clean';
 const sorted=INGREDIENTS.filter(i=>list.includes(i));
 return Object.keys({...RECIPES,...legacy}).find(key=>{const r=RECIPES[key]??legacy[key];return r.length===sorted.length&&r.every(i=>sorted.includes(i))})??sorted.join('+');
}
export const containsIngredient=(cup,ingredient)=>ingredients(cup)?.includes(ingredient)??false;
export function canAddIngredient(cup,ingredient){const list=ingredients(cup);return !!list&&!(ingredient==='ice'&&list.includes('milk')&&!isColdMilkCup(cup))&&INGREDIENTS.includes(ingredient)&&!list.includes(ingredient)&&(list.length>0||['coffee','matcha'].includes(ingredient))&&Object.values(RECIPES).some(r=>[...list,ingredient].every(i=>r.includes(i)))}
export function addIngredient(cup,ingredient){if(!canAddIngredient(cup,ingredient))return null;const result=cupFromIngredients([...ingredients(cup),ingredient]);return isColdMilkCup(cup)&&ingredient!=='ice'?'cold:'+result:result}
export function addColdMilk(cup){const result=addIngredient(cup,'milk');return result&&!containsIngredient(result,'ice')?'cold:'+result:result}
export function recipeForCup(cup){if(isColdMilkCup(cup))return null;const list=ingredients(cup);return list?Object.keys(RECIPES).find(k=>RECIPES[k].length===list.length&&RECIPES[k].every(i=>list.includes(i)))??null:null}
export function missingIngredients(cup,recipe){const list=ingredients(cup),target=RECIPES[recipe];return list&&target&&list.every(i=>target.includes(i))?target.filter(i=>!list.includes(i)):null}
export const ingredientStations={coffee:'coffee',matcha:'matcha',milk:'fridge',ice:'ice-dispenser'};
export function nextStations(cup,recipe){return [...new Set((missingIngredients(cup,recipe)??[]).map(i=>ingredientStations[i]))]}
export function availableRecipes(kitchen={}){
 const placed=type=>kitchen.stations===undefined?type==='coffee':kitchen.stations.some(s=>(s.type??s.id)===type&&s.counter!=null);
 return Object.keys(RECIPES).filter(key=>RECIPES[key].every(i=>i==='milk'?kitchen.fridgePlaced===true:i==='ice'?kitchen.iceDispenserPlaced===true:placed(i)));
}
