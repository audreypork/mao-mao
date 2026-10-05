// Only the station being used may be changed by its remote operator.
export const SESSION_VERSION=7;
export const stationKey=type=>type==='milk'?'coffee':type;
const fields={coffee:['brew','brew2'],milk:['brew','brew2','milk','milkSupply'],sink:['sinkCup','sinkCup2','washRemaining','washRemaining2','washDetail'],matcha:['matcha'],fridge:[]};
export const stationFields=type=>fields[type]??[];
export const clone=value=>value===undefined?null:JSON.parse(JSON.stringify(value));
export function stationPatch(state,type){return Object.fromEntries(stationFields(type).map(key=>[key,clone(state[key])]))}
export function applyStationPatch(state,type,patch){
 if(!Object.hasOwn(fields,type)||!patch||typeof patch!=='object')return false;
 // Bound incoming data before allowing it into the renderer or simulation.
 const safe=(v,depth=0)=>depth<8&&(v===null||typeof v==='boolean'||(typeof v==='number'&&Number.isFinite(v)&&Math.abs(v)<10000)||(typeof v==='string'&&v.length<40)||(Array.isArray(v)&&v.length<=12&&v.every(x=>safe(x,depth+1)))||(typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length<=15&&Object.entries(v).every(([k,x])=>!['__proto__','constructor','prototype'].includes(k)&&safe(x,depth+1))));
 if(!safe(patch))return false;
 const number=(v,min,max)=>typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max;
 const checks={
  brew:v=>v===null||(v&&typeof v==='object'&&number(v.remaining,0,3)&&typeof v.manual==='boolean'&&number(v.prep,0,6)&&(!v.drink||['coffee','latte'].includes(v.drink))),
  sinkCup:v=>v===null||['dirty','clean'].includes(v),washRemaining:v=>number(v,0,2),
  washDetail:v=>v===null||(v&&Array.isArray(v.marks)&&v.marks.length===6&&v.marks.every(n=>number(n,0,1))&&number(v.rinse,0,1)&&typeof v.soaped==='boolean'),
  milkSupply:v=>typeof v==='boolean',
  milk:v=>v===null||(v&&v.type==='regular'&&number(v.amount,0,1)&&number(v.temperature,0,85)&&number(v.texture,0,1)&&number(v.poured,0,1)&&typeof v.steamed==='boolean'&&(v.remaining===undefined||number(v.remaining,0,3))),
  matcha:v=>v===null||(v&&number(v.step,0,3)&&number(v.progress,0,1)&&typeof v.ready==='boolean'&&(v.drink===undefined||['matcha','matcha-latte','iced-matcha','iced-matcha-latte'].includes(v.drink))&&(v.automatic===undefined||typeof v.automatic==='boolean')&&(v.remaining===undefined||number(v.remaining,0,4))&&(v.poured===undefined||typeof v.poured==='boolean'))
 };
 checks.brew2=checks.brew;checks.sinkCup2=checks.sinkCup;checks.washRemaining2=v=>v===null||number(v,0,2);
 if(stationFields(type).some(key=>Object.hasOwn(patch,key)&&!checks[key](patch[key])))return false;
 for(const key of stationFields(type))if(Object.hasOwn(patch,key))state[key]=clone(patch[key]);
 return true;
}
export function validPose(p){return p&&['x','z','angle'].every(k=>Number.isFinite(p[k]))&&Math.abs(p.x)<25&&Math.abs(p.z)<25&&Math.abs(p.angle)<100000}
export function validCode(code){return typeof code==='string'&&/^[A-Z0-9]{4,12}$/.test(code)}
export function makeLease(type,round){return{type,key:stationKey(type),round,token:crypto.randomUUID()}}
export function acceptsLease(lease,message,round){return !!lease&&message?.token===lease.token&&lease.round===round&&message.round===round}
// Ingredients return to pantry; cups return through the existing recovery queue.
export function recoverHeldItem(kitchen,player,queue){
 if(player.held==='milk')kitchen.groceryMilk=(kitchen.groceryMilk??0)+1;
 else if(player.held)queue.push(player.held);
 player.held=null;
}
