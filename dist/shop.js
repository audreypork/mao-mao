import {catPortrait} from './cat-portrait.js';
import {UPGRADES,upgradeStatus} from './upgrades.js?v=prices1';
import {upgradePortrait} from './shop-art.js?v=portrait-fix1';
export function catalogueItems(upgrades,tab){
 const all=UPGRADES.filter(x=>x.tab===tab&&!x.id.startsWith('apron-'));
 return all.filter(item=>{
  if(item.key){const chain=all.filter(x=>x.key===item.key);return item===(chain.find(x=>x.level>upgrades[item.key])??chain.at(-1))}
  if(item.id==='sage')return upgrades.paint==='terracotta';
  if(item.id==='paint')return upgrades.paint!=='terracotta';
  return true;
 });
}
export function createShop({upgrades,wallet,onBuy,onClose,onTab=()=>{},onApprove=()=>{},onCancelVote=()=>{},canBuy=()=>true,getRound=()=>0}){
 const root=document.createElement('dialog');root.className='upgrade-shop simple-catalogue';root.setAttribute('aria-labelledby','shop-title');
 root.innerHTML='<header><h2 id="shop-title">Upgrades</h2><div class="money-badge" aria-label="Available money"><span class="coin-icon" aria-hidden="true">$</span><span class="shop-wallet-amount" role="status" aria-live="polite"></span></div></header><nav role="tablist" aria-label="Upgrade categories"></nav><div class="shop-items" id="shop-panel" role="tabpanel"></div><footer><p class="shop-message" role="status"></p><button class="shop-continue">Done</button></footer>';
 document.body.append(root);let tab='Stations',vote=null,looks={},role='host';
 const nav=root.querySelector('nav'),items=root.querySelector('.shop-items'),message=root.querySelector('.shop-message');
 for(const name of ['Stations','Kitchen','Garden','Character']){const button=document.createElement('button');button.textContent=name;button.id='shop-tab-'+name.toLowerCase();button.setAttribute('role','tab');button.setAttribute('aria-controls','shop-panel');button.onclick=()=>{tab=name;message.textContent='';render();onTab(tab)};nav.append(button)}
 nav.addEventListener('keydown',e=>{const buttons=[...nav.children],index=buttons.indexOf(document.activeElement);if(index<0)return;let next=index;if(e.key==='ArrowRight')next=(index+1)%buttons.length;else if(e.key==='ArrowLeft')next=(index+buttons.length-1)%buttons.length;else if(e.key==='Home')next=0;else if(e.key==='End')next=buttons.length-1;else return;e.preventDefault();buttons[next].click();buttons[next].focus()});
 function render(){root.querySelector('.shop-wallet-amount').textContent='$'+wallet.money.toLocaleString('en-AU');[...nav.children].forEach(b=>{const selected=b.textContent===tab;b.setAttribute('aria-selected',String(selected));b.tabIndex=selected?0:-1;if(selected)items.setAttribute('aria-labelledby',b.id)});items.replaceChildren();
  for(const item of catalogueItems(upgrades,tab)){
   const status=upgradeStatus(upgrades,item,getRound()),card=document.createElement('article');card.className='shop-card';card.dataset.status=status;card.dataset.item=item.id;
   card.innerHTML='<div class="shop-portrait"><img></div><div class="shop-card-content"><h3></h3><p class="shop-stars"></p><p class="shop-description"></p><button></button></div>';
   card.querySelector('h3').textContent=item.title;
   if(status==='locked'&&item.unlockRound){
    const lock=document.createElement('div');lock.className='shop-lock';
    lock.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg><span></span>';
    lock.querySelector('span').textContent='Round '+item.unlockRound;card.querySelector('.shop-portrait').append(lock);
   }
   const img=card.querySelector('img');img.alt=item.title;img.width=720;img.height=420;
   // A failed preview must never prevent purchases or the next round.
   try{img.src=upgradePortrait(item)}catch(error){img.hidden=true;console.error('Could not render upgrade preview:',item.id,error)}
   const stars=card.querySelector('.shop-stars');stars.hidden=!item.key;
   if(item.key){const level=Math.min(5,upgrades[item.key]);stars.setAttribute('aria-label',level+' of 5 upgrades');for(let i=0;i<5;i++){const star=document.createElement('span');star.textContent='★';star.className=i<level?'earned':'';star.setAttribute('aria-hidden','true');stars.append(star)}}
   card.querySelector('.shop-description').textContent=item.description;
   const button=card.querySelector('button');button.textContent=status==='owned'||status==='equipped'?'✓':status==='equip'?'Equip':'$'+item.price;
   button.setAttribute('aria-label',(status==='locked'?'Unlocks at round '+item.unlockRound:status==='owned'||status==='equipped'?'Owned':status==='equip'?'Equip':'Buy for $'+item.price)+' — '+item.title);
   if(!canBuy(item.id)&&status==='buy')button.textContent='Needs an empty counter';
   button.disabled=!canBuy(item.id)||['locked','owned','equipped'].includes(status)||(status==='buy'&&wallet.money<item.price);
   const itemVote=vote?.item===item.id?vote:null;
   if(itemVote){const voters=document.createElement('div');voters.className='shop-voters';for(const voter of itemVote.votes){const badge=document.createElement('span');badge.className='shop-voter';badge.title=(voter===role?'You':'Friend')+' voted for this upgrade';const avatar=document.createElement('img');avatar.alt=badge.title;try{avatar.src=catPortrait(looks[voter])}catch{avatar.alt=(voter===role?'Your':'Friend’s')+' cat vote';badge.textContent='🐱'}badge.append(avatar);voters.append(badge)}card.querySelector('.shop-portrait').append(voters);button.textContent=itemVote.votes.includes(role)?'Voted · waiting for friend':'Vote to buy';button.disabled=itemVote.votes.includes(role);button.setAttribute('aria-label',button.textContent+' — '+item.title);const cancel=document.createElement('button');cancel.className='cancel-item-vote';cancel.textContent='Cancel vote';cancel.onclick=()=>onCancelVote(itemVote.id);card.querySelector('.shop-card-content').append(cancel)}else if(vote)button.disabled=true;
   button.onclick=event=>{const result=itemVote?(onApprove(itemVote.id)??{ok:true}):onBuy(item.id,event);render();message.textContent=result.ok?'':result.message;root.querySelector('nav button[aria-selected="true"]').focus()};items.append(card);
  }
 }
 function close(reason='programmatic'){root.close();onClose(reason)}
 root.querySelector('.shop-continue').onclick=()=>close('done');root.addEventListener('cancel',e=>{e.preventDefault();close()});
 return{get active(){return root.open},setVote(next,nextLooks={},nextRole='host'){vote=next;looks=nextLooks;role=nextRole;if(root.open)render()},setTab(next){if(['Stations','Kitchen','Garden','Character'].includes(next)){tab=next;render()}},open(){message.textContent='';render();root.showModal();nav.querySelector('[aria-selected="true"]').focus()},close};
}
