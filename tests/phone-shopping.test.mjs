import test from 'node:test';
import assert from 'node:assert/strict';
import {phoneHarness,acceptGift,finishConversation} from './helpers/phone-dom.mjs';
import {CLOVER_LINES,createCloverStory} from '../dist/clover-story.js';
test('Clover dialogue cannot skip the gift or placement gate',()=>{
 const story=createCloverStory();assert.equal(story.text,CLOVER_LINES.greeting);story.next();assert.equal(story.stage,'gift');story.next();assert.equal(story.stage,'gift');
 assert.equal(story.acceptGift({ok:false}),false);assert.equal(story.acceptGift({ok:true}),true);assert.equal(story.acceptGift({ok:true}),false);
 assert.equal(story.placed(true),false);story.finishCelebration();assert.equal(story.placed(false),false);story.next();assert.equal(story.stage,'placement');assert.equal(story.placed(true),true);assert.equal(story.text,CLOVER_LINES.welcome);story.next();assert.equal(story.text,CLOVER_LINES.friendship);story.next();assert.equal(story.complete,true);
});
test('friend call delivers once, waits for placement, and ends without a store',()=>{
 const h=phoneHarness();let rings=0,gifts=0,placementOpened=0,speaks=0;
 const state={round:1,phase:'finished',busy:false,fridgePlaced:false};
 try{
  const ui=h.make({getState:()=>state,onPause(){},onRing(){rings++},onGift(){gifts++;return{ok:true}},onPlaceFridge(){placementOpened++},onSpeak(){speaks++}}),{phone,button,nodes}=ui;
  phone.update();assert.equal(button.disabled,true);state.round=2;state.earned=25;phone.update();assert.equal(rings,1);assert.equal(phone.active,true);
  ui.dialog.listeners.cancel({preventDefault(){}});assert.equal(phone.active,true);
  nodes.get('.phone-answer').onclick();h.advance(90);assert.ok(speaks>0);nodes.get('.phone-next').onclick();assert.equal(nodes.get('.friend-message').textContent,CLOVER_LINES.greeting);
  nodes.get('.phone-next').onclick();h.advance(200);nodes.get('.phone-next').onclick();assert.equal(nodes.get('.friend-message').textContent,CLOVER_LINES.gift);
  nodes.get('.phone-next').onclick();assert.equal(gifts,1);assert.equal(ui.celebration.hidden,false);h.advance(2200);assert.equal(placementOpened,1);assert.equal(phone.active,false);assert.equal(phone.awaitingPlacement,true);
  button.onclick();assert.equal(phone.active,false);state.fridgePlaced=true;state.dragging=true;phone.update();assert.equal(phone.active,false);
  state.dragging=false;phone.update();assert.equal(phone.active,true);finishConversation(ui,h);assert.equal(phone.snapshot.stage,'complete');assert.equal(phone.active,false);
  assert.doesNotMatch(ui.dialog.innerHTML,/grocery|checkout|quantity|phone-wallet/);assert.doesNotMatch(ui.celebration.innerHTML,/10 milk|milk-gift/);
  button.onclick();assert.equal(phone.active,true);assert.match(nodes.get('.friend-message').textContent,/milk and ice/);nodes.get('.phone-close').onclick();assert.equal(phone.active,false);
  state.phase='playing';phone.update();button.onclick();assert.equal(phone.active,false);assert.equal(gifts,1);
 }finally{h.restore()}
});
test('failed gift can be retried',()=>{
 const h=phoneHarness();let allowed=false,gifts=0;
 try{const ui=h.make({getState:()=>({round:2,phase:'finished',earned:25,busy:false}),onPause(){},onRing(){},onGift(){gifts++;return{ok:allowed,message:'Try again'}}});ui.button.onclick();acceptGift(ui,h);assert.equal(ui.phone.active,true);assert.equal(ui.nodes.get('.gift-notice').textContent,'Try again');allowed=true;ui.nodes.get('.phone-next').onclick();assert.equal(gifts,2);h.advance(4200);assert.equal(ui.phone.active,false)}finally{h.restore()}
});
test('legacy phone stages resume without a checkout or another gift',()=>{
 for(const [old,next] of [['shop','complete'],['ingredients','welcome'],['celebration','placement']])assert.equal(createCloverStory(old).stage,next);
});
test('gift flight keeps inventory available and resumes the call after placement',async()=>{
 const h=phoneHarness();let finishFlight,placements=0,ui;const state={round:2,phase:'finished',earned:25,busy:false,fridgePlaced:false};
 try{
  ui=h.make({getState:()=>state,onPause(){},onRing(){},onGift:()=>({ok:true}),onPlaceFridge(){placements++;assert.equal(ui.phone.active,false);assert.equal(ui.phone.awaitingPlacement,true)}});
  ui.celebration.querySelector('.clover-gift-hero').animate=()=>({finished:new Promise(resolve=>{finishFlight=resolve})});ui.button.onclick();acceptGift(ui,h);
  assert.equal(placements,1);assert.equal(ui.phone.active,false);assert.equal(ui.celebration.hidden,false);finishFlight();await Promise.resolve();assert.equal(ui.celebration.hidden,true);
  h.advance(3000);ui.phone.update();assert.equal(ui.phone.active,false);state.fridgePlaced=true;ui.phone.update();assert.equal(ui.phone.active,true);
 }finally{h.restore()}
});
