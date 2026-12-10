import test from 'node:test';
import assert from 'node:assert/strict';
import {coffeeLessonPaused} from '../dist/coffee-onboarding.js';
import {createOnboardingCompletion} from '../dist/onboarding-completion.js';
function setup(seen=false){
 const notice={hidden:true},classes=new Set(),clock={classList:{remove:v=>classes.delete(v),toggle(v,on){if(on)classes.add(v);else classes.delete(v)}}};
 let marked=0;
 const hint=createOnboardingCompletion({notice,clock,isSeen:()=>seen,markSeen(){seen=true;marked++}});
 const state={kitchen:{coffeeLesson:{complete:false},milkLesson:{complete:false}},playing:true,roundNumber:1,dt:0};
 return{notice,classes,state,update:patch=>hint.update({...state,...patch}),get marked(){return marked}};
}
test('first washed cup triggers the notice without waiting for milk onboarding',()=>{
 const h=setup(),kitchen=h.state.kitchen,customers={served:1};
 kitchen.sinkCup='dirty';assert.equal(coffeeLessonPaused(kitchen,customers),true);h.update();assert.equal(h.notice.hidden,true);
 kitchen.sinkCup='clean';assert.equal(coffeeLessonPaused(kitchen,customers),false);
 h.update({blocked:true});assert.equal(h.marked,0);
 h.update();assert.equal(kitchen.milkLesson.complete,false);assert.equal(h.notice.hidden,false);
 assert.equal(h.classes.has('onboarding-complete'),true);assert.equal(h.marked,1);
});
test('notice lasts three visible seconds and never repeats',()=>{
 const h=setup();h.state.kitchen.coffeeLesson.complete=true;
 h.update();h.update({dt:1});assert.equal(h.notice.hidden,false);
 h.update({blocked:true,dt:30});assert.equal(h.notice.hidden,true);
 h.update({dt:1.9});assert.equal(h.notice.hidden,false);h.update({dt:.1});assert.equal(h.notice.hidden,true);
 h.update({playing:false});h.update();assert.equal(h.marked,1);assert.equal(h.notice.hidden,true);
});
test('saved completion stays dismissed and closing ends the notice',()=>{
 const loaded=setup(true);loaded.state.kitchen.coffeeLesson.complete=loaded.state.kitchen.milkLesson.complete=true;loaded.update();assert.equal(loaded.notice.hidden,true);
 const h=setup();h.state.kitchen.coffeeLesson.complete=h.state.kitchen.milkLesson.complete=true;h.update();h.update({playing:false});assert.equal(h.notice.hidden,true);assert.equal(h.classes.size,0);
});

test('later milk lessons cannot trigger the introductory clock notice',()=>{
 const h=setup();h.state.kitchen.coffeeLesson.complete=h.state.kitchen.milkLesson.complete=true;
 h.update({roundNumber:3});assert.equal(h.notice.hidden,true);assert.equal(h.marked,0);
});
