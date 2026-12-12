import {machineCatalogue,affordableUpgrades} from './machine-shop.js?v=reno-rb';
import {cash} from './money-format.js?v=ext1';
import {upgradeVoters} from './cooperation.js?v=counter-front1';
import {catPortrait} from './cat-portrait.js?v=cat-customiser4';
import {UPGRADES,upgradeStatus,catalogueItems,SHOP_SECTIONS,LOCKED_SHOP_SECTIONS,kitchenUnlocked,KITCHEN_LOCK_MESSAGE,upgradeLockReason} from './upgrades.js?v=tray2';
import {upgradePortrait} from './shop-art.js?v=soft1';
export {catalogueItems} from './upgrades.js?v=tray2';
export const CART_MINUS_SVG='<svg class="shop-cart-minus" viewBox="0 0 24 24" aria-hidden="true"><path d="M1.5 6.5h1.8c.4 0 .8.3.9.7l1.5 7.3c.1.5.5.8 1 .8h7.1c.5 0 .9-.3 1-.8l1.1-4.3"/><path d="M4.6 9.4h7.4"/><circle cx="7.4" cy="19.3" r="1.5"/><circle cx="13.3" cy="19.3" r="1.5"/><circle class="badge" cx="18" cy="6" r="5"/><path class="minus" d="M15.6 6h4.8"/></svg>';
const STAR_SVG='<svg viewBox="0 0 24 24" aria-hidden="true"><polygon points="12.00,4.00 14.88,8.64 20.18,9.94 16.66,14.11 17.05,19.56 12.00,17.50 6.95,19.56 7.34,14.11 3.82,9.94 9.12,8.64"/></svg>';
export function createShop({tray=null,kitchen=null,upgrades,wallet,onBuy,onClose,onTab=()=>{},canBuy=()=>true,getRound=()=>0,getProfit=()=>0,getLayout=()=>[]}){
 const root=document.createElement('dialog');root.className='upgrade-shop simple-catalogue';root.setAttribute('aria-labelledby','shop-title');
 root.innerHTML='<header><div class="shop-heading"><h2 id="shop-title">Upgrades</h2></div><div class="shop-header-actions"><button class="btn btn-primary shop-buy" aria-haspopup="dialog"><svg class="shop-cart" viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 4h2.2c.5 0 .9.3 1 .8L7.6 14c.1.6.6 1 1.2 1h8.6c.6 0 1-.4 1.2-.9l1.9-6.3c.2-.6-.3-1.3-1-1.3H6.3"/><circle cx="9.3" cy="19" r="1.6"/><circle cx="16.6" cy="19" r="1.6"/></svg>Buy</button><div class="money-badge" aria-label="Available money"><span class="coin-icon" aria-hidden="true">$</span><span class="shop-wallet-amount" role="status" aria-live="polite"></span></div></div></header><div class="shop-picker-shade" hidden></div><div class="shop-picker" role="dialog" aria-label="Buy" hidden><div class="shop-picker-items"></div></div><div class="shop-body"><nav aria-label="Upgrade sections"></nav><div class="shop-scroll" tabindex="0" aria-label="All upgrades"></div></div><footer><p class="shop-message" role="status"></p><button class="shop-continue">Done</button></footer>';
 document.body.append(root);let tab='Stations',vote=null,looks={},role='host';let trayListOpen=false,trayPick=null;
 const nav=root.querySelector('nav'),scroller=root.querySelector('.shop-scroll'),message=root.querySelector('.shop-message');
 // One Buy button for new things; the list below only shows what you own (one card per machine).
 const buyButton=root.querySelector('.shop-buy'),picker=root.querySelector('.shop-picker'),pickerShade=root.querySelector('.shop-picker-shade'),pickerItems=root.querySelector('.shop-picker-items');let buyable=[];
 const showPicker=on=>{picker.hidden=pickerShade.hidden=!on;buyButton.setAttribute('aria-expanded',String(on));if(on)(pickerItems.querySelector('button:not(:disabled)')??picker).focus()};
 buyButton.onclick=()=>showPicker(picker.hidden);pickerShade.onclick=()=>showPicker(false);
 picker.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();showPicker(false);buyButton.focus()}});
 function renderPicker(){
  pickerItems.replaceChildren();buyButton.hidden=!buyable.length;if(!buyable.length)showPicker(false);
  for(const item of buyable){
   const option=document.createElement('button');option.className='shop-pick';option.dataset.item=item.id;
   option.innerHTML='<img alt=""><span><strong></strong><small></small></span>';option.querySelector('strong').textContent=item.title;
   const ok=canBuy(item.id)&&!item.locked;option.querySelector('small').textContent=ok?'$'+item.price:item.locked??'Needs an empty counter';
   option.disabled=!ok||wallet.money<item.price;option.setAttribute('aria-label','Buy '+item.title+' for $'+item.price);
   try{option.querySelector('img').src=upgradePortrait({id:item.art})}catch{option.querySelector('img').hidden=true}
   option.onclick=event=>{showPicker(false);const result=onBuy(item.id,event);render();message.textContent=result.ok?'':result.message};
   pickerItems.append(option);
  }
 }
 const sectionLockReason=name=>LOCKED_SHOP_SECTIONS.includes(name)?'Not available yet':name==='Kitchen'&&!kitchenUnlocked(upgrades)?KITCHEN_LOCK_MESSAGE:name==='Garden'&&!upgrades.kitchenExpansion?'Requires kitchen renovation':null;
 const sectionId=name=>'shop-section-'+name.toLowerCase();
 function updateNav(){
  for(const button of nav.children){const name=button.dataset.section,selected=name===tab,reason=sectionLockReason(name),locked=!!reason;
   button.setAttribute('aria-current',selected?'location':'false');button.classList.toggle('is-locked',locked);
   button.title=reason??'';button.setAttribute('aria-label',name+(locked?' — '+reason:''));
   button.querySelector('.section-lock').hidden=!locked;
   // auds: a bouncing yellow arrow on the tab that has an upgrade you can afford.
   const ready=!locked&&!!kitchen&&affordableUpgrades(kitchen,wallet.money,getRound(),getProfit(),getLayout()).some(item=>item.tab===name);button.querySelector('.upgrade-arrow').hidden=!ready;
  }
 }
 function showTab(){for(const section of scroller.children)section.hidden=section.dataset.section!==tab}
 function jump(name,notify=false){
  if(!SHOP_SECTIONS.includes(name))return;
  const changed=tab!==name;tab=name;updateNav();showTab();if(changed)scroller.scrollTop=0;
  if(notify)onTab(name);
 }
 for(const name of SHOP_SECTIONS){
  const button=document.createElement('button');button.dataset.section=name;button.id='shop-tab-'+name.toLowerCase();
  button.innerHTML='<span></span><span class="section-lock" aria-hidden="true"><svg class="cute-lock" viewBox="0 0 24 24" aria-hidden="true"><path class="shackle" d="M8 11V8.5a4 4 0 0 1 8 0V11"/><rect class="body" x="4.5" y="10" width="15" height="11.5" rx="4.5"/><circle class="hole" cx="12" cy="15.6" r="2"/></svg></span><span class="upgrade-arrow" aria-hidden="true" hidden><svg viewBox="0 0 24 24"><path d="M12 3.5 20 12.5h-4.6V20a1 1 0 0 1-1 1H9.6a1 1 0 0 1-1-1v-7.5H4L12 3.5Z"/></svg></span>';
  button.querySelector('span').textContent=name;button.setAttribute('aria-controls',sectionId(name));
  button.onclick=()=>{message.textContent='';jump(name,true)};nav.append(button);
 }
 nav.addEventListener('keydown',e=>{
  const buttons=[...nav.children],index=buttons.indexOf(document.activeElement);if(index<0)return;let next=index;
  if(['ArrowDown','ArrowRight'].includes(e.key))next=(index+1)%buttons.length;
  else if(['ArrowUp','ArrowLeft'].includes(e.key))next=(index+buttons.length-1)%buttons.length;
  else if(e.key==='Home')next=0;else if(e.key==='End')next=buttons.length-1;else return;
  e.preventDefault();buttons[next].click();buttons[next].focus();
 });
 function render(){const scrollTop=scroller.scrollTop,focusedSlot=document.activeElement?.closest('.shop-card')?.dataset.slot;
  root.querySelector('.shop-wallet-amount').textContent=cash(wallet.money);updateNav();scroller.replaceChildren();
  for(const name of SHOP_SECTIONS){
   const section=document.createElement('section');section.className='shop-section';section.id=sectionId(name);section.dataset.section=name;section.setAttribute('aria-labelledby',section.id+'-title');
   const heading=document.createElement('h2');heading.id=section.id+'-title';heading.textContent=name;section.append(heading);
   const reason=sectionLockReason(name),locked=!!reason;
   if(LOCKED_SHOP_SECTIONS.includes(name)){
    section.classList.add('fully-locked');
    const placeholder=document.createElement('div');placeholder.className='shop-locked-section';
    placeholder.innerHTML='<svg class="cute-lock" viewBox="0 0 24 24" aria-hidden="true"><path class="shackle" d="M8 11V8.5a4 4 0 0 1 8 0V11"/><rect class="body" x="4.5" y="10" width="15" height="11.5" rx="4.5"/><circle class="hole" cx="12" cy="15.6" r="2"/></svg><strong>Locked</strong><p>Not available yet</p>';
    section.append(placeholder);scroller.append(section);continue;
   }
   if(locked){const notice=document.createElement('p');notice.className='shop-section-notice';notice.textContent=reason;section.append(notice)}
   const items=document.createElement('div');items.className='shop-items';section.append(items);scroller.append(section);
  const machines=kitchen?machineCatalogue(kitchen,getRound(),getProfit(),getLayout()).filter(item=>item.tab===name):[];
  // auds: the Buy list offers another of anything, fixtures you already own included.
  if(name==='Stations')buyable=machines.filter(item=>item.id.startsWith('machine:new:'));
  const sectionItems=[...catalogueItems(upgrades,name).filter(item=>!kitchen||(!item.key&&!item.tree&&item.id!=='counter'&&item.id!=='cups')),...machines.filter(item=>!(item.id.startsWith('machine:new:')&&!item.stack))];
  const sameKind=item=>sectionItems.filter(other=>other.ownedMachine&&!other.stack&&other.title===item.title);
  const isOwned=item=>item.ownedMachine||['owned','equipped','equip'].includes(item.machine?'buy':upgradeStatus(upgrades,item,getProfit()));
  sectionItems.sort((a,b)=>Number(!!isOwned(b))-Number(!!isOwned(a)));
  // Keep machines of the same kind side by side (Coffee machine 1, 2, then Sink...).
  const firstOf=new Map();sectionItems.forEach((item,i)=>{if(!firstOf.has(item.title))firstOf.set(item.title,i)});sectionItems.sort((a,b)=>Number(!!isOwned(b))-Number(!!isOwned(a))||firstOf.get(a.title)-firstOf.get(b.title));
  for(const item of sectionItems){
   const status=item.machine?(item.maxed?'owned':item.locked?'locked':'buy'):upgradeStatus(upgrades,item,getProfit()),card=document.createElement('article');card.className='shop-card';card.classList.toggle('is-owned',!!isOwned(item));card.dataset.status=status;card.dataset.item=item.id;card.dataset.slot=item.tree??item.key??(['paint','sage'].includes(item.id)?'paint':item.id);card.tabIndex=-1;
   card.innerHTML='<div class="shop-portrait"><img></div><div class="shop-card-content"><div class="shop-card-heading"><h3></h3><p class="shop-stars"></p></div><p class="shop-description"></p><button></button></div>';
   card.querySelector('h3').textContent=item.id==='matcha-auto'?'Matcha station':item.title;
   // An owned machine that can't be upgraded yet keeps its picture; the button says what unlocks it.
   if(status==='locked'&&!item.ownedMachine){
    const lock=document.createElement('div');lock.className='shop-lock';
    lock.innerHTML='<svg class="cute-lock" viewBox="0 0 24 24" aria-hidden="true"><path class="shackle" d="M8 11V8.5a4 4 0 0 1 8 0V11"/><rect class="body" x="4.5" y="10" width="15" height="11.5" rx="4.5"/><circle class="hole" cx="12" cy="15.6" r="2"/></svg><span></span>';
    lock.querySelector('span').textContent=(item.locked??upgradeLockReason(upgrades,item,getProfit()));card.querySelector('.shop-portrait').append(lock);
   }
   const img=card.querySelector('img');img.alt=item.title;img.width=720;img.height=420;
   // A failed preview must never prevent purchases or the next round.
   try{img.src=upgradePortrait(item.machine?{id:item.art,...(item.art.startsWith('sink')?{level:(item.currentLevel??1)-1}:item.art==='cups'&&item.currentLevel?{level:item.currentLevel}:{})}:item)}catch(error){img.hidden=true;console.error('Could not render upgrade preview:',item.id,error)}
   if(item.ownedMachine&&!item.stack&&sameKind(item).length>1){const number=document.createElement('span');number.className='shop-num';number.textContent=sameKind(item).indexOf(item)+1;number.setAttribute('aria-label','Number '+number.textContent);card.querySelector('.shop-portrait').append(number)}
   if(item.count>1){const qty=document.createElement('span');qty.className='shop-qty';qty.textContent='×'+item.count;qty.setAttribute('aria-label',item.count+' owned');card.querySelector('.shop-portrait').append(qty)}
   const stars=card.querySelector('.shop-stars');stars.hidden=!item.currentLevel&&!item.key&&!item.tree;
   if(item.currentLevel){stars.classList.add('shop-level');stars.setAttribute('aria-label','Level '+item.currentLevel+' of '+(item.maxLevel??5));stars.title='Level '+item.currentLevel+' of '+(item.maxLevel??5);for(let i=1;i<=(item.maxLevel??5);i++){const star=document.createElement('span');star.innerHTML=STAR_SVG;star.className=i<=item.currentLevel?'earned':i===item.currentLevel+1?'next':'';star.setAttribute('aria-hidden','true');stars.append(star)}}
      if(item.key||item.tree){const total=item.tree==='matcha'?3:Math.max(...UPGRADES.filter(x=>x.key===item.key).map(x=>x.level)),level=item.tree==='matcha'?(upgrades.matchaSpeed?3:upgrades.matchaAuto?2:upgrades.matcha?1:0):Math.min(total,upgrades[item.key]);stars.setAttribute('aria-label',level+' of '+total+' upgrades purchased');for(let i=0;i<total;i++){const star=document.createElement('span');star.textContent='★';star.className=i<level?'earned':'';star.setAttribute('aria-hidden','true');stars.append(star)}}
   card.querySelector('.shop-description').textContent=item.description;
   const button=card.querySelector('button');button.textContent=item.maxed?(!item.currentLevel?'Owned':'Fully upgraded'):item.stack||item.another?'Buy another $'+item.price:item.ownedMachine?item.locked??'Upgrade $'+item.price:status==='owned'||status==='equipped'?'✓':status==='equip'?'Equip':'$'+item.price;
   button.setAttribute('aria-label',(status==='locked'?(item.locked??upgradeLockReason(upgrades,item,getProfit())):status==='owned'||status==='equipped'?'Owned':status==='equip'?'Equip':'Buy for $'+item.price)+' — '+item.title);
   if(status==='locked'&&item.ownedMachine){card.classList.add('is-upgrade-locked');button.innerHTML='<svg class="cute-lock" viewBox="0 0 24 24" aria-hidden="true"><path class="shackle" d="M8 11V8.5a4 4 0 0 1 8 0V11"/><rect class="body" x="4.5" y="10" width="15" height="11.5" rx="4.5"/><circle class="hole" cx="12" cy="15.6" r="2"/></svg><span></span>';button.querySelector('span').textContent=item.locked}
   if(!canBuy(item.id)&&status==='buy')button.textContent='Needs an empty counter';button.classList.toggle('shop-owned-label',['Owned','Fully upgraded','✓'].includes(button.textContent));
   button.disabled=!canBuy(item.id)||['locked','owned','equipped'].includes(status)||(status==='buy'&&wallet.money<item.price);
   button.classList.toggle('shop-upgrade',!!item.ownedMachine&&!item.stack&&!item.maxed&&!item.locked);
   const votersForItem=upgradeVoters(vote,item.id);
   if(votersForItem.length){const voters=document.createElement('div');voters.className='shop-voters';for(const voter of votersForItem){const badge=document.createElement('span');badge.className='shop-voter';badge.title=(voter===role?'You':'Friend')+' voted for this upgrade';const avatar=document.createElement('img');avatar.alt=badge.title;try{avatar.src=catPortrait(looks[voter])}catch{avatar.alt=(voter===role?'Your':'Friend’s')+' cat vote';badge.textContent='🐱'}badge.append(avatar);voters.append(badge)}card.querySelector('.shop-portrait').append(voters);}
   if(!item.stack&&item.sellId&&item.sellPrice>0){const sell=document.createElement('button');sell.className='shop-sell-icon';sell.innerHTML=CART_MINUS_SVG;sell.title='Sell $'+item.sellPrice;sell.setAttribute('aria-label','Sell '+item.title.toLowerCase()+' for $'+item.sellPrice);sell.onclick=event=>confirmSell(card,item.title,item.sellPrice,()=>{const result=onBuy('machine:sell:'+item.sellId,event);render();message.textContent=result.ok?'':result.message});const actions=document.createElement('div');actions.className='shop-actions';button.replaceWith(actions);actions.append(sell,button)}
   button.onclick=event=>{if(votersForItem.includes(role))return;const result=onBuy(item.id,event);
    // auds (Dec 12): buying the tray opens "who it's for" straight away, so you see a dog can have it.
    if(item.id==='tray'&&result.ok&&tray){if(trayPick&&trayPick!=='player')tray.assign(trayPick);else trayListOpen=tray.owners().length>1;trayPick=null}
    render();message.textContent=result.ok?'':result.message};
   if(item.nextDescription&&!item.maxed&&status!=='locked')previewOnHover(card,item,button,img);
   // After the buy button is wired: the chip is a button too, so it must not be picked up as the card's button.
   if(item.id==='tray'&&tray)trayOwnerPicker(card,status==='owned');
   if(item.stack)stackStepper(card,item,button);items.append(card);
  }
  }
  if(focusedSlot){const card=[...scroller.querySelectorAll('.shop-card')].find(card=>card.dataset.slot===focusedSlot);if(card){const button=card.querySelector('button');(button.disabled?card:button).focus({preventScroll:true})}}
  showTab();scroller.scrollTop=scrollTop;renderPicker();
 }
 // Serving tray: a chip top right of the picture says who carries it (you by default); its list lets
 // you hand it to a server dog. Before buying, picking someone just remembers the choice.
 function trayOwnerPicker(card,owned){
  const owners=tray.owners(),current=owned?tray.owner():trayPick??'player',me=owners.find(o=>o.id===current)??owners[0];
  const face=(el,o)=>{el.style.backgroundImage='url("'+o.portrait+'")';el.classList.toggle('is-dog',o.id!=='player')};
  const box=document.createElement('div');box.className='tray-owner';
  // Not <button>s: every .shop-card button gets the hand-cut button shape.
  const chip=document.createElement('div');chip.tabIndex=0;chip.setAttribute('role','button');chip.className='tray-owner-chip';chip.setAttribute('aria-haspopup','listbox');chip.setAttribute('aria-expanded',String(trayListOpen));chip.setAttribute('aria-label','Serving tray is for '+me.name+'. Choose who carries it');
  chip.innerHTML='<i aria-hidden="true"></i><span></span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9.5l6 6 6-6"/></svg>';face(chip.querySelector('i'),me);chip.querySelector('span').textContent=me.name;
  const list=document.createElement('div');list.className='tray-owner-list';list.setAttribute('role','listbox');list.setAttribute('aria-label','Who carries the serving tray');list.hidden=!trayListOpen;
  for(const o of owners){
   const option=document.createElement('div');option.tabIndex=-1;option.setAttribute('role','option');option.setAttribute('aria-selected',String(o.id===me.id));
   option.innerHTML='<i aria-hidden="true"></i><span></span>'+(o.role?'<small></small>':'');face(option.querySelector('i'),o);option.querySelector('span').textContent=o.name;if(o.role)option.querySelector('small').textContent=o.role;
   option.onclick=()=>{trayListOpen=false;if(owned)tray.assign(o.id);else trayPick=o.id;render();root.querySelector('.tray-owner-chip')?.focus()};
   list.append(option);
  }
  chip.onclick=()=>{trayListOpen=list.hidden;list.hidden=!trayListOpen;chip.setAttribute('aria-expanded',String(trayListOpen));if(trayListOpen)list.querySelector('[aria-selected="true"]')?.focus()};
  list.addEventListener('keydown',e=>{
   const options=[...list.children],at=options.indexOf(document.activeElement);
   if(e.key==='Escape'){e.preventDefault();e.stopPropagation();trayListOpen=false;list.hidden=true;chip.setAttribute('aria-expanded','false');chip.focus()}
   else if(['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();options[(at+(e.key==='ArrowDown'?1:options.length-1))%options.length]?.focus()}
  });
  box.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('[role=button],[role=option]')){e.preventDefault();e.target.click()}});
  box.append(chip,list);card.classList.add('has-tray-owner');card.querySelector('.shop-portrait').append(box);
 }
 // Clicking anywhere else closes the tray list.
 root.addEventListener('pointerdown',e=>{if(!trayListOpen||e.target.closest('.tray-owner'))return;trayListOpen=false;const list=root.querySelector('.tray-owner-list');if(list){list.hidden=true;root.querySelector('.tray-owner-chip')?.setAttribute('aria-expanded','false')}});
 // Hovering Upgrade shows the next level: its machine in the picture and what it adds.
 function previewOnHover(card,item,button,img){
  const description=card.querySelector('.shop-description'),now={src:img.src};let next=null;
  // Current and next text share one spot; hovering slides one out and the other in.
  const current=document.createElement('span'),then=document.createElement('span');current.className='shop-now';current.textContent=description.textContent;then.className='shop-then';then.innerHTML='<b class="shop-next">Next</b> ';then.append(item.nextDescription);description.replaceChildren(current,then);description.classList.add('shop-sliding');
  const show=()=>{try{next??=upgradePortrait(item.art==='cups'?{id:'cups',level:2}:item.art.startsWith('sink')?{id:item.art,level:item.currentLevel}:{id:item.nextArt})}catch{next=now.src}img.src=next;card.classList.add('is-previewing')};
  const hide=()=>{img.src=now.src;card.classList.remove('is-previewing')};
  button.addEventListener('pointerenter',show);button.addEventListener('pointerleave',hide);button.addEventListener('focus',show);button.addEventListener('blur',hide);
 }
 // Selling can't be undone, so ask first, inside the card itself.
 function confirmSell(card,title,price,sell){
  card.querySelector('.shop-confirm')?.remove();
  const box=document.createElement('div');box.className='shop-confirm';box.setAttribute('role','alertdialog');
  box.innerHTML='<p></p><div><button class="btn btn-primary shop-confirm-keep">Keep</button><button class="btn btn-secondary shop-confirm-sell"></button></div>';
  box.querySelector('p').textContent='Sell this '+title.toLowerCase()+'?';box.querySelector('.shop-confirm-sell').textContent='Sell $'+price;
  box.querySelector('.shop-confirm-keep').onclick=()=>box.remove();box.querySelector('.shop-confirm-sell').onclick=()=>{box.remove();sell()};
  box.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();box.remove()}});
  card.querySelector('.shop-card-content').append(box);box.querySelector('.shop-confirm-keep').focus();
 }
 // Things you can own several of: − sells one, the count, + buys one.
 // Things you can own several of (counter, bin...): "5x" on the picture, a Buy button,
 // and the same sell icon as machines when one can actually be sold.
 function stackStepper(card,item,buy){
  card.querySelector('.shop-qty')?.remove();
  const qty=document.createElement('span');qty.className='shop-num shop-count';qty.textContent=item.count+'x';qty.setAttribute('aria-label',item.count+' owned');card.querySelector('.shop-portrait').append(qty);
  buy.textContent=canBuy(item.id)?'Buy $'+item.price:'Needs an empty counter';buy.setAttribute('aria-label','Buy one more '+item.title.toLowerCase()+' for $'+item.price);
  const actions=document.createElement('div');actions.className='shop-actions';buy.replaceWith(actions);
  if(item.sellId&&item.sellPrice>0){const sell=document.createElement('button');sell.className='shop-sell-icon';sell.innerHTML=CART_MINUS_SVG;sell.title='Sell one $'+item.sellPrice;sell.setAttribute('aria-label','Sell one '+item.title.toLowerCase()+' for $'+item.sellPrice);sell.onclick=event=>confirmSell(card,item.title,item.sellPrice,()=>{const result=onBuy('machine:sell:'+item.sellId,event);render();message.textContent=result.ok?'':result.message});actions.append(sell)}
  else actions.classList.add('cannot-sell');
  actions.append(buy);
 }
 function close(reason='programmatic'){root.close();onClose(reason)}
 root.querySelector('.shop-continue').onclick=()=>close('done');root.addEventListener('cancel',e=>{e.preventDefault();close()});root.addEventListener('keydown',e=>{if(e.key!=='Escape'||!root.open)return;e.preventDefault();e.stopPropagation();if(!picker.hidden){showPicker(false);buyButton.focus();return}close()});
 return{get active(){return root.open},setVote(next,nextLooks={},nextRole='host'){vote=next;looks=nextLooks;role=nextRole;if(root.open)render()},setTab(next){if(next!==tab)jump(next)},open(){trayListOpen=false;trayPick=null;message.textContent='';render();root.showModal();jump(tab);nav.querySelector('[aria-current="location"]').focus()},close};
}
