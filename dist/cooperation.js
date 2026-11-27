import {syncFridgeState} from './fridge.js?v=barista-handoff1';
import {storeInventoryItem} from './inventory.js?v=barista-handoff1';
import {movePiece} from './layout.js?v=barista-handoff1';
import {moveStation,rotateCounterContents} from './stations.js?v=barista-handoff1';
export function applyKitchenEdit(layout,kitchen,edit){
 if(edit?.type==='store')return storeInventoryItem(layout,kitchen,edit.itemType,edit.id);
 if(!edit||!Number.isInteger(edit.rotation)||edit.rotation<0||edit.rotation>3)return{ok:false,reason:'Invalid placement.'};
 if(edit.type==='station'){
  const station=kitchen.stations.find(s=>s.id===edit.id);if(!station||!moveStation(kitchen,layout,edit.id,edit.counter))return{ok:false,reason:'That counter is unavailable.'};
  station.rotation=edit.rotation;return{ok:true};
 }
 if(edit.type!=='piece')return{ok:false,reason:'Invalid placement.'};
 const piece=layout.find(p=>p.id===edit.id);if(!piece||piece.fixed)return{ok:false,reason:'This fixture stays in place.'};
 if(!['counter','fridge','ice-dispenser','bin'].includes(piece.kind)&&edit.rotation!==piece.rotation)return{ok:false,reason:'This piece does not rotate.'};
 const next=layout.map(p=>p.id===edit.id?{...p,rotation:edit.rotation}:p),result=movePiece(next,edit.id,edit.column,edit.row);
 if(!result.ok)return result;
 rotateCounterContents(kitchen,piece.id,edit.rotation-piece.rotation);Object.assign(piece,next.find(p=>p.id===edit.id));syncFridgeState(kitchen,layout);return{ok:true};
}
// Each player has one stamp; changing a choice never moves the other player's stamp.
export function moveUpgradeVote(current,item,player,round){
 if(!['host','guest'].includes(player)||typeof item!=='string'||!item)return current;
 const choices=current?.round===round?{...current.choices}:{};
 choices[player]=item;return{round,choices};
}
export function agreedUpgrade(vote){return vote?.choices?.host&&vote.choices.host===vote.choices.guest?vote.choices.host:null}
export function upgradeVoters(vote,item){return ['host','guest'].filter(player=>vote?.choices?.[player]===item)}
