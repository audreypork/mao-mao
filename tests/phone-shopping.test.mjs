import test from 'node:test';
import assert from 'node:assert/strict';
import {phoneHarness,acceptGift,finishConversation} from './helpers/phone-dom.mjs';
import {CLOVER_LINES,createCloverStory} from '../dist/clover-story.js';
test('Clover dialogue cannot skip the gift or placement gate',()=>{
 const story=createCloverStory();assert.equal(story.text,CLOVER_LINES.greeting);story.next();assert.equal(story.stage,'gift');story.next();assert.equal(story.stage,'gift');
 assert.equal(story.acceptGift({ok:false}),false);assert.equal(story.stage,'gift');assert.equal(story.acceptGift({ok:true}),true);assert.equal(story.acceptGift({ok:true}),false);
 assert.equal(story.placed(true),false);story.finishCelebration();assert.equal(story.placed(false),false);assert.equal(story.stage,'placement');story.next();assert.equal(story.stage,'placement');assert.equal(story.placed(true),true);assert.equal(story.text,CLOVER_LINES.ingredients);story.next();assert.equal(story.text,CLOVER_LINES.friendship);story.next();assert.equal(story.complete,true);
});
test('friend call reveals one page, delivers once, waits for placement, then unlocks Shop',()=>{
 const h=phoneHarness();let rings=0,purchases=0,gifts=0,placementOpened=0,speaks=0,stops=0;
 const state={round:1,phase:'finished',money:100,busy:false,upgradesDone:false,fridgePlaced:false};
 try{
  const ui=h.make({getState:()=>state,onBuy:()=>{purchases++;return{ok:true}},onPause(){},onRing(){rings++},onGift(){gifts++;return{ok:true}},onPlaceFridge(){placementOpened++},onSpeak(){speaks++},onStopSpeaking(){stops++}}),{phone,button,nodes}=ui;
  phone.update();assert.equal(button.disabled,true);state.round=2;phone.update();assert.equal(phone.active,false);state.upgradesDone=true;phone.update();assert.equal(rings,1);assert.equal(nodes.get('.phone-close').hidden,true);ui.dialog.listeners.cancel({preventDefault(){}});assert.equal(phone.active,true);
  nodes.get('.phone-answer').onclick();assert.notEqual(nodes.get('.friend-message').textContent,CLOVER_LINES.greeting);h.advance(90);assert.ok(speaks>0);
  nodes.get('.phone-next').onclick();assert.equal(nodes.get('.friend-message').textContent,CLOVER_LINES.greeting);assert.ok(stops>0);
  assert.equal(nodes.get('.phone-close').hidden,true);nodes.get('.phone-close').onclick();assert.equal(phone.active,true);ui.dialog.listeners.cancel({preventDefault(){}});assert.equal(phone.active,true);button.onclick();assert.equal(rings,1);assert.equal(nodes.get('.phone-store').hidden,true);
  // Advance to the second page.
  nodes.get('.phone-next').onclick();h.advance(200);nodes.get('.phone-next').onclick();assert.equal(nodes.get('.friend-message').textContent,CLOVER_LINES.gift);
  nodes.get('.phone-next').onclick();assert.equal(gifts,1);assert.equal(ui.celebration.hidden,false);h.advance(2200);assert.equal(ui.celebration.hidden,true);assert.equal(placementOpened,1);assert.equal(phone.active,false);assert.equal(phone.awaitingPlacement,true);
  nodes.get('.checkout-button').onclick();assert.equal(purchases,0);assert.equal(button.disabled,true);button.onclick();assert.equal(phone.active,false);phone.update();button.onclick();assert.equal(phone.active,false);assert.equal(phone.awaitingPlacement,true);assert.equal(gifts,1);
  state.fridgePlaced=true;state.dragging=true;phone.update();button.onclick();assert.equal(phone.active,false);assert.equal(button.disabled,true);state.dragging=false;phone.update();assert.equal(phone.active,true);assert.equal(phone.awaitingPlacement,false);
  nodes.get('.phone-next').onclick();assert.equal(nodes.get('.friend-message').textContent,CLOVER_LINES.ingredients);nodes.get('.phone-next').onclick();h.advance(200);nodes.get('.phone-next').onclick();assert.equal(nodes.get('.friend-message').textContent,CLOVER_LINES.friendship);assert.equal(nodes.get('.phone-next').textContent,'Shop');nodes.get('.phone-next').onclick();h.advance(200);
  assert.equal(nodes.get('.phone-store').hidden,false);assert.equal(nodes.get('.phone-close').hidden,false);ui.dialog.listeners.cancel({preventDefault(){}});assert.equal(phone.active,false);button.onclick();nodes.get('.quantity-plus').onclick();nodes.get('.checkout-button').onclick();nodes.get('.checkout-button').onclick();assert.equal(purchases,1);assert.equal(phone.active,false);
  state.phase='playing';phone.update();button.onclick();assert.equal(phone.active,false);assert.equal(button.disabled,true);assert.equal(gifts,1);
 }finally{h.restore()}
});
test('failed fridge delivery stays on the gift page and can be retried',()=>{
 const h=phoneHarness();let allowed=false,gifts=0;
 try{const ui=h.make({getState:()=>({round:2,phase:'finished',money:0,busy:false}),onPause(){},onRing(){},onBuy(){},onGift(){gifts++;return{ok:allowed,message:'Try again'}}});ui.button.onclick();acceptGift(ui,h);assert.equal(ui.phone.active,true);assert.equal(ui.nodes.get('.gift-notice').textContent,'Try again');allowed=true;ui.nodes.get('.phone-next').onclick();assert.equal(gifts,2);h.advance(4200);assert.equal(ui.phone.active,false)}finally{h.restore()}
});
test('grocery quantities retain the new affordability limit and live cash display',()=>{
 const h=phoneHarness(),state={round:2,phase:'finished',money:10,busy:false,fridgePlaced:true};
 try{const ui=h.make({getState:()=>state,onPause(){},onRing(){},onBuy:()=>({ok:true})});ui.button.onclick();acceptGift(ui,h);finishConversation(ui,h);
 ui.nodes.get('.quantity-plus').onclick();ui.nodes.get('.quantity-plus').onclick();ui.nodes.get('.quantity-plus').onclick();assert.equal(ui.nodes.get('.milk-quantity').textContent,'2');assert.equal(ui.nodes.get('.phone-cash').textContent,'$10');
 state.money=0;ui.phone.update();ui.nodes.get('.quantity-plus').onclick();assert.equal(ui.nodes.get('.milk-quantity').textContent,'2');assert.equal(ui.nodes.get('.checkout-button').disabled,true);ui.nodes.get('.quantity-minus').onclick();assert.equal(ui.nodes.get('.milk-quantity').textContent,'1');
 }finally{h.restore()}
});
test('fridge and milk finish together without blocking inventory during or after flight',async()=>{
 const h=phoneHarness();let finishFlight,placements=0,ui;
 const state={round:2,phase:'finished',money:0,busy:false,fridgePlaced:false};
 try{
  ui=h.make({getState:()=>state,onPause(){},onRing(){},onGift:()=>({ok:true}),onPlaceFridge(){placements++;assert.equal(ui.phone.active,false);assert.equal(ui.phone.awaitingPlacement,true)}});
  ui.celebration.querySelector('.clover-gift-hero').animate=()=>({finished:new Promise(resolve=>{finishFlight=resolve})});
  ui.button.onclick();acceptGift(ui,h);
  assert.equal(placements,1);assert.equal(ui.phone.active,false);assert.equal(ui.celebration.hidden,false);
  finishFlight();await Promise.resolve();
  assert.equal(ui.celebration.hidden,true);assert.equal(ui.phone.active,false);assert.equal(ui.phone.awaitingPlacement,true);
  h.advance(3000);ui.phone.update();assert.equal(ui.phone.active,false);assert.equal(placements,1);
  state.fridgePlaced=true;ui.phone.update();assert.equal(ui.phone.active,true);assert.equal(ui.phone.awaitingPlacement,false);
 }finally{h.restore()}
});
