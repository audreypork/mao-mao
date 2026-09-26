import {UPGRADES,upgradeStatus} from './upgrades.js';
export function createShop({upgrades,wallet,onBuy,onClose}){
 const root=document.createElement('dialog');root.className='upgrade-shop';root.setAttribute('aria-labelledby','shop-title');
 root.innerHTML='<header><div><p class="shop-eyebrow">A LITTLE BETTER EVERY ROUND</p><h2 id="shop-title">Upgrade your café</h2><p id="shop-summary"></p></div><strong class="shop-wallet"></strong></header><nav aria-label="Upgrade categories"></nav><div class="shop-items"></div><footer><p class="shop-message" role="status"></p><button class="shop-continue">Arrange & continue</button></footer>';
 document.body.append(root);let tab='Stations';
 const nav=root.querySelector('nav'),items=root.querySelector('.shop-items'),message=root.querySelector('.shop-message');
 for(const name of ['Stations','Kitchen','Character']){const button=document.createElement('button');button.textContent=name;button.onclick=()=>{tab=name;message.textContent='';render()};nav.append(button)}
 function render(){root.querySelector('.shop-wallet').textContent='$'+wallet.money;[...nav.children].forEach(b=>b.setAttribute('aria-pressed',String(b.textContent===tab)));items.replaceChildren();
  if(tab==='Character'){const hint=document.createElement('p');hint.className='shop-description';hint.textContent='Choose your fur, clothes and accessories with Customise cat beside Arrange kitchen.';items.append(hint)}
  for(const item of UPGRADES.filter(x=>x.tab===tab&&!x.id.startsWith('apron-'))){const status=upgradeStatus(upgrades,item),card=document.createElement('article');card.className='shop-card';card.innerHTML='<p class="shop-group"></p><h3></h3><p class="shop-description"></p><button></button>';card.querySelector('.shop-group').textContent=item.group;card.querySelector('h3').textContent=item.title;card.querySelector('.shop-description').textContent=item.description;if(item.color){const swatch=document.createElement('i');swatch.className='shop-swatch';swatch.style.background=item.color;card.querySelector('h3').prepend(swatch)}
   const button=card.querySelector('button');button.textContent=status==='locked'?'Requires level 1':status==='owned'?'Purchased ✓':status==='equipped'?'Equipped ✓':status==='equip'?'Equip':wallet.money<item.price?'$'+item.price+' · Need $'+(item.price-wallet.money):'Buy · $'+item.price;
   button.disabled=['locked','owned','equipped'].includes(status)||(status==='buy'&&wallet.money<item.price);
   button.onclick=()=>{const result=onBuy(item.id);render();message.textContent=result.message;root.querySelector('nav button[aria-pressed="true"]').focus()};items.append(card)
  }
 }
 function close(){root.close();onClose()}
 root.querySelector('.shop-continue').onclick=close;root.addEventListener('cancel',e=>{e.preventDefault();close()});
 return{get active(){return root.open},open(round){root.querySelector('#shop-summary').textContent='Round '+round.number+' complete · $'+round.earned+' earned';message.textContent='';render();root.showModal();nav.querySelector('[aria-pressed="true"]').focus()},close};
}
