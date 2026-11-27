import {createCloverStory,cloverDogArt,fridgeGiftArt} from './clover-story.js?v=barista-handoff1';
import {canCallClover} from './friend-gift.js?v=barista-handoff1';
export function createPhone({savedState,getState,onPause,onRing,onStopRing=()=>{},onGift=()=>({ok:true}),onPlaceFridge=()=>{},onSpeak=()=>{},onStopSpeaking=()=>{},onCelebrate=()=>{}}){
 const button=document.getElementById('openPhone'),dialog=document.createElement('dialog');dialog.className='cafe-phone-dialog';dialog.setAttribute('aria-label','Pocket phone');
 dialog.innerHTML=`<div class="cafe-phone"><div class="phone-status"><span>9:41 ✦</span><span class="phone-island"></span><span>▰ ▰</span></div><button class="phone-close" aria-label="Close phone">×</button><section class="phone-call"><div class="friend-avatar call-avatar">${cloverDogArt}</div><p>Incoming call…</p><h2>Clover</h2><button class="phone-answer">Pick up</button></section><section class="phone-intro" hidden aria-label="A call from Clover"><div class="friend-avatar">${cloverDogArt}</div><h2 class="friend-label">Clover</h2><div class="friend-message" aria-hidden="true"></div><p class="friend-announcement sr-only" role="status"></p><button class="phone-next">Continue</button><p class="gift-notice" role="status"></p></section><div class="phone-home"></div></div>`;
 document.body.append(dialog);const story=createCloverStory(savedState?.stage);let introPrompted=!!savedState?.introPrompted,answered=!!savedState?.answered,ringing=false,ringTimer=null,lastFocus=null;
 const find=s=>dialog.querySelector(s);
 const available=state=>canCallClover({number:state.round,phase:state.phase,earned:state.earned,bestProfit:state.bestProfit},state.fridgeUnlocked||state.fridgePlaced||story.complete);
 function stopRing(){onStopRing();ringing=false;clearInterval(ringTimer);button.classList.remove('ringing')}
 const reduced=()=>globalThis.matchMedia?.('(prefers-reduced-motion:reduce)').matches??false;
 const celebration=document.createElement('div');celebration.className='clover-celebration';celebration.hidden=true;
 celebration.innerHTML=`<div class="clover-confetti" aria-hidden="true">${Array.from({length:40},(_,i)=>`<i style="--x:${(i*37)%100}%;--turn:${i*71}deg;--delay:${(i%7)*.055}s;--color:${['#e6b557','#d7806d','#85a76f','#89b8c0','#be94bd'][i%5]}"></i>`).join('')}</div><div class="clover-gift-hero">${fridgeGiftArt}</div><h2 role="status">You got a <strong>Fridge</strong>!</h2>`;
 document.body.append(celebration);
 let typing=false,typeTimer=null,transitionTimer=null,giftTimer=null,charIndex=0,giftBusy=false,giftFlying=false,resumePending=false,disposed=false;
 const hero=()=>celebration.querySelector('.clover-gift-hero');
 function stopSpeech(){clearTimeout(typeTimer);typing=false;find('.phone-intro').classList.remove('speaking');onStopSpeaking()}
 function dismiss(){if(story.complete)close()}
 function close(){stopRing();stopSpeech();clearTimeout(transitionTimer);dialog.close();onPause(false);lastFocus?.focus()}
 function finishLine(){stopSpeech();find('.friend-message').textContent=story.text;find('.friend-announcement').textContent=story.text;find('.phone-next').textContent=story.stage==='friendship'?'Thanks, Clover!':'Continue'}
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
  const state=getState();if(dialog.open||story.stage==='placement'||giftBusy||giftFlying||!available(state)||state.busy)return;
  introPrompted=true;lastFocus=document.activeElement;onPause(true);const call=!story.complete&&!answered;
  find('.phone-call').hidden=!call;find('.phone-intro').hidden=call;dialog.showModal();
  if(call){ringing=true;button.classList.add('ringing');onRing();ringTimer=setInterval(()=>{if(ringing&&!document.hidden)onRing()},2400)}else if(!story.complete)showLine();else{find('.friend-message').textContent='Enjoy your fridge! There’s always milk and ice for your next drink.';find('.friend-announcement').textContent=find('.friend-message').textContent;find('.phone-next').hidden=true}
  update();find(call?'.phone-answer':story.complete?'.phone-close':'.phone-next').focus();
 }
 function finishGiftFlight(){giftFlying=false;celebration.hidden=true;celebration.classList.remove('flying');hero().style.transform='';story.finishCelebration();resumePending=true;update()}
 function flyGift(){
  giftBusy=false;giftFlying=true;story.finishCelebration();onPlaceFridge();celebration.classList.add('flying');
  const target=document.querySelector('#inventoryItems [data-item="fridge"]')??button;
  const from=hero().getBoundingClientRect(),to=target.getBoundingClientRect();
  const animation=hero().animate?.([{transform:'translate(0,0) scale(1)',opacity:1},{transform:`translate(${to.left+to.width/2-from.left-from.width/2}px,${to.top+to.height/2-from.top-from.height/2}px) scale(.12)`,opacity:0}],{duration:reduced()?1:800,easing:'cubic-bezier(.5,0,.2,1)',fill:'forwards'});
  if(animation)animation.finished.then(()=>{if(!disposed)finishGiftFlight()}).catch(()=>{});else giftTimer=setTimeout(finishGiftFlight,0);
 }
 function giveGift(){
  if(story.stage!=='gift')return;
  const state=getState();if(state.busy||!available(state))return;
  const result=onGift();if(!story.acceptGift(result)){find('.gift-notice').textContent=result?.message??'Your delivery could not be arranged. Please try again.';return}
  close();giftBusy=true;celebration.hidden=false;onCelebrate();giftTimer=setTimeout(flyGift,reduced()?700:2200);
 }
 function nextLine(){
  if(typing){finishLine();return}
  if(story.stage==='placement'){close();onPlaceFridge();return}
  if(story.stage==='gift'){giveGift();return}
  find('.phone-next').disabled=true;find('.friend-message').classList.add('leaving');
  transitionTimer=setTimeout(()=>{story.next();if(story.complete){close();update()}else showLine();},reduced()?0:200);
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stopSpeech();else if(dialog.open&&!story.complete&&answered)showLine()});
 window.addEventListener('pagehide',()=>{disposed=true;stopSpeech();stopRing();clearTimeout(transitionTimer);clearTimeout(giftTimer)});
 button.onclick=()=>open();find('.phone-close').onclick=dismiss;dialog.addEventListener('cancel',e=>{e.preventDefault();dismiss()});
 find('.phone-answer').onclick=()=>{stopRing();answered=true;find('.phone-call').hidden=true;find('.phone-intro').hidden=false;showLine();find('.phone-next').focus()};
 find('.phone-next').onclick=nextLine;
 function update(){
  const state=getState(),canCall=available(state);
  dialog.classList.add('phone-conversation');find('.phone-close').hidden=!story.complete;
  if(story.stage==='placement'&&state.fridgePlaced&&!state.dragging){story.placed(true);resumePending=true;if(dialog.open)showLine()}
  if(resumePending&&story.stage==='welcome'&&!state.busy&&!state.dragging&&!giftBusy&&!giftFlying&&canCall){resumePending=false;open()}
  if(!canCall&&dialog.open)close();
  button.disabled=!canCall||state.busy||giftBusy||giftFlying||story.stage==='placement';
  button.title=story.stage==='placement'?'Place your fridge to continue Clover’s call':!canCall?'Clover · make $25 profit in one shift':'Call Clover';
  button.setAttribute('aria-label',button.title);button.classList.toggle('phone-locked',!canCall||story.stage==='placement');
  if(canCall&&!introPrompted&&!state.busy)open();
 }
 return{get snapshot(){return{stage:story.stage,introPrompted,answered}},update,close,get awaitingPlacement(){return story.stage==='placement'},get active(){return dialog.open||giftBusy}};
}
