import {roundResultText} from './rounds.js?v=restart-round1';
import {upgradeVoters} from './cooperation.js?v=capacity2';
import {catPortrait} from './cat-portrait.js?v=capacity2';
import {UPGRADES,upgradeStatus,upgradeLockReason,catalogueItems} from './upgrades.js?v=garden-lock1';
import {upgradePortrait} from './shop-art.js?v=capacity2';
export {catalogueItems} from './upgrades.js?v=garden-lock1';
export function createShop({upgrades,wallet,onBuy,onClose,onTab=()=>{},canBuy=()=>true,getRound=()=>0}){
 const root=document.createElement('dialog');root.className='upgrade-shop simple-catalogue';root.setAttribute('aria-labelledby','shop-title');
 root.innerHTML='<header><h2 id="shop-title">Upgrades</h2><div class="money-badge" aria-label="Available money"><span class="coin-icon" aria-hidden="true">$</span><span class="shop-wallet-amount" role="status" aria-live="polite"></span></div></header><p class="shop-round-result" role="status" hidden></p><nav role="tablist" aria-label="Upgrade categories"></nav><div class="shop-items" id="shop-panel" role="tabpanel"></div><footer><p class="shop-message" role="status"></p><button class="shop-continue">Done</button></footer>';
 document.body.append(root);let tab='Stations',vote=null,looks={},role='host';
 const nav=root.querySelector('nav'),items=root.querySelector('.shop-items'),message=root.querySelector('.shop-message');
 for(const name of ['Stations','Kitchen','Garden','Character']){const button=document.createElement('button');button.textContent=name;button.id='shop-tab-'+name.toLowerCase();button.setAttribute('role','tab');button.setAttribute('aria-controls','shop-panel');button.onclick=()=>{tab=name;message.textContent='';render();onTab(tab)};nav.append(button)}
 nav.addEventListener('keydown',e=>{const buttons=[...nav.children],index=buttons.indexOf(document.activeElement);if(index<0)return;let next=index;if(e.key==='ArrowRight')next=(index+1)%buttons.length;else if(e.key==='ArrowLeft')next=(index+buttons.length-1)%buttons.length;else if(e.key==='Home')next=0;else if(e.key==='End')next=buttons.length-1;else return;e.preventDefault();buttons[next].click();buttons[next].focus()});
 function render(){const scrollTop=root.scrollTop,focusedSlot=document.activeElement?.closest('.shop-card')?.dataset.slot;root.querySelector('.shop-wallet-amount').textContent='$'+wallet.money.toLocaleString('en-AU');[...nav.children].forEach(b=>{const selected=b.textContent===tab;b.setAttribute('aria-selected',String(selected));b.tabIndex=selected?0:-1;if(selected)items.setAttribute('aria-labelledby',b.id)});items.replaceChildren();
  for(const item of catalogueItems(upgrades,tab)){
   const status=upgradeStatus(upgrades,item,getRound()),card=document.createElement('article');card.className='shop-card';card.dataset.status=status;card.dataset.item=item.id;card.dataset.slot=item.key??(['paint','sage'].includes(item.id)?'paint':item.id);card.tabIndex=-1;
   card.innerHTML='<div class="shop-portrait"><img></div><div class="shop-card-content"><div class="shop-card-heading"><h3></h3><p class="shop-stars"></p></div><p class="shop-description"></p><button></button></div>';
   card.querySelector('h3').textContent=item.title;
   const lockReason=upgradeLockReason(upgrades,item,getRound());
   if(status==='locked'&&lockReason){
    const lock=document.createElement('div');lock.className='shop-lock';
    lock.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg><span></span>';
    lock.querySelector('span').textContent=lockReason;card.querySelector('.shop-portrait').append(lock);
   }
   const img=card.querySelector('img');img.alt=item.title;img.width=720;img.height=420;
   // A failed preview must never prevent purchases or the next round.
   try{img.src=upgradePortrait(item)}catch(error){img.hidden=true;console.error('Could not render upgrade preview:',item.id,error)}
   const stars=card.querySelector('.shop-stars');stars.hidden=!item.key;
   if(item.key){const total=Math.max(...UPGRADES.filter(x=>x.key===item.key).map(x=>x.level)),level=Math.min(total,upgrades[item.key]);stars.setAttribute('aria-label',level+' of '+total+' upgrades purchased');for(let i=0;i<total;i++){const star=document.createElement('span');star.textContent='★';star.className=i<level?'earned':'';star.setAttribute('aria-hidden','true');stars.append(star)}}
   card.querySelector('.shop-description').textContent=item.description;
   const button=card.querySelector('button');button.textContent=status==='owned'||status==='equipped'?'✓':status==='equip'?'Equip':'$'+item.price;
   button.setAttribute('aria-label',(status==='locked'?(lockReason||'Buy the previous upgrade first'):status==='owned'||status==='equipped'?'Owned':status==='equip'?'Equip':'Buy for $'+item.price)+' — '+item.title);
   if(!canBuy(item.id)&&status==='buy')button.textContent='Needs an empty counter';
   button.disabled=!canBuy(item.id)||['locked','owned','equipped'].includes(status)||(status==='buy'&&wallet.money<item.price);
   const votersForItem=upgradeVoters(vote,item.id);
   if(votersForItem.length){const voters=document.createElement('div');voters.className='shop-voters';for(const voter of votersForItem){const badge=document.createElement('span');badge.className='shop-voter';badge.title=(voter===role?'You':'Friend')+' voted for this upgrade';const avatar=document.createElement('img');avatar.alt=badge.title;try{avatar.src=catPortrait(looks[voter])}catch{avatar.alt=(voter===role?'Your':'Friend’s')+' cat vote';badge.textContent='🐱'}badge.append(avatar);voters.append(badge)}card.querySelector('.shop-portrait').append(voters);}
   button.onclick=event=>{if(votersForItem.includes(role))return;const result=onBuy(item.id,event);render();message.textContent=result.ok?'':result.message};items.append(card);
  }
  if(focusedSlot){const card=[...items.children].find(card=>card.dataset.slot===focusedSlot);if(card){const button=card.querySelector('button');(button.disabled?card:button).focus({preventScroll:true})}}
  root.scrollTop=scrollTop;
 }
 function close(reason='programmatic'){root.close();onClose(reason)}
 root.querySelector('.shop-continue').onclick=()=>close('done');root.addEventListener('cancel',e=>{e.preventDefault();close()});
 return{get active(){return root.open},setVote(next,nextLooks={},nextRole='host'){vote=next;looks=nextLooks;role=nextRole;if(root.open)render()},setTab(next){if(['Stations','Kitchen','Garden','Character'].includes(next)){tab=next;render()}},open(round){const result=root.querySelector('.shop-round-result');result.hidden=!round?.result;result.textContent=roundResultText(round??{})+(round?.result==='failed'?' · Try this round again.':round?.result==='passed'?' · Next round unlocked.':'');result.dataset.result=round?.result??'';message.textContent='';render();root.showModal();nav.querySelector('[aria-selected="true"]').focus()},close};
}
