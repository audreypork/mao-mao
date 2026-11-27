import {containsIngredient} from './recipes.js?v=barista-handoff1';
import {drinkColor,hasMilk,hasEspressoMatcha,hasFoam} from './drinks.js?v=barista-handoff1';
// Glass shows the drink colour and espresso / matcha / milk layers.
export function customerOrderArt(kind){
 // Stronger contrast at the small order-bubble size; milk matcha keeps its light green.
 const drink=containsIngredient(kind,'matcha')&&!hasMilk(kind)?'#274d24':drinkColor(kind);
 const foam=hasFoam(kind)?'<ellipse cx="27" cy="22" rx="7" ry="3.5" fill="#f5e9cb"/>':'';
 return `<svg viewBox="0 0 64 60" aria-hidden="true"><path d="M46 23h6c12 0 12 21 0 21h-7" fill="none" stroke="#a1bcc1" stroke-width="6"/><path d="M7 22h40v22c0 17-40 17-40 0Z" fill="${drink}" stroke="#a1bcc1" stroke-width="2"/>${hasEspressoMatcha(kind)?`<path d="M8 23h38v10H8z" fill="#58301c"/><path d="M8 33h38v11H8z" fill="${drink}"/><path d="M8 44h38c0 16-38 16-38 0" fill="${hasMilk(kind)?'#f5e9cb':drink}"/>`:''}<path d="M11 31v12c0 6 5 9 9 10" fill="none" stroke="#f4ffff" stroke-opacity=".8" stroke-width="3" stroke-linecap="round"/><ellipse cx="27" cy="22" rx="20" ry="10" fill="#c5dce0"/><ellipse cx="27" cy="22" rx="16.5" ry="7.5" fill="${drink}"/>${hasEspressoMatcha(kind)?'<path d="M10.5 22a16.5 7.5 0 0 1 33 0Z" fill="#58301c"/>':''}${foam}${containsIngredient(kind,'ice')?'<path d="M16 17h8v7h-8zM29 22h8v7h-8z" fill="#e4f7ff" stroke="#8bbecb" stroke-width="1"/>':''}${containsIngredient(kind,'ice')?'':'<path d="M21 9c-4-3 4-4 0-7M33 9c-4-3 4-4 0-7" fill="none" stroke="#947a61" stroke-width="1.8" stroke-linecap="round"/>'}</svg>`;
}
