import {containsIngredient} from './recipes.js';
import {drinkColor,hasMilk} from './drinks.js';
// Match the blue serving cup; the open top shows which drink is inside.
export function customerOrderArt(kind){
 const drink=drinkColor(kind);
 const foam=hasMilk(kind)?'<ellipse cx="27" cy="22" rx="7" ry="3.5" fill="#f5e9cb"/>':'';
 return `<svg viewBox="0 0 64 60" aria-hidden="true"><path d="M46 23h6c12 0 12 21 0 21h-7" fill="none" stroke="#376c9d" stroke-width="6"/><path d="M7 22h40v22c0 17-40 17-40 0Z" fill="#376c9d"/><path d="M11 31v12c0 6 5 9 9 10" fill="none" stroke="#548eaa" stroke-width="3" stroke-linecap="round"/><ellipse cx="27" cy="22" rx="20" ry="10" fill="#548eaa"/><ellipse cx="27" cy="22" rx="16.5" ry="7.5" fill="${drink}"/>${foam}${containsIngredient(kind,'ice')?'<path d="M16 17h8v7h-8zM29 22h8v7h-8z" fill="#e4f7ff" stroke="#8bbecb" stroke-width="1"/>':''}<path d="M21 9c-4-3 4-4 0-7M33 9c-4-3 4-4 0-7" fill="none" stroke="#947a61" stroke-width="1.8" stroke-linecap="round"/></svg>`;
}
