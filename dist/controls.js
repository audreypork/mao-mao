// Player key bindings (auds, Dec 2026): Up, Down, Left, Right, Use and Swap cups can be rebound in Settings.
// This file is the ONE source for which key does what and how a key is written on screen, so every
// prompt, lesson card and keycap reads from here. Import it as './controls.js?v=keys2' everywhere:
// a different ?v= makes a second copy of the module.
//
// Inside the game, keys are passed around by their default names ('w','a','s','d','f','q'), so movement
// and Use code never needs to know about rebinding: canonicalKey() turns whatever the player pressed
// into those names. Arrow keys keep moving the cat too, unless the player binds one to something else.
export const ACTIONS=[['up','Up'],['down','Down'],['left','Left'],['right','Right'],['use','Use'],['swap','Swap cups']];
export const DEFAULT_KEYS=Object.freeze({up:'w',down:'s',left:'a',right:'d',use:'f',swap:'q'});
// swap = trade the two cups on the serving tray (Carry 2 cups upgrade).
const CANONICAL={up:'w',down:'s',left:'a',right:'d',use:'f',swap:'q'};
const ARROW={up:'arrowup',down:'arrowdown',left:'arrowleft',right:'arrowright'};
const STORE='mao-key-bindings-v1';
// Keys the game already uses for something else (menus, dash, emotes, view, close-ups, B for the recipe book) can't be bound.
export const RESERVED_KEYS=new Set(['escape',' ','tab','enter','backspace','v','r','i','m','x','b','1','2','3','shift','control','alt','meta','capslock','contextmenu','os','fn','dead','unidentified','process']);

function storage(){try{return globalThis.localStorage??null}catch{return null}}
function load(){
 const keys={...DEFAULT_KEYS};
 try{const saved=JSON.parse(storage()?.getItem(STORE)||'null');if(saved&&typeof saved==='object')for(const [action] of ACTIONS){const key=saved[action];if(typeof key==='string'&&key&&!RESERVED_KEYS.has(key))keys[action]=key}}catch{}
 // A broken save with the same key twice falls back to the defaults.
 return new Set(Object.values(keys)).size===ACTIONS.length?keys:{...DEFAULT_KEYS};
}
let bindings=load();
const listeners=new Set();
function changed(){
 try{storage()?.setItem(STORE,JSON.stringify(bindings))}catch{}
 for(const fn of listeners){try{fn(getKeys())}catch{}}
}

export function getKeys(){return{...bindings}}
export function keyFor(action){return bindings[action]}
export function onKeysChange(fn){listeners.add(fn);return()=>listeners.delete(fn)}
export function normaliseKey(key){return typeof key==='string'?key.toLowerCase():''}
export function canBind(key){const k=normaliseKey(key);return !!k&&!RESERVED_KEYS.has(k)&&!/^f\d+$/.test(k)}
// Binds a key. If another action had it, the two swap so nothing is ever left with two jobs.
export function setKey(action,key){
 const k=normaliseKey(key);if(!(action in bindings)||!canBind(k))return{ok:false};
 const other=ACTIONS.map(([a])=>a).find(a=>a!==action&&bindings[a]===k);
 if(other)bindings[other]=bindings[action];
 bindings[action]=k;changed();
 return{ok:true,swapped:other??null};
}
export function resetKeys(){bindings={...DEFAULT_KEYS};changed()}
export function isDefaultKeys(){return ACTIONS.every(([a])=>bindings[a]===DEFAULT_KEYS[a])}

// What a pressed key means in the game's default names: 'w','a','s','d','f','q', an arrow, or the key itself.
// Returns '' for a default letter that the player has moved somewhere else, so it does nothing.
export function canonicalKey(key){
 const k=normaliseKey(key);if(!k)return '';
 for(const [action] of ACTIONS)if(bindings[action]===k)return CANONICAL[action];
 if(Object.values(CANONICAL).includes(k))return '';
 return k;
}
export function actionForKey(key){
 const k=normaliseKey(key);
 for(const [action] of ACTIONS)if(bindings[action]===k)return action;
 for(const [action,arrow] of Object.entries(ARROW))if(arrow===k)return action;
 return null;
}

const NAMES={arrowup:'↑',arrowdown:'↓',arrowleft:'←',arrowright:'→',' ':'Space',delete:'Del',pageup:'PgUp',pagedown:'PgDn',home:'Home',end:'End',insert:'Ins'};
export function keyLabel(key){const k=normaliseKey(key);if(NAMES[k])return NAMES[k];return k.length===1?k.toUpperCase():k[0].toUpperCase()+k.slice(1)}
export function actionLabel(action){return keyLabel(bindings[action])}
// The four move keys written the way the game used to say "WASD" (in W A S D order).
export function moveLabel(){const labels=['up','left','down','right'].map(actionLabel);return labels.every(l=>l.length===1)?labels.join(''):labels.join(' ')}
// Rewrites game copy written with the default keys ("Press F to serve", "Use WASD to move around")
// to the player's own keys. Copy can keep saying F and WASD; this runs where the text is shown.
export function keyText(text){
 if(typeof text!=='string'||isDefaultKeys())return text;
 return text.replace(/\bWASD\b/g,()=>moveLabel()).replace(/\bPress F\b/g,()=>'Press '+actionLabel('use')).replace(/\bF to\b/g,()=>actionLabel('use')+' to');
}

// Keep tabs and module copies in step when another copy saves new keys.
try{globalThis.addEventListener?.('storage',e=>{if(e.key===STORE){bindings=load();for(const fn of listeners){try{fn(getKeys())}catch{}}}})}catch{}
