import {unlockedByProfit} from './progression.js?v=barista-handoff1';
export function isMatchaUnlock(round){return round.phase==='finished'&&unlockedByProfit(round,'matcha')&&!round.matchaUnlockShown}
export function createMatchaUnlock({portrait,ownsMachine=()=>false,onCelebrate=()=>{}}){
 const dialog=document.createElement('dialog');
 dialog.className='clover-celebration matcha-unlock';
 dialog.setAttribute('aria-labelledby','matcha-unlock-title');
 dialog.setAttribute('aria-describedby','matcha-unlock-copy');
 dialog.innerHTML=`<div class="clover-confetti" aria-hidden="true">${Array.from({length:40},(_,i)=>`<i style="--x:${(i*37)%100}%;--turn:${i*71}deg;--delay:${(i%7)*.055}s;--color:${['#e6b557','#d7806d','#85a76f','#89b8c0','#be94bd'][i%5]}"></i>`).join('')}</div><div class="clover-gift-hero"><img alt="Matcha station"></div><h2 id="matcha-unlock-title">You unlocked the <strong>Matcha station</strong>!</h2><p id="matcha-unlock-copy">Matcha sells for <strong>$10</strong>, so you make more money than coffees.</p><p class="matcha-unlock-shop">Your first station is free. Place it from your inventory.</p><button type="button" autofocus>Continue</button>`;
 document.body.append(dialog);
 let queue=[],currentRound=null;
 function next(){
  const item=queue.shift();if(!item){dialog.close();return}
  currentRound[item.flag]=true;
  if(currentRound.pendingMachineGifts)delete currentRound.pendingMachineGifts[item.id];
  const img=dialog.querySelector('img');img.src=portrait(item.id);img.alt=item.title;
  dialog.querySelector('#matcha-unlock-title').textContent=item.title+' unlocked';
  dialog.querySelector('#matcha-unlock-copy').textContent=item.copy;
  dialog.querySelector('.matcha-unlock-shop').textContent=item.action;
 }
 dialog.querySelector('button').onclick=next;
 return{show(round){
  if(dialog.open||round.phase!=='finished')return false;
  queue=[];currentRound=round;
  // Only a newly delivered gift may announce an item already in the café.
  for(const [id,flag,claimed] of [['fridge','fridgeUnlockShown','fridgeGiftClaimed'],['matcha','matchaUnlockShown',null],['ice-dispenser','iceUnlockShown','iceGiftClaimed']]){
   if(!round.pendingMachineGifts?.[id]&&(ownsMachine(id)||round[claimed]))round[flag]=true;
  }
  if(unlockedByProfit(round,'fridge')&&!round.fridgeUnlockShown)queue.push({id:'fridge',flag:'fridgeUnlockShown',title:'Fridge',copy:'You earned a fridge by reaching $25 profit in one shift!',action:'Your reward is in your inventory. Place it to start making milk drinks.'});
  if(isMatchaUnlock(round))queue.push({id:'matcha',flag:'matchaUnlockShown',title:'Matcha station',copy:'You reached $60 profit in one shift. Matcha sells for $10.',action:'Your first station is free. Place it from your inventory.'});
  if(unlockedByProfit(round,'ice')&&!round.iceUnlockShown)queue.push({id:'ice-dispenser',flag:'iceUnlockShown',title:'Ice dispenser',copy:'You reached $80 profit in one shift.',action:'Added to your inventory. Place it to start making iced drinks.'});
  if(!queue.length)return false;
  next();dialog.showModal();onCelebrate();return true;
 },get active(){return dialog.open}};
}
