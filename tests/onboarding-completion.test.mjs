import test from 'node:test';
import assert from 'node:assert/strict';
import {createOnboardingCompletion} from '../dist/onboarding-completion.js';
function setup(seen=false){
 const notice={hidden:true},classes=new Set(),clock={classList:{remove:v=>classes.delete(v),toggle(v,on){if(on)classes.add(v);else classes.delete(v)}}};
 let marked=0;
 const hint=createOnboardingCompletion({notice,clock,isSeen:()=>seen,markSeen(){seen=true;marked++}});
 const state={kitchen:{coffeeLesson:{complete:false},milkLesson:{complete:false}},playing:true,roundNumber:1,dt:0};
 return{notice,classes,state,update:patch=>hint.update({...state,...patch}),get marked(){return marked}};
}
test('completion follows the first coffee lesson and waits for the final station to close',()=>{
 const h=setup();h.update();assert.equal(h.notice.hidden,true);
 h.state.kitchen.coffeeLesson.complete=true;h.update({blocked:true});assert.equal(h.marked,0);
 h.update();assert.equal(h.notice.hidden,false);assert.equal(h.classes.has('onboarding-complete'),true);assert.equal(h.marked,1);
});
test('completion is visible for ten seconds of play and never repeats',()=>{
 const h=setup();h.state.kitchen.coffeeLesson.complete=h.state.kitchen.milkLesson.complete=true;
 h.update({dt:5});h.update({blocked:true,dt:30});assert.equal(h.notice.hidden,true);
 h.update({dt:5});assert.equal(h.notice.hidden,false);h.update();assert.equal(h.notice.hidden,true);
 h.update({playing:false});h.update();assert.equal(h.marked,1);assert.equal(h.notice.hidden,true);
});
test('saved completion stays dismissed and closing ends the notice',()=>{
 const loaded=setup(true);loaded.state.kitchen.coffeeLesson.complete=loaded.state.kitchen.milkLesson.complete=true;loaded.update();assert.equal(loaded.notice.hidden,true);
 const h=setup();h.state.kitchen.coffeeLesson.complete=h.state.kitchen.milkLesson.complete=true;h.update();h.update({playing:false});assert.equal(h.notice.hidden,true);assert.equal(h.classes.size,0);
});

test('first onboarding completion does not require milk or a new station',()=>{
 const h=setup();delete h.state.kitchen.milkLesson;
 h.state.kitchen.coffeeLesson.complete=true;h.update();
 assert.equal(h.notice.hidden,false);assert.equal(h.marked,1);
 h.update({dt:10});h.update();assert.equal(h.notice.hidden,true);
 h.state.kitchen.milkLesson={complete:true};
 h.state.kitchen.stations=[{id:'matcha',type:'matcha'}];
 h.update();assert.equal(h.notice.hidden,true);assert.equal(h.marked,1);
});
test('later rounds never show completion, including older saves without the seen flag',()=>{
 for(const roundNumber of [2,3,4]){
  const h=setup();h.state.kitchen.coffeeLesson.complete=h.state.kitchen.milkLesson.complete=true;
  h.update({roundNumber});assert.equal(h.notice.hidden,true);assert.equal(h.marked,0);
 }
});
