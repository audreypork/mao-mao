export const SAVE_SLOTS=3;
const key=slot=>'mao-mao.save.v1.slot-'+slot;
function checkSlot(slot){if(!Number.isInteger(slot)||slot<1||slot>SAVE_SLOTS)throw new Error('Choose a save slot from 1 to 3.')}
export function listSaveSlots(storage=localStorage){
 return Array.from({length:SAVE_SLOTS},(_,i)=>{
  const slot=i+1,raw=storage.getItem(key(slot));if(!raw)return{slot,empty:true};
  try{const save=JSON.parse(raw);if(save.version!==1||!save.state?.world?.round||!save.savedAt)throw Error();return{slot,empty:false,savedAt:save.savedAt,round:save.state.world.round.number,money:save.state.world.customers.money}}
  catch{return{slot,empty:false,unreadable:true}}
 });
}
export function saveGame(slot,state,storage=localStorage,now=new Date()){
 checkSlot(slot);
 const save={version:1,savedAt:now.toISOString(),state};
 storage.setItem(key(slot),JSON.stringify(save));return save;
}
