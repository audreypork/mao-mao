import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {phoneHarness,acceptGift,finishConversation} from './helpers/phone-dom.mjs';
import {deliverFriendFridge} from '../dist/friend-gift.js';
const source=fs.readFileSync(new URL('../dist/game.js',import.meta.url),'utf8');
test('shared upgrades dismiss the local phone on host and guest',()=>{
 for(const role of ['host','guest']){
  const phone={active:true,close(){this.active=false}},shop={active:false,open(){this.active=true},close(){this.active=false},setTab(){},setVote(){}};
  const context=vm.createContext({phone,shop,planning:{},syncingPlanning:false,lastPlanningRevision:0,catCustomisation:null,round:{number:2},setArrange(){},clearInput(){},document:{body:{classList:{add(){}}}},refreshPlanning(){},voteLooks(){return{}}});
  const name=role==='host'?'function setSharedShop(':'function applyPlanning(';
  const end=role==='host'?'function planningCommand(':"$('openShop').onclick";
  vm.runInContext(source.slice(source.indexOf(name),source.indexOf(end)),context);
  vm.runInContext(role==='host'?'setSharedShop(true)':"applyPlanning({open:true,revision:1,tab:'Stations'})",context);
  assert.equal(phone.active,false);assert.equal(shop.active,true);
 }
});
test('both players can take Clover’s call while the host delivers one fridge',()=>{
 const h=phoneHarness(),layout=[],kitchen={},round={number:2,phase:'finished',earned:25};
 try{
  const phones=['host','guest'].map(()=>h.make({getState:()=>({round:2,phase:'finished',earned:25,busy:false,fridgePlaced:false}),onPause(){},onRing(){},onGift:()=>deliverFriendFridge(layout,round,kitchen)}));
  for(const ui of phones){ui.button.onclick();acceptGift(ui,h)}
  assert.equal(layout.length,1);assert.equal(kitchen.fridgeUnlocked,true);assert.equal(kitchen.fridgePlaced,false);
  assert.ok(phones.every(ui=>ui.phone.awaitingPlacement));assert.ok(phones.every(ui=>!ui.phone.active));
 }finally{h.restore()}
});
