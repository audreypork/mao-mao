import test from 'node:test';
import assert from 'node:assert/strict';
import {initialUpgrades,UPGRADES,purchaseUpgrade,upgradeStatus,catalogueItems} from '../dist/upgrades.js';

test('first automation purchase leaves insufficient money for the other',()=>{
 for(const first of ['coffee1','sink1']){
  const u=initialUpgrades(),wallet={money:30};
  assert.equal(purchaseUpgrade(u,wallet,first,true,true,1).ok,true);
  assert.equal(wallet.money,5);
  assert.equal(purchaseUpgrade(u,wallet,first==='coffee1'?'sink1':'coffee1',true,true,1).ok,false);
  assert.equal(wallet.money,5);
 }
});
test('paint enforces round boundaries without deducting locked purchases',()=>{
 for(const id of ['paint']){
  const item=UPGRADES.find(x=>x.id===id),u=initialUpgrades(),wallet={money:2000};
  assert.equal(upgradeStatus(u,item,item.unlockRound-1),'locked');
  assert.equal(purchaseUpgrade(u,wallet,id,true,true,item.unlockRound-1).ok,false);
  assert.equal(wallet.money,2000);
  assert.equal(upgradeStatus(u,item,item.unlockRound),'buy');
  assert.equal(purchaseUpgrade(u,wallet,id,true,true,item.unlockRound).ok,true);
  assert.equal(wallet.money,2000-item.price);
 }
});
test('matcha is last among station upgrades',()=>{
 assert.equal(UPGRADES.filter(x=>x.tab==='Stations').at(-1).id,'matcha');
});

test('buying either station tier preserves every catalogue position',()=>{
 for(const purchases of [['coffee1','sink1','coffee2','sink2'],['sink1','sink2','coffee1','coffee2']]){
  const u=initialUpgrades(),wallet={money:1000};
  const slots=()=>catalogueItems(u,'Stations').map(item=>item.key??item.id);
  const initial=slots();
  for(const id of purchases){assert.equal(purchaseUpgrade(u,wallet,id,true,true,10).ok,true);assert.deepEqual(slots(),initial)}
 }
});

test('every garden upgrade requires purchased kitchen renovation, regardless of round',()=>{
 for(const id of ['garden-expand','garden-trees','garden-seating']){
  const item=UPGRADES.find(x=>x.id===id),u=initialUpgrades(),wallet={money:2000};
  for(const round of [1,5,10,100]){
   assert.equal(upgradeStatus(u,item,round),'locked');
   const result=purchaseUpgrade(u,wallet,id,true,true,round);
   assert.equal(result.ok,false);assert.match(result.message,/kitchen renovation/);
   assert.equal(wallet.money,2000);assert.equal(u[item.flag],false);
  }
  assert.equal(purchaseUpgrade(u,wallet,'kitchen-expand',true,true,1).ok,true);
  assert.equal(upgradeStatus(u,item,1),'buy');
  assert.equal(purchaseUpgrade(u,wallet,id,true,true,1).ok,true);
  assert.equal(wallet.money,1000-item.price);assert.equal(upgradeStatus(u,item,1),'owned');
 }
});
