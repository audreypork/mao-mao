import {completedShifts} from './shifts.js?v=barista-handoff1';
import {cash} from './money-format.js?v=ext1';
import {migrateFridgeSave} from './fridge.js?v=machine-rewards1';
import {migrateMachines,validMachines} from './machines.js?v=buy-another2';
import {restartRound} from './rounds.js?v=tray-park1';
import {initialCustomers} from './customers.js?v=fifo-cups1';
export const SAVE_SLOTS=3;
const PREFIX='purr-game-v1-';
const copy=value=>JSON.parse(JSON.stringify(value));
export function validGame(s){
 if(!s||typeof s!=='object'||!s.round||!s.customers||!s.kitchen||!s.upgrades||!s.player||!s.look)return false;
 if(!['ready','playing','finished'].includes(s.round.phase)||!Number.isInteger(s.round.number)||s.round.number<0||!Number.isFinite(s.round.remaining)||s.round.remaining<0)return false;
 if(!Number.isFinite(s.customers.money)||!Array.isArray(s.customers.people)||s.customers.people.length<4||s.customers.people.length>16)return false;
 if(!Array.isArray(s.layout)||s.layout.length<1||s.layout.length>40||!Array.isArray(s.kitchen.stations)||!s.kitchen.loose||!Array.isArray(s.kitchen.returns))return false;
 if(!['x','z','angle'].every(k=>Number.isFinite(s.player[k])))return false;
 if(!s.layout.every(p=>p&&typeof p.id==='string'&&['counter','order-counter','return-counter','bin','fridge','ice-dispenser'].includes(p.kind)&&Number.isFinite(p.column)&&Number.isFinite(p.row)&&Number.isFinite(p.rotation)))return false;
 return validMachines(s.kitchen)&&s.kitchen.stations.every(st=>st&&typeof st.id==='string'&&['coffee','cups','sink','matcha'].includes(st.type??st.id)&&(st.counter===null||s.layout.some(p=>p.id===st.counter)));
}
export function savedGameLabel(game){const count=completedShifts(game.round);const money=cash(game.customers.money);return count?money+' after '+count+' '+(count===1?'shift':'shifts'):money+', no shifts yet'}
export function createSaveStore(storage){
 const key=id=>{if(!Number.isInteger(id)||id<0||id>=SAVE_SLOTS)throw Error('Choose one of the three save slots.');return PREFIX+id};
 function read(id){
  const raw=storage.getItem(key(id));if(!raw)return null;
  try{const entry=JSON.parse(raw);if(entry.version!==1||!validGame(entry.game))throw Error();
   // Older versions saved during service. Resume those at kitchen preparation.
   const game=migrateFridgeSave(entry.game);game.round.shiftsCompleted=completedShifts(game.round);
   migrateMachines(game.kitchen,game.upgrades);
   if(game.round.phase==='playing'){
    game.kitchen.upgrades=game.upgrades;
    restartRound(game.round,game.customers,game.kitchen);
    delete game.kitchen.upgrades;
    Object.assign(game.customers,initialCustomers(game.kitchen,game.round.number),{money:game.round.startingMoney});
    game.player.held=null;
   }
   migrateMachines(game.kitchen,game.upgrades);
   // Resume milk left waiting in the removed temperature-choice menu.
   for(const m of game.kitchen.stations){const milk=m.type==='coffee'?m.milk:null;if(milk?.amount===1&&!milk.steamed&&milk.remaining===undefined&&milk.temperature===20&&milk.texture===0)milk.remaining=3}
   return entry}
  catch{throw Error('This save cannot be loaded. You can overwrite it with a new game.')}
 }
 return{
  list(){return Array.from({length:SAVE_SLOTS},(_,id)=>{try{return{id,entry:read(id)}}catch(error){return{id,error:error.message}}})},
  load(id){const entry=read(id);if(!entry)throw Error('This slot is empty.');return copy(entry.game)},
  save(id,game,{overwrite=false}={}){
   const name=key(id);if(!validGame(game))throw Error('The café is not ready to save yet.');
   if(game.round.phase==='playing')throw Error('Save your game during kitchen preparation, between shifts.');
   if(storage.getItem(name)&&!overwrite)throw Error('Confirm before overwriting this slot.');
   const entry={version:1,savedAt:new Date().toISOString(),game:copy(game)};
   storage.setItem(name,JSON.stringify(entry));return entry;
  }
 };
}
export function consumeGameLaunch(storage,store){
 try{const raw=storage.getItem('purr-game-launch');storage.removeItem('purr-game-launch');if(!raw)return null;
  const request=JSON.parse(raw);if(!Number.isInteger(request.slot)||request.slot<0||request.slot>=SAVE_SLOTS)return null;
  if(request.type==='load')return{...request,game:store.load(request.slot)};
  if(request.type==='new')return request;
 }catch{}
 return null;
}
export function queueGameLaunch(storage,type,slot){
 if(!['load','new'].includes(type)||!Number.isInteger(slot)||slot<0||slot>=SAVE_SLOTS)throw Error('Invalid game selection.');
 storage.setItem('purr-game-launch',JSON.stringify({type,slot}));
}

export function automaticGameLaunch(store){
 const slots=store.list();
 if(slots.length!==SAVE_SLOTS||slots.some(slot=>!slot.entry||slot.error))return null;
 const latest=slots.reduce((a,b)=>(Date.parse(b.entry.savedAt)||0)>(Date.parse(a.entry.savedAt)||0)?b:a);
 return{type:'load',slot:latest.id,game:store.load(latest.id)};
}
