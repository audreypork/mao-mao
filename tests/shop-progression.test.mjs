import {nextRoundNumber} from '../dist/rounds.js';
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
test('matcha, freezer and paint enforce round boundaries without deducting locked purchases',()=>{
 for(const id of ['paint','matcha','freezer']){
  const item=UPGRADES.find(x=>x.id===id),u={...initialUpgrades(),matcha:id!=='matcha',freezer:id!=='freezer'},wallet={money:2000};
  assert.equal(upgradeStatus(u,item,item.unlockRound-1),'locked');
  assert.equal(purchaseUpgrade(u,wallet,id,true,true,item.unlockRound-1).ok,false);
  assert.equal(wallet.money,2000);
  assert.equal(upgradeStatus(u,item,item.unlockRound),'buy');
  assert.equal(purchaseUpgrade(u,wallet,id,true,true,item.unlockRound).ok,true);
  assert.equal(wallet.money,2000-item.price);
 }
});
test('matcha, automation and freezer finish the station upgrades',()=>{
 assert.deepEqual(UPGRADES.filter(x=>x.tab==='Stations').slice(-4).map(x=>x.id),['matcha','matcha-auto','matcha-speed','freezer']);
});

test('buying either station tier preserves every catalogue position',()=>{
 for(const purchases of [['coffee1','sink1','coffee2','sink2'],['sink1','sink2','coffee1','coffee2']]){
  const u=initialUpgrades(),wallet={money:1000};
  const slots=()=>catalogueItems(u,'Stations').map(item=>item.key??item.id);
  const initial=slots();
  for(const id of purchases){assert.equal(purchaseUpgrade(u,wallet,id,true,true,10).ok,true);assert.deepEqual(slots(),initial)}
 }
});

test('Kitchen requires both matcha and freezer, including direct purchase requests',()=>{
 for(const owned of [{},{matcha:true},{freezer:true},{matcha:true,freezer:true}]){
  const u={...initialUpgrades(),...owned},wallet={money:5000},unlocked=!!owned.matcha&&!!owned.freezer;
  for(const id of ['kitchen-expand','counter','paint']){
   const before=wallet.money,result=purchaseUpgrade(u,wallet,id,true,true,10);
   assert.equal(result.ok,unlocked);
   if(!unlocked){assert.equal(wallet.money,before);assert.equal(result.message,'kitchen expansion is locked until matcha and freezer is purchased')}
  }
 }
});
test('freezer remains accessible before Kitchen and character purchases are removed',()=>{
 const u=initialUpgrades(),wallet={money:500};
 assert.equal(UPGRADES.find(x=>x.id==='freezer').tab,'Stations');
 assert.equal(purchaseUpgrade(u,wallet,'freezer',true,true,5).ok,true);
 assert.deepEqual(catalogueItems(u,'Character'),[]);
 assert.equal(purchaseUpgrade(u,wallet,'dash',true,true,10).ok,false);
});

test('every garden upgrade requires purchased kitchen renovation, regardless of round',()=>{
 for(const id of ['garden-expand','garden-trees','garden-seating']){
  const item=UPGRADES.find(x=>x.id===id),u={...initialUpgrades(),matcha:true,freezer:true},wallet={money:2000};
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

test('matcha automation replaces its station slot instead of adding another card',()=>{const u=initialUpgrades();const before=catalogueItems(u,'Stations');assert.equal(before.filter(x=>x.id.startsWith('matcha')).length,1);u.matcha=true;const after=catalogueItems(u,'Stations');assert.equal(after.length,before.length);assert.equal(after.findIndex(x=>x.id==='matcha-auto'),before.findIndex(x=>x.id==='matcha'));});

test('matcha and automatic matcha share one stable upgrade-tree slot',()=>{
 const u=initialUpgrades(),wallet={money:200};
 const matcha=()=>catalogueItems(u,'Stations').filter(item=>item.tree==='matcha');
 const index=()=>catalogueItems(u,'Stations').findIndex(item=>item.tree==='matcha');
 const slot=index();assert.deepEqual(matcha().map(item=>item.id),['matcha']);
 assert.equal(purchaseUpgrade(u,wallet,'matcha',true,true,4).ok,true);
 assert.deepEqual(matcha().map(item=>item.id),['matcha-auto']);assert.equal(index(),slot);
 assert.equal(upgradeStatus(u,matcha()[0]),'buy');
 assert.equal(purchaseUpgrade(u,wallet,'matcha-auto').ok,true);
 assert.deepEqual(matcha().map(item=>item.id),['matcha-speed']);assert.equal(index(),slot);
 assert.equal(upgradeStatus(u,matcha()[0]),'buy');
 assert.equal(purchaseUpgrade(u,wallet,'matcha-speed').ok,true);
 assert.equal(upgradeStatus(u,matcha()[0]),'owned');
});

test('matcha and freezer unlock only after passing the preceding round',()=>{
 for(const [id,previous] of [['matcha',3],['freezer',4]]){
  const item=UPGRADES.find(item=>item.id===id),u=initialUpgrades();
  for(const round of [{number:previous,result:'failed'},{number:previous,result:null,retrying:true}]){
   assert.equal(upgradeStatus(u,item,nextRoundNumber(round)),'locked');
   assert.equal(purchaseUpgrade(u,{money:200},id,true,true,nextRoundNumber(round)).ok,false);
  }
  const round={number:previous,result:'passed'};
  assert.equal(upgradeStatus(u,item,nextRoundNumber(round)),'buy');
  assert.equal(purchaseUpgrade(u,{money:200},id,true,true,nextRoundNumber(round)).ok,true);
 }
});
