import {unlockedByProfit} from './progression.js?v=goals200';
export function isMatchaUnlock(round){return round.phase==='finished'&&unlockedByProfit(round,'matcha')&&!round.matchaUnlockShown}
// The drinks an unlock adds, so players see what the new machine is for (tester 3 didn't get the fridge).
export function unlockRecipes(id,owns=()=>false){
 if(id==='fridge')return ['latte',...(owns('ice-dispenser')?['iced-latte']:[]),...(owns('matcha')?['matcha-latte']:[])];
 if(id==='matcha')return [owns('fridge')?'matcha-latte':'matcha'];
 if(id==='ice-dispenser')return ['iced-coffee',...(owns('fridge')?['iced-latte']:[])];
 return [];
}
export function createMatchaUnlock({portrait,ownsMachine=()=>false,openBook=null,onCelebrate=()=>{},onDone=()=>{}}){
 const dialog=document.createElement('dialog');
 dialog.className='clover-celebration matcha-unlock';
 dialog.setAttribute('aria-labelledby','matcha-unlock-title');
 dialog.innerHTML=`<div class="clover-confetti" aria-hidden="true">${Array.from({length:40},(_,i)=>`<i style="--x:${(i*37)%100}%;--turn:${i*71}deg;--delay:${(i%7)*.055}s;--color:${['#e6b557','#d7806d','#85a76f','#89b8c0','#be94bd'][i%5]}"></i>`).join('')}</div><svg class="unlock-arc" viewBox="0 0 520 130" aria-hidden="true"><path id="unlockArc" d="M20 125Q260 -15 500 125" fill="none"/><text text-anchor="middle"><textPath href="#unlockArc" startOffset="50%">NEW UNLOCK</textPath></text></svg><div class="clover-gift-hero"><img alt="Matcha station"></div><h2 id="matcha-unlock-title">Matcha station!</h2><button type="button" autofocus>Continue</button>`;
 document.body.append(dialog);
 let queue=[],currentRound=null,current=null;
 // auds: the unlock screen first (NEW UNLOCK + machine + name), then Continue opens the recipe book
 // with the drinks it adds flipping from ??? to unlocked with confetti.
 function next(){
  const recipes=current&&openBook&&dialog.dataset.step!=='recipes'?unlockRecipes(current.id,ownsMachine):[];
  if(recipes.length){dialog.dataset.step='recipes';dialog.close();openBook(recipes,()=>{if(queue.length){dialog.showModal();next()}else{current=null;onDone()}});return}
  const item=queue.shift();current=item;if(!item){dialog.close();onDone();return}
  currentRound[item.flag]=true;
  if(currentRound.pendingMachineGifts)delete currentRound.pendingMachineGifts[item.id];
  dialog.dataset.step='unlock';dialog.dataset.item=item.id;
  const img=dialog.querySelector('img');img.src=portrait(item.id);img.alt=item.title;
  dialog.querySelector('#matcha-unlock-title').textContent=item.title+'!';
  for(const el of dialog.querySelectorAll('.unlock-arc,.clover-gift-hero,#matcha-unlock-title')){el.style.animation='none';void el.offsetWidth;el.style.animation=''}
 }
 dialog.querySelector('button').onclick=next;
 return{show(round){
  if(dialog.open||round.phase!=='finished')return false;
  queue=[];currentRound=round;current=null;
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
