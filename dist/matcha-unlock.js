import {unlockedByProfit} from './progression.js';
export function isMatchaUnlock(round){return round.phase==='finished'&&unlockedByProfit(round,'matcha')&&!round.matchaUnlockShown}
export function createMatchaUnlock({portrait,onCelebrate=()=>{}}){
 const dialog=document.createElement('dialog');
 dialog.className='clover-celebration matcha-unlock';
 dialog.setAttribute('aria-labelledby','matcha-unlock-title');
 dialog.setAttribute('aria-describedby','matcha-unlock-copy');
 dialog.innerHTML=`<div class="clover-confetti" aria-hidden="true">${Array.from({length:40},(_,i)=>`<i style="--x:${(i*37)%100}%;--turn:${i*71}deg;--delay:${(i%7)*.055}s;--color:${['#e6b557','#d7806d','#85a76f','#89b8c0','#be94bd'][i%5]}"></i>`).join('')}</div><div class="clover-gift-hero"><img alt="Matcha station"></div><h2 id="matcha-unlock-title">You unlocked the <strong>Matcha station</strong>!</h2><p id="matcha-unlock-copy">Matcha sells for <strong>$10</strong>, so you make more money than coffees.</p><p class="matcha-unlock-shop">Now available to buy in the shop.</p><button type="button" autofocus>Continue</button>`;
 document.body.append(dialog);
 dialog.querySelector('button').onclick=()=>dialog.close();
 return{show(round){if(!isMatchaUnlock(round)||dialog.open)return false;round.matchaUnlockShown=true;dialog.querySelector('img').src=portrait();dialog.showModal();onCelebrate();return true},get active(){return dialog.open}};
}
