import {syncFridgeState} from './fridge.js?v=machine-rewards1';
export const STARTER_ITEMS=Object.freeze([
 {id:'counter-2',type:'piece',title:'Counter',art:'counter'},
 {id:'cups',type:'station',title:'Cup station',art:'cups'},
 {id:'coffee',type:'station',title:'Coffee machine',art:'coffee1'},
 {id:'sink',type:'station',title:'Sink',art:'sink1'}
]);
export function inventoryItems(layout,kitchen){
 const pieces=layout.filter(p=>p.stored&&!p.fixed).map(p=>({id:p.id,type:'piece',title:p.kind==='counter'?'Counter':p.kind==='fridge'?'Fridge':p.kind==='ice-dispenser'?'Ice dispenser':'Bin',art:p.kind}));
 const stations=kitchen.stations.filter(s=>!s.counter).map(s=>STARTER_ITEMS.find(i=>i.id===s.id)??{id:s.id,type:'station',title:({coffee:'Coffee machine',sink:'Sink',matcha:'Matcha station'})[s.type]??'Matcha station',art:s.type==='matcha'?'matcha':(s.type??'matcha')+'1'});
 return [...pieces,...stations].sort((a,b)=>{const rank=id=>{const i=STARTER_ITEMS.findIndex(item=>item.id===id);return i<0?STARTER_ITEMS.length:i};return rank(a.id)-rank(b.id)});
}
export function storageReason(layout,kitchen,type,id){
 if(type==='station')return kitchen.stations.some(s=>s.id===id)?null:'Choose a station first.';
 const piece=layout.find(p=>p.id===id);
 if(type!=='piece'||!piece||piece.fixed)return 'This fixture stays in place.';
 if(kitchen.stations.some(s=>s.counter===id)||kitchen.loose[id])return 'Remove the item on top before storing this counter.';
 return null;
}
export function storeInventoryItem(layout,kitchen,type,id){
 const reason=storageReason(layout,kitchen,type,id);if(reason)return{ok:false,reason};
 if(type==='station')kitchen.stations.find(s=>s.id===id).counter=null;
 else{layout.find(p=>p.id===id).stored=true;syncFridgeState(kitchen,layout)}
 return{ok:true};
}
export function kitchenReady(layout,kitchen,round={number:0}){return (round.number??0)>0||!layout.some(p=>p.stored&&!p.fixed)&&!kitchen.stations.some(s=>!s.counter)}

// Each completed round gets one automatic opening opportunity, even when empty.
export function createInventoryAutoOpen(){
 let handledRound=0;
 return({number,phase,doneRound,available,hasItems})=>{
  if(!available||phase!=='finished'||number<=handledRound||doneRound!==number)return false;
  handledRound=number;
  return hasItems;
 };
}
