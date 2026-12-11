import {unlockedByProfit} from './progression.js?v=tester3';
export function isMatchaUnlock(round){return round.phase==='finished'&&unlockedByProfit(round,'matcha')&&!round.matchaUnlockShown}
// The drinks an unlock adds, so players see what the new machine is for (tester 3 didn't get the fridge).
export function unlockRecipes(id,owns=()=>false){
 if(id==='fridge')return ['latte',...(owns('ice-dispenser')?['iced-latte']:[]),...(owns('matcha')?['matcha-latte']:[])];
 if(id==='matcha')return [owns('fridge')?'matcha-latte':'matcha'];
 if(id==='ice-dispenser')return ['iced-coffee',...(owns('fridge')?['iced-latte']:[])];
 return [];
}
export function createMatchaUnlock({portrait,ownsMachine=()=>false,drinkPortrait=null,drinkName=k=>k,onCelebrate=()=>{},onDone=()=>{}}){
 const dialog=document.createElement('dialog');
 dialog.className='clover-celebration matcha-unlock';
 dialog.setAttribute('aria-labelledby','matcha-unlock-title');
 dialog.innerHTML=`<div class="clover-confetti" aria-hidden="true">${Array.from({length:40},(_,i)=>`<i style="--x:${(i*37)%100}%;--turn:${i*71}deg;--delay:${(i%7)*.055}s;--color:${['#e6b557','#d7806d','#85a76f','#89b8c0','#be94bd'][i%5]}"></i>`).join('')}</div><div class="clover-gift-hero"><img alt="Matcha station"><h2 id="matcha-unlock-title">Matcha station!</h2><div class="unlock-recipes" hidden><b>You can now make...</b><div class="unlock-recipe-row"></div></div></div><svg class="unlock-arc" viewBox="0 0 520 130" aria-hidden="true"><path id="unlockArc" d="M20 10Q260 150 500 10" fill="none"/><text text-anchor="middle"><textPath href="#unlockArc" startOffset="50%">NEW UNLOCK</textPath></text></svg><button type="button" autofocus>Continue</button>`;
 document.body.append(dialog);
 let queue=[],currentRound=null;
 function next(){
  const item=queue.shift();if(!item){dialog.close();onDone();return}
  currentRound[item.flag]=true;
  if(currentRound.pendingMachineGifts)delete currentRound.pendingMachineGifts[item.id];
  const img=dialog.querySelector('img');img.src=portrait(item.id);img.alt=item.title;
  dialog.querySelector('#matcha-unlock-title').textContent=item.title+'!';
  // auds: name tucked at the machine's bottom left, a thought bubble of round drink circles (each with a +) floating out of it.
  if(drinkPortrait)showRecipes(item);
 }
 function showRecipes(item){
  dialog.dataset.item=item.id;
  const recipes=unlockRecipes(item.id,ownsMachine),box=dialog.querySelector('.unlock-recipes'),row=box.querySelector('.unlock-recipe-row');
  row.replaceChildren();box.hidden=!recipes.length;
  for(const kind of recipes){const figure=document.createElement('figure'),circle=document.createElement('span'),picture=document.createElement('img'),plus=document.createElement('i'),name=document.createElement('figcaption');
   circle.className='unlock-recipe-circle';plus.className='unlock-recipe-new';plus.setAttribute('aria-hidden','true');picture.alt='';
   try{picture.src=drinkPortrait(kind)}catch{picture.hidden=true}
   name.textContent=drinkName(kind);circle.append(picture,plus);figure.append(circle,name);row.append(figure)}
  box.querySelector('b').textContent='You can now make...';
  // Restart the pop each time the next unlock shows.
  box.style.animation='none';void box.offsetWidth;box.style.animation='';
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
