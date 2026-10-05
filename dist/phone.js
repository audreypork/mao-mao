import {createCloverStory,cloverDogArt,fridgeGiftArt} from './clover-story.js?v=merged-perf2';
import {canOrderGroceries} from './groceries.js?v=merged-perf2';
const milkArt=`<svg viewBox="0 0 160 180" aria-hidden="true"><ellipse cx="80" cy="162" rx="48" ry="9" fill="#658677" opacity=".12"/><path d="m48 42 17-23h42l14 23v108q-37 17-73 0z" fill="#fffdf3" stroke="#5e8274" stroke-width="3"/><path d="M48 42h73L107 19H65z" fill="#bbd6c1"/><path d="M48 67h73v55H48z" fill="#b6d2bb"/><path d="M65 19v23m42-23L91 42v115" fill="none" stroke="#5e8274" stroke-width="2"/><text x="70" y="87" text-anchor="middle" fill="#446756" font-size="15" font-family="Georgia">milk</text><path d="M69 96c-17 17-11 25 0 25s17-8 0-25" fill="#fffdf3"/><path d="m105 52 7 4" stroke="#91b39b" stroke-width="3"/></svg>`;
const products=[{id:'milk',name:'Fresh Milk',detail:'10 servings',price:5,art:milkArt},{id:'berries',name:'Berries',art:'<span class="grocery-fruit" aria-hidden="true">🍓</span>',locked:true},{id:'honey',name:'Honey',art:'<span class="grocery-fruit" aria-hidden="true">🍯</span>',locked:true}];
export function createPhone({savedState,getState,onBuy,onPause,onRing,onStopRing=()=>{},onGift=()=>({ok:true}),onPlaceFridge=()=>{},onSpeak=()=>{},onStopSpeaking=()=>{},onCelebrate=()=>{}}){
 const button=document.getElementById('openPhone'),dialog=document.createElement('dialog');dialog.className='cafe-phone-dialog';dialog.setAttribute('aria-label','Pocket phone');
 dialog.innerHTML=`<div class="cafe-phone"><div class="phone-status"><span>9:41 ✦</span><span class="phone-island"></span><span>▰ ▰</span></div><button class="phone-close" aria-label="Close phone">×</button><section class="phone-call"><div class="friend-avatar call-avatar">${cloverDogArt}</div><p>Incoming call…</p><h2>Clover</h2><button class="phone-answer">Pick up</button></section><section class="phone-intro" hidden aria-label="A call from Clover"><div class="friend-avatar">${cloverDogArt}</div><h2 class="friend-label">Clover</h2><div class="friend-message" aria-hidden="true"></div><p class="friend-announcement sr-only" role="status"></p><button class="phone-next">Continue</button><p class="gift-notice" role="status"></p></section><section class="phone-store" hidden><header class="grocery-heading"><h2>Clover’s Grocer</h2></header><div class="grocery-browse"><div class="grocery-carousel" aria-label="Grocery products" tabindex="0">${products.map(p=>`<article class="grocery-product" aria-label="${p.name}"><div class="grocery-product-art">${p.art}${p.id==='milk'?'<span class="milk-benefit">+$1 per coffee</span>':''}</div><h3>${p.name}</h3><p>${p.detail??'🔒 Locked'}</p>${p.locked?'':`<strong class="grocery-price">$${p.price}</strong><div class="grocery-quantity"><button class="quantity-minus" aria-label="Remove one milk">−</button><output class="milk-quantity" aria-live="polite">0</output><button class="quantity-plus" aria-label="Add one milk">+</button></div>`}</article>`).join('')}</div><nav class="grocery-nav" aria-label="Browse products"><button class="product-prev" aria-label="Previous product">‹</button><button class="product-next" aria-label="Next product">›</button></nav></div><section class="grocery-review" hidden aria-label="Checkout"><button class="back-to-products">‹ Continue shopping</button><h3>Your basket</h3><div class="basket-line"><span class="basket-item"></span><strong class="basket-price"></strong></div></section><footer class="grocery-checkout"><div class="grocery-total"><span>Total</span><strong>$0</strong></div><button class="checkout-button" disabled>Checkout</button><p class="phone-notice" role="status"></p></footer></section><div class="phone-home"></div></div><aside class="phone-wallet money-badge" aria-label="Cash balance" hidden><span class="coin-icon" aria-hidden="true">$</span><span class="phone-cash" role="status" aria-live="polite">$0</span></aside>`;
 document.body.append(dialog);const story=createCloverStory(savedState?.stage);let introPrompted=!!savedState?.introPrompted,answered=!!savedState?.answered,ringing=false,ringTimer=null,lastFocus=null,quantity=0,review=false,page=0;
 const find=s=>dialog.querySelector(s),carousel=find('.grocery-carousel');
 function stopRing(){onStopRing();ringing=false;clearInterval(ringTimer);button.classList.remove('ringing')}
 const reduced=()=>globalThis.matchMedia?.('(prefers-reduced-motion:reduce)').matches??false;
 const celebration=document.createElement('div');celebration.className='clover-celebration';celebration.hidden=true;
 celebration.innerHTML=`<div class="clover-confetti" aria-hidden="true">${Array.from({length:40},(_,i)=>`<i style="--x:${(i*37)%100}%;--turn:${i*71}deg;--delay:${(i%7)*.055}s;--color:${['#e6b557','#d7806d','#85a76f','#89b8c0','#be94bd'][i%5]}"></i>`).join('')}</div><div class="clover-gift-hero">${fridgeGiftArt}</div><h2>You got a <strong>fridge</strong>!</h2><div class="clover-milk-gift" role="status"><div class="clover-milk-art">${milkArt}</div><h2>Milk <strong>+3</strong></h2><p>On the house, from Clover</p></div>`;
 document.body.append(celebration);
 let typing=false,typeTimer=null,transitionTimer=null,giftTimer=null,charIndex=0,giftBusy=false,giftFlying=false,resumePending=false,disposed=false;
 const hero=()=>celebration.querySelector('.clover-gift-hero');
 function stopSpeech(){clearTimeout(typeTimer);typing=false;find('.phone-intro').classList.remove('speaking');onStopSpeaking()}
 function dismiss(){if(story.complete)close()}
 function close(){stopRing();stopSpeech();clearTimeout(transitionTimer);dialog.close();onPause(false);lastFocus?.focus()}
 function setReview(value){review=value;find('.grocery-browse').hidden=value;find('.grocery-review').hidden=!value;update();if(value)find('.back-to-products').focus()}
 function finishLine(){stopSpeech();find('.friend-message').textContent=story.text;find('.friend-announcement').textContent=story.text;find('.phone-next').textContent=story.stage==='friendship'?'Shop':'Continue'}
 function showLine(){
  stopSpeech();clearTimeout(transitionTimer);find('.gift-notice').textContent='';find('.friend-message').classList.remove('leaving');
  if(story.stage==='placement'){close();return}
  charIndex=0;find('.friend-message').textContent='';find('.friend-announcement').textContent='';find('.phone-next').disabled=false;find('.phone-next').textContent='Continue';
  if(reduced()){finishLine();return}
  typing=true;find('.phone-intro').classList.add('speaking');
  function type(){if(!dialog.open||document.hidden){stopSpeech();return}const letter=story.text[charIndex++];find('.friend-message').textContent=story.text.slice(0,charIndex);if(/[a-z]/i.test(letter)&&charIndex%2===0)onSpeak(charIndex);if(charIndex>=story.text.length){finishLine();return}typeTimer=setTimeout(type,/[.!?]/.test(letter)?160:26)}
  type();
 }
 function open(){
  const state=getState();if(dialog.open||story.stage==='placement'||giftBusy||giftFlying||!canOrderGroceries({number:state.round,phase:state.phase})||state.busy)return;
  introPrompted=true;lastFocus=document.activeElement;onPause(true);const call=!story.complete&&!answered;
  find('.phone-call').hidden=!call;find('.phone-intro').hidden=story.complete||!answered;find('.phone-store').hidden=!story.complete;dialog.showModal();
  if(call){ringing=true;button.classList.add('ringing');onRing();ringTimer=setInterval(()=>{if(ringing&&!document.hidden)onRing()},2400)}else if(!story.complete)showLine();
  update();find(call?'.phone-answer':story.complete?'.quantity-plus':'.phone-next').focus();
 }
 function finishGiftFlight(){giftFlying=false;celebration.hidden=true;celebration.classList.remove('flying','milk-gift');hero().style.transform='';story.finishCelebration();resumePending=true;update()}
 function showMilkGift(){
  giftFlying=false;giftBusy=true;celebration.classList.remove('flying');celebration.classList.add('milk-gift');
  giftTimer=setTimeout(()=>{giftBusy=false;finishGiftFlight()},2000);
 }
 function flyGift(){
  giftBusy=false;giftFlying=true;onPlaceFridge();celebration.classList.add('flying');
  const target=document.querySelector('#inventoryItems [data-item="fridge"]')??button;
  const from=hero().getBoundingClientRect(),to=target.getBoundingClientRect();
  const animation=hero().animate?.([{transform:'translate(0,0) scale(1)',opacity:1},{transform:`translate(${to.left+to.width/2-from.left-from.width/2}px,${to.top+to.height/2-from.top-from.height/2}px) scale(.12)`,opacity:0}],{duration:reduced()?1:800,easing:'cubic-bezier(.5,0,.2,1)',fill:'forwards'});
  if(animation)animation.finished.then(()=>{if(!disposed)showMilkGift()}).catch(()=>{});else giftTimer=setTimeout(showMilkGift,0);
 }
 function giveGift(){
  if(story.stage!=='gift')return;
  const state=getState();if(state.busy||!canOrderGroceries({number:state.round,phase:state.phase}))return;
  const result=onGift();if(!story.acceptGift(result)){find('.gift-notice').textContent=result?.message??'Your delivery could not be arranged. Please try again.';return}
  close();giftBusy=true;celebration.hidden=false;onCelebrate();giftTimer=setTimeout(flyGift,reduced()?700:2200);
 }
 function nextLine(){
  if(typing){finishLine();return}
  if(story.stage==='placement'){close();onPlaceFridge();return}
  if(story.stage==='gift'){giveGift();return}
  find('.phone-next').disabled=true;find('.friend-message').classList.add('leaving');
  transitionTimer=setTimeout(()=>{story.next();if(story.complete){find('.phone-intro').hidden=true;find('.phone-store').hidden=false;update();find('.quantity-plus').focus()}else showLine();},reduced()?0:200);
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stopSpeech();else if(dialog.open&&!story.complete&&answered)showLine()});
 window.addEventListener('pagehide',()=>{disposed=true;stopSpeech();stopRing();clearTimeout(transitionTimer);clearTimeout(giftTimer)});
 function goTo(index){page=Math.max(0,Math.min(products.length-1,index));carousel.scrollTo({left:page*carousel.clientWidth,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});updateNav()}
 function updateNav(){find('.product-prev').disabled=page===0;find('.product-next').disabled=page===products.length-1}
 carousel.addEventListener('scroll',()=>{page=Math.round(carousel.scrollLeft/Math.max(1,carousel.clientWidth));updateNav()},{passive:true});
 carousel.addEventListener('keydown',event=>{if(['ArrowRight','ArrowLeft'].includes(event.key)){event.preventDefault();goTo(page+(event.key==='ArrowRight'?1:-1))}});
 find('.product-prev').onclick=()=>goTo(page-1);find('.product-next').onclick=()=>goTo(page+1);
 button.onclick=()=>open();find('.phone-close').onclick=dismiss;dialog.addEventListener('cancel',e=>{e.preventDefault();dismiss()});
 find('.phone-answer').onclick=()=>{stopRing();answered=true;find('.phone-call').hidden=true;find('.phone-intro').hidden=false;showLine();find('.phone-next').focus()};
 find('.phone-next').onclick=nextLine;
 function insufficientCash(){
  const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const shake=find('.grocery-quantity'),cash=find('.phone-cash');
  for(const el of [shake,cash])el.getAnimations?.().forEach(animation=>animation.cancel());
  if(!reduced)shake.animate?.([{transform:'translateX(0)'},{transform:'translateX(-6px)'},{transform:'translateX(6px)'},{transform:'translateX(-4px)'},{transform:'translateX(0)'}],{duration:320});
  cash.animate?.([{color:'#b83e3e'},{color:'#b83e3e',offset:.65},{color:'#4b6045'}],{duration:700});
 }
 function changeQuantity(delta){
  const state=getState();if(!canOrderGroceries({number:state.round,phase:state.phase})||state.busy)return;
  if(delta>0&&(quantity+1)*5>state.money){insufficientCash();return}
  quantity=Math.max(0,Math.min(99,quantity+delta));find('.phone-notice').textContent='';update();
 }
 find('.quantity-minus').onclick=()=>changeQuantity(-1);find('.quantity-plus').onclick=()=>changeQuantity(1);find('.back-to-products').onclick=()=>setReview(false);
 find('.checkout-button').onclick=()=>{const state=getState();if(!story.complete||!canOrderGroceries({number:state.round,phase:state.phase})||state.busy)return;if(!review){setReview(true);return}const result=onBuy(quantity);if(result.ok){quantity=0;setReview(false);close()}else{find('.phone-notice').textContent=result.message;update()}};
 function update(){const state=getState();dialog.classList.toggle('phone-conversation',!story.complete);find('.phone-close').hidden=!story.complete;if(story.stage==='placement'&&state.fridgePlaced&& !state.dragging){story.placed(true);resumePending=true;if(dialog.open)showLine()}if(resumePending&&story.stage==='ingredients'&&!state.busy&&!state.dragging&&!giftBusy&&!giftFlying&&canOrderGroceries({number:state.round,phase:state.phase})){resumePending=false;open()}const total=quantity*5,available=canOrderGroceries({number:state.round,phase:state.phase});if(!available&&dialog.open)close();button.disabled=!available||state.busy||giftBusy||giftFlying||story.stage==='placement';button.title=story.stage==='placement'?'Place your fridge to continue Clover’s call':state.round<2?'Phone · unlocks after round 2':!available?'Phone · shop between rounds':'Open grocery phone';button.setAttribute('aria-label',button.title);button.classList.toggle('phone-locked',!available||story.stage==='placement');
 const text=(selector,value)=>{const el=find(selector);if(el.textContent!==value)el.textContent=value};find('.phone-wallet').hidden=!story.complete; text('.phone-cash','$'+state.money.toLocaleString('en-AU'));text('.milk-quantity',String(quantity));text('.grocery-total strong','$'+total);text('.basket-item',`Fresh Milk × ${quantity}`);text('.basket-price','$'+total);text('.checkout-button',review?'Place order · $'+total:'Checkout');find('.quantity-minus').disabled=!available||quantity===0;find('.quantity-plus').disabled=!available||quantity>=99;find('.quantity-plus').setAttribute('aria-disabled',String(!available||quantity>=99||(quantity+1)*5>state.money));find('.checkout-button').disabled=!available||quantity===0||total>state.money;
 if(total>state.money)text('.phone-notice','Not enough cash for this basket.');else if(find('.phone-notice').textContent==='Not enough cash for this basket.')text('.phone-notice','');
 updateNav();if(available&&state.upgradesDone&&!introPrompted&&!state.busy){open()}}
 return{get snapshot(){return{stage:story.stage,introPrompted,answered}},update,close,get awaitingPlacement(){return story.stage==='placement'},get active(){return dialog.open||giftBusy}};
}
