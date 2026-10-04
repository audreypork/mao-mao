import {drinkColor,hasMilk} from './drinks.js';
export function coffeeOutput(state){
 if(state.brew&&!state.brew.manual&&state.brew.remaining<=0)return state.brew.drink==='latte'?'latte':'coffee';
 if(state.brew2&&!state.brew2.manual&&state.brew2.remaining<=0)return state.brew2.drink==='latte'?'latte':'coffee';
 if(state.milk?.steamed&&state.milk.amount>0)return 'milk';
 return null;
}
export function outputArt(kind){
 if(kind==='milk')return '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M32 15h5c9 0 9 16 0 16h-5" fill="none" stroke="#718582" stroke-width="4"/><path d="m8 10 6 6h20l-2 24H12z" fill="#c0cecc" stroke="#718582" stroke-width="2"/><ellipse cx="23" cy="16" rx="10" ry="3" fill="#fff6de"/></svg>';
 const fill=drinkColor(kind);
 return `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M33 17h5c9 0 9 14 0 14h-5" fill="none" stroke="#548eaa" stroke-width="4"/><path d="M8 15h26v19q0 9-13 9T8 34z" fill="#548eaa"/><ellipse cx="21" cy="15" rx="13" ry="4" fill="#38677f"/><ellipse cx="21" cy="15" rx="10" ry="2.8" fill="${fill}"/>${hasMilk(kind)?'<path d="M16 15q5-4 10 0-5 4-10 0" fill="#fff1d3"/>':''}</svg>`;
}
