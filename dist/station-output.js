import {containsIngredient} from './recipes.js?v=barista-handoff1';
import {drinkColor,hasMilk,hasEspressoMatcha,hasFoam,isHotDrink} from './drinks.js?v=barista-handoff1';
export function coffeeOutput(state){
 if(state.brew&&!state.brew.manual&&state.brew.remaining<=0)return state.brew.drink??'coffee';
 if(state.brew2&&!state.brew2.manual&&state.brew2.remaining<=0)return state.brew2.drink??'coffee';
 if(state.milk?.steamed&&state.milk.amount>0)return 'milk';
 return null;
}
export function outputArt(kind){
 if(kind==='milk')return '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M32 15h5c9 0 9 16 0 16h-5" fill="none" stroke="#718582" stroke-width="4"/><path d="m8 10 6 6h20l-2 24H12z" fill="#c0cecc" stroke="#718582" stroke-width="2"/><ellipse cx="23" cy="16" rx="10" ry="3" fill="#fff6de"/></svg>';
 const fill=drinkColor(kind);
 return `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M33 17h5c9 0 9 14 0 14h-5" fill="none" stroke="#a1bcc1" stroke-width="4"/><path d="M8 15h26v19q0 9-13 9T8 34z" fill="${fill}" stroke="#a1bcc1" stroke-width="1.5"/>${hasEspressoMatcha(kind)?`<path d="M9 16h24v9H9z" fill="#58301c"/><path d="M9 25h24v9H9z" fill="${drinkColor(kind)}"/><path d="M9 34h24q0 8-12 8T9 34" fill="${hasMilk(kind)?'#f5e9cb':drinkColor(kind)}"/>`:''}<path d="M12 23v10" stroke="#f4ffff" stroke-width="2" stroke-linecap="round"/><ellipse cx="21" cy="15" rx="13" ry="4" fill="#c5dce0"/><ellipse cx="21" cy="15" rx="10" ry="2.8" fill="${fill}"/>${hasEspressoMatcha(kind)?'<path d="M11 15a10 2.8 0 0 1 20 0Z" fill="#58301c"/>':''}${hasFoam(kind)?'<path d="M16 15q5-4 10 0-5 4-10 0" fill="#fff1d3"/>':''}${isHotDrink(kind)?'<path d="M16 9q-4-3 0-6M25 9q-4-3 0-6M33 10q-4-3 0-6" fill="none" stroke="#85948a" stroke-width="1.6" stroke-linecap="round"/>':''}${containsIngredient(kind,'ice')?'<path d="m14 12 5 1-1 5-5-1zM24 14h5v5h-5z" fill="#e4f7ff" stroke="#8bbecb" stroke-width=".7"/>':''}</svg>`;
}
