import {UPGRADES,upgradeStatus} from './upgrades.js';
import {upgradePortrait} from './shop-art.js';
const BENEFITS={
 coffee1:['Automatic grinding & tamping','You insert and lock the portafilter'],
 coffee2:['Fully automatic espresso','Ready in 2.5 seconds · walk away'],
 sink1:['Automatic rinsing','You scrub · the tap finishes'],
 sink2:['Fully automatic washing','Clean in 2 seconds · pick up when ready'],
 cups:['3 → 5 cups each round','Cup holder capacity increases to 5'],
 counter:['One more work surface','Place it anywhere on a free kitchen tile'],
 paint:['Warm terracotta counters','Switch between owned colours freely'],
 sage:['Classic sage counters','Switch between owned colours freely'],
 dash:['A short burst of speed','Space or mobile Dash · 3-second cooldown']
};
export function createShop({upgrades,wallet,onBuy,onClose}){
 const root=document.createElement('dialog');root.className='upgrade-shop';root.setAttribute('aria-labelledby','shop-title');
 root.innerHTML='<header><div><p class="shop-eyebrow">THE CAFÉ CATALOGUE</p><h2 id="shop-title">A little upgrade?</h2><p id="shop-summary"></p></div><div class="shop-budget"><span>Your savings</span><strong class="shop-wallet"></strong></div></header><nav aria-label="Upgrade categories"></nav><div class="shop-items"></div><footer><p class="shop-message" role="status">Choose something for your next round.</p><button class="shop-continue">Arrange & continue →</button></footer>';
 document.body.append(root);let tab='Stations';
 const nav=root.querySelector('nav'),items=root.querySelector('.shop-items'),message=root.querySelector('.shop-message');
 for(const name of ['Stations','Kitchen','Character']){const button=document.createElement('button');button.textContent=name;button.onclick=()=>{tab=name;message.textContent='';render()};nav.append(button)}
 function render(){root.querySelector('.shop-wallet').textContent='$'+wallet.money;[...nav.children].forEach(b=>b.setAttribute('aria-pressed',String(b.textContent===tab)));items.replaceChildren();
  if(tab==='Character'){const hint=document.createElement('p');hint.className='shop-description';hint.textContent='Choose your fur, clothes and accessories with Customise cat beside Arrange kitchen.';items.append(hint)}
  for(const item of UPGRADES.filter(x=>x.tab===tab&&!x.id.startsWith('apron-'))){const status=upgradeStatus(upgrades,item),card=document.createElement('article');card.className='shop-card';card.dataset.status=status;
   card.innerHTML='<div class="shop-portrait"><span class="shop-tier"></span><img><span class="shop-price"></span><span class="shop-preview-note">Upgrade preview</span></div><div class="shop-card-content"><p class="shop-group"></p><h3></h3><p class="shop-unlocks">UNLOCKS</p><ul class="shop-benefits"></ul><p class="shop-requirement"></p><button></button></div>';
   card.querySelector('.shop-group').textContent=item.key?item.key==='coffee'?'COFFEE MACHINE':'SINK':item.group.toUpperCase();
   card.querySelector('h3').textContent=item.title;
   card.querySelector('.shop-tier').textContent=item.level?'LEVEL '+item.level+' / 2':item.tab==='Character'&&item.id!=='dash'?'APRON COLOUR':item.id==='paint'||item.id==='sage'?'COUNTER COLOUR':'CAFÉ ESSENTIAL';
   const img=card.querySelector('img');img.alt=item.title+' — '+item.description;img.src=upgradePortrait(item);img.width=720;img.height=420;
   card.querySelector('.shop-price').textContent=['owned','equipped','equip'].includes(status)?'Owned':item.price?'$'+item.price:'Free';
   const benefits=BENEFITS[item.id]??['A new apron for your orange cat','Switch between owned colours freely'];
   for(const text of benefits){const li=document.createElement('li');li.textContent=text;card.querySelector('ul').append(li)}
   card.querySelector('.shop-requirement').textContent=status==='locked'?'First buy '+(item.key==='coffee'?'Auto prep':'Auto rinse'):status==='buy'&&wallet.money<item.price?'Save $'+(item.price-wallet.money)+' more':item.level===2?'Final station upgrade':'';
   const button=card.querySelector('button');button.textContent=status==='locked'?'Locked':status==='owned'?'Purchased ✓':status==='equipped'?'Equipped ✓':status==='equip'?'Equip':wallet.money<item.price?'Not enough savings':'Buy for $'+item.price;
   button.setAttribute('aria-label',button.textContent+' — '+item.title);

   button.disabled=['locked','owned','equipped'].includes(status)||(status==='buy'&&wallet.money<item.price);
   button.onclick=()=>{const result=onBuy(item.id);render();message.textContent=result.message;root.querySelector('nav button[aria-pressed="true"]').focus()};items.append(card)
  }
 }
 function close(){root.close();onClose()}
 root.querySelector('.shop-continue').onclick=close;root.addEventListener('cancel',e=>{e.preventDefault();close()});
 return{get active(){return root.open},open(round){root.querySelector('#shop-summary').textContent='Round '+round.number+' complete · $'+round.earned+' earned';message.textContent='';render();root.showModal();nav.querySelector('[aria-pressed="true"]').focus()},close};
}
