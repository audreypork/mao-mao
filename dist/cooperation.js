import {storeInventoryItem} from './inventory.js?v=merged-release1';
import {movePiece} from './layout.js?v=merged-release1';
import {moveStation,rotateCounterContents} from './stations.js?v=merged-release1';
export function applyKitchenEdit(layout,kitchen,edit){
 if(edit?.type==='store')return storeInventoryItem(layout,kitchen,edit.itemType,edit.id);
 if(!edit||!Number.isInteger(edit.rotation)||edit.rotation<0||edit.rotation>3)return{ok:false,reason:'Invalid placement.'};
 if(edit.type==='station'){
  const station=kitchen.stations.find(s=>s.id===edit.id);if(!station||!moveStation(kitchen,layout,edit.id,edit.counter))return{ok:false,reason:'That counter is unavailable.'};
  station.rotation=edit.rotation;return{ok:true};
 }
 if(edit.type!=='piece')return{ok:false,reason:'Invalid placement.'};
 const piece=layout.find(p=>p.id===edit.id);if(!piece||piece.fixed)return{ok:false,reason:'This fixture stays in place.'};
 if(!['counter','fridge','bin'].includes(piece.kind)&&edit.rotation!==piece.rotation)return{ok:false,reason:'This piece does not rotate.'};
 const next=layout.map(p=>p.id===edit.id?{...p,rotation:edit.rotation}:p),result=movePiece(next,edit.id,edit.column,edit.row);
 if(!result.ok)return result;
 rotateCounterContents(kitchen,piece.id,edit.rotation-piece.rotation);Object.assign(piece,next.find(p=>p.id===edit.id));return{ok:true};
}
export function createPurchaseVote(id,item,proposer,round){return{id,item,round,votes:[proposer]}}
export function approvePurchase(vote,id,player,round){
 if(!vote||vote.id!==id||vote.round!==round||!['host','guest'].includes(player))return false;
 if(!vote.votes.includes(player))vote.votes.push(player);
 return vote.votes.includes('host')&&vote.votes.includes('guest');
}
export function createVoteDialog({onApprove,onReject}){
 const root=document.createElement('dialog');root.className='purchase-vote';root.setAttribute('aria-label','Purchase vote');
 root.innerHTML='<h2></h2><p class="vote-price"></p><p class="vote-count" role="status"></p><div><button class="vote-no">Cancel</button><button class="vote-yes">Approve</button></div>';
 document.body.append(root);let vote=null;
 root.querySelector('.vote-yes').onclick=()=>vote&&onApprove(vote.id);
 root.querySelector('.vote-no').onclick=()=>vote&&onReject(vote.id);
 root.oncancel=e=>{e.preventDefault();if(vote)onReject(vote.id)};
 return{get active(){return root.open},show(next,item,role){vote=next;if(!next){if(root.open)root.close();return}
 root.querySelector('h2').textContent=item.title;root.querySelector('.vote-price').textContent='$'+item.price;
 root.querySelector('.vote-count').textContent=next.votes.length+' / 2 players agree';
 const approved=next.votes.includes(role),button=root.querySelector('.vote-yes');button.disabled=approved;button.textContent=approved?'Approved ✓':'Approve';
 if(!root.open)root.showModal();
 }};
}

// Each player has one stamp; changing a choice never moves the other player's stamp.
export function moveUpgradeVote(current,item,player,round){
 if(!['host','guest'].includes(player)||typeof item!=='string'||!item)return current;
 const choices=current?.round===round?{...current.choices}:{};
 choices[player]=item;return{round,choices};
}
export function agreedUpgrade(vote){return vote?.choices?.host&&vote.choices.host===vote.choices.guest?vote.choices.host:null}
export function upgradeVoters(vote,item){return ['host','guest'].filter(player=>vote?.choices?.[player]===item)}
