import test from 'node:test';
import assert from 'node:assert/strict';
import {createPhone} from '../dist/phone.js';

test('grocer calls once after round 2 upgrades close and checkout is blocked during play',()=>{
 const previousDocument=globalThis.document;
 const element=()=>({hidden:false,disabled:false,textContent:'',open:false,children:[],classList:{add(){},remove(){},toggle(){}},setAttribute(){},addEventListener(){},focus(){},showModal(){this.open=true},close(){this.open=false}});
 const button=element(),dialog=element(),nodes=new Map();
 dialog.querySelector=selector=>{if(!nodes.has(selector))nodes.set(selector,element());return nodes.get(selector)};
 globalThis.document={getElementById:()=>button,createElement:()=>dialog,body:{append(){}},activeElement:button,hidden:false};
 let rings=0,purchases=0;
 const state={round:1,phase:'finished',money:100,guest:false,busy:false,upgradesDone:false};
 try{
  const phone=createPhone({getState:()=>state,onBuy:()=>{purchases++;return{ok:true}},onPause(){},onRing(){rings++}});
  phone.update();assert.equal(phone.active,false);assert.equal(button.disabled,true);
  Object.assign(state,{round:2,phase:'playing'});phone.update();assert.equal(rings,0);
  Object.assign(state,{phase:'finished',busy:true});phone.update();assert.equal(rings,0);
  state.busy=false;phone.update();assert.equal(rings,0);assert.equal(phone.active,false);
  // Closing temporarily to place a purchase is not Done.
  state.busy=true;phone.update();state.busy=false;phone.update();assert.equal(rings,0);
  state.upgradesDone=true;phone.update();assert.equal(rings,1);assert.equal(phone.active,true);
  phone.update();assert.equal(rings,1);
  nodes.get('.phone-close').onclick();phone.update();assert.equal(phone.active,false);assert.equal(rings,1);
  button.onclick();assert.equal(phone.active,true);
  nodes.get('.quantity-plus').onclick();nodes.get('.checkout-button').onclick();
  Object.assign(state,{round:3,phase:'playing'});phone.update();assert.equal(phone.active,false);assert.equal(button.disabled,true);
  button.onclick();assert.equal(phone.active,false);
  nodes.get('.checkout-button').onclick();assert.equal(purchases,0);assert.equal(rings,1);
 }finally{
  nodes.get('.phone-close')?.onclick?.();globalThis.document=previousDocument;
 }
});
