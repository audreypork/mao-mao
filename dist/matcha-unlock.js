import {unlockedByProfit} from './progression.js?v=barista-handoff1';
export function isMatchaUnlock(round){return round.phase==='finished'&&unlockedByProfit(round,'matcha')&&!round.matchaUnlockShown}
export function createMatchaUnlock({portrait,ownsMachine=()=>false,onCelebrate=()=>{},onDone=()=>{}}){
 const dialog=document.createElement('dialog');
 dialog.className='clover-celebration matcha-unlock';
 dialog.setAttribute('aria-labelledby','matcha-unlock-title');
 dialog.innerHTML=`<div class="clover-confetti" aria-hidden="true">${Array.from({length:40},(_,i)=>`<i style="--x:${(i*37)%100}%;--turn:${i*71}deg;--delay:${(i%7)*.055}s;--color:${['#e6b557','#d7806d','#85a76f','#89b8c0','#be94bd'][i%5]}"></i>`).join('')}</div><svg class="unlock-arc" viewBox="0 0 520 130" aria-hidden="true"><path id="unlockArc" d="M20 125Q260 -15 500 125" fill="none"/><text text-anchor="middle"><textPath href="#unlockArc" startOffset="50%">NEW UNLOCK</textPath></text></svg><div class="clover-gift-hero"><img alt="Matcha station"></div><h2 id="matcha-unlock-title">Matcha station!</h2><button type="button" autofocus>Continue</button>`;
 document.body.append(dialog);
 let queue=[],currentRound=null;
 function next(){
  const item=queue.shift();if(!item){dialog.close();onDone();return}
  currentRound[item.flag]=true;
  if(currentRound.pendingMachineGifts)delete currentRound.pendingMachineGifts[item.id];
  const img=dialog.querySelector('img');img.src=portrait(item.id);img.alt=item.title;
  // auds: just "NEW UNLOCK" curved over the art, the item's name under it, and the button.
  dialog.querySelector('#matcha-unlock-title').textContent=item.title+'!';
 }
 dialog.querySelector('button').onclick=next;
 return{show(round){
  if(dialog.open||round.phase!=='finished')return false;
  queue=[];currentRound=round;
  // Only a newly delivered gift may announce an item already in the café.
  for(const [id,flag,claimed] of [['fridge','fridgeUnlockShown','fridgeGiftClaimed'],['matcha','matchaUnlockShown',null],['ice-dispenser','iceUnlockShown','iceGiftClaimed']]){
   if(!round.pendingMachineGifts?.[id]&&(ownsMachine(id)||round[claimed]))round[flag]=true;
  }
  if(unlockedByProfit(round,'fridge')&&!round.fridgeUnlockShown)queue.push({id:'fridge',flag:'fridgeUnlockShown',title:'Fridge'});
  if(isMatchaUnlock(round))queue.push({id:'matcha',flag:'matchaUnlockShown',title:'Matcha station'});
  if(unlockedByProfit(round,'ice')&&!round.iceUnlockShown)queue.push({id:'ice-dispenser',flag:'iceUnlockShown',title:'Ice dispenser'});
  if(!queue.length)return false;
  next();dialog.showModal();onCelebrate();return true;
 },get active(){return dialog.open}};
}
