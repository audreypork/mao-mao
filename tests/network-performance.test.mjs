import test from 'node:test';
import assert from 'node:assert/strict';
import {shouldSkipRealtime,cupVisualKey} from '../dist/network-performance.js';
test('stale movement and snapshots are skipped under transport backpressure',()=>{
 for(const type of ['pose','snapshot']){assert.equal(shouldSkipRealtime(type,{bufferSize:1}),true);assert.equal(shouldSkipRealtime(type,{dataChannel:{bufferedAmount:20000}}),true);assert.equal(shouldSkipRealtime(type,{bufferSize:0,dataChannel:{bufferedAmount:0}}),false)}
 for(const type of ['action','station','open-station'])assert.equal(shouldSkipRealtime(type,{bufferSize:9,dataChannel:{bufferedAmount:90000}}),false);
});
test('continuous prep progress does not rebuild cups but visible transitions do',()=>{
 const k={brew:{remaining:2,prep:2},matcha:{progress:.2},milk:{amount:.2}};const original=cupVisualKey(k);
 k.brew.remaining=1;k.matcha.progress=.8;k.milk.amount=.8;assert.equal(cupVisualKey(k),original);
 k.brew.remaining=0;assert.notEqual(cupVisualKey(k),original);
 const ready=cupVisualKey(k);k.held='coffee';assert.notEqual(cupVisualKey(k),ready);
 const held=cupVisualKey(k);k.matcha.poured=true;assert.notEqual(cupVisualKey(k),held);
});
test('matcha latte conversion invalidates the visible cup key',()=>{
 const state={matcha:{poured:true,drink:'matcha'}};
 const before=cupVisualKey(state);
 state.matcha.drink='matcha-latte';
 assert.notEqual(cupVisualKey(state),before);
});
