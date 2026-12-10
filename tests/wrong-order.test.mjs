import test from 'node:test';
import assert from 'node:assert/strict';
import {wrongOrder,createWrongOrderWatch} from '../dist/wrong-order.js';
const rat=(items)=>({phase:'waiting',order:items[0],...(items.length>1?{items}:{})});
test('a matching drink is not wrong',()=>{
 assert.equal(wrongOrder(rat(['latte']),'latte'),null);
 assert.equal(wrongOrder(rat(['coffee','latte']),'latte'),null);
 assert.equal(wrongOrder({phase:'walking',order:'latte'},'coffee'),null);
 assert.equal(wrongOrder(rat(['latte']),'clean'),null);
});
test('a wrong drink says what is missing or extra, on the closest ordered drink',()=>{
 assert.deepEqual(wrongOrder(rat(['latte']),'coffee'),{index:0,missing:['milk'],extra:[]});
 assert.deepEqual(wrongOrder(rat(['coffee']),'iced-coffee').extra,['ice']);
 assert.equal(wrongOrder(rat(['coffee','iced-matcha-latte']),'matcha-latte').index,1);
 assert.ok(wrongOrder(rat(['latte']),'cold:latte'));
});
test('the watch fires once per new wrong drink',()=>{
 const w=createWrongOrderWatch(),p=rat(['latte']);
 assert.ok(w.check(p,'coffee'));assert.equal(w.check(p,'coffee'),null);
 assert.equal(w.check(p,undefined),null);assert.ok(w.check(p,'coffee'));
 const late={phase:'arriving',order:'latte'};assert.equal(w.check(late,'tea+x'),null);assert.equal(w.check(late,'iced-coffee'),null);late.phase='waiting';assert.ok(w.check(late,'iced-coffee'));
});
