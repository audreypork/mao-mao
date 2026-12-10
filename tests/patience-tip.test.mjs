import test from 'node:test';
import assert from 'node:assert/strict';
import {patienceTipState,PATIENCE_TIP_SECONDS} from '../dist/patience-tip.js';
const fresh=()=>({key:null,shown:0,done:false,visible:false});
test('waits until a rat is really waiting, then points at it',()=>{
 let s=patienceTipState(fresh(),{eligible:false,personKey:'0:1'});assert.equal(s.visible,false);assert.equal(s.key,null);
 s=patienceTipState(s,{eligible:true,personKey:'0:1'});assert.equal(s.visible,true);assert.equal(s.key,'0:1');
});
test('hides while looking away and comes back for the same rat',()=>{
 let s=patienceTipState(fresh(),{eligible:true,personKey:'0:1'});
 s=patienceTipState(s,{eligible:false,personKey:'0:1',dt:3});assert.equal(s.visible,false);assert.equal(s.done,false);assert.equal(s.shown,0);
 s=patienceTipState(s,{eligible:true,personKey:'0:1',dt:1});assert.equal(s.visible,true);
});
test('is learned once that rat is served or after enough seconds',()=>{
 let s=patienceTipState(fresh(),{eligible:true,personKey:'0:1'});
 s=patienceTipState(s,{eligible:true,personKey:'1:2'});assert.equal(s.done,true);assert.equal(s.visible,false);
 s=patienceTipState(s,{eligible:true,personKey:'2:3'});assert.equal(s.visible,false);
 let t=patienceTipState(fresh(),{eligible:true,personKey:'0:1'});
 t=patienceTipState(t,{eligible:true,personKey:'0:1',dt:PATIENCE_TIP_SECONDS});assert.equal(t.done,true);assert.equal(t.visible,false);
});
