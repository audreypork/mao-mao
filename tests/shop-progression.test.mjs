import {nextRoundNumber} from '../dist/rounds.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {initialUpgrades,UPGRADES,purchaseUpgrade,upgradeStatus,catalogueItems} from '../dist/upgrades.js';

test('first automation purchase leaves insufficient money for the other',()=>{
 for(const first of ['coffee1','sink1']){
  const u=initialUpgrades(),wallet={money:25};
  assert.equal(purchaseUpgrade(u,wallet,first,true,true,1).ok,true);
  assert.equal(wallet.money,5);
  assert.equal(purchaseUpgrade(u,wallet,first==='coffee1'?'sink1':'coffee1',true,true,1).ok,false);
  assert.equal(wallet.money,5);
 }
});
test('matcha enforces round boundaries without deducting locked purchases',()=>{
 for(const id of ['matcha']){
  const item=UPGRADES.find(x=>x.id===id),u={...initialUpgrades(),matcha:id!=='matcha',fridge:true},wallet={money:2000};
  assert.equal(upgradeStatus(u,item,item.unlockProfit-1),'locked');
  assert.equal(purchaseUpgrade(u,wallet,id,true,true,item.unlockProfit-1).ok,false);
  assert.equal(wallet.money,2000);
  assert.equal(upgradeStatus(u,item,item.unlockProfit),'buy');
  assert.equal(purchaseUpgrade(u,wallet,id,true,true,item.unlockProfit).ok,true);
  assert.equal(wallet.money,2000-item.price);
 }
});
test('matcha, automation and freezer finish the station upgrades',()=>{
 assert.deepEqual(UPGRADES.filter(x=>x.tab==='Stations').slice(-3).map(x=>x.id),['matcha','matcha-auto','matcha-speed']);
});

test('buying either station tier preserves every catalogue position',()=>{
 for(const purchases of [['coffee1','sink1','coffee2','sink2'],['sink1','sink2','coffee1','coffee2']]){
  const u=initialUpgrades(),wallet={money:1000};
  const slots=()=>catalogueItems(u,'Stations').map(item=>item.key??item.id);
  const initial=slots();
  for(const id of purchases){assert.equal(purchaseUpgrade(u,wallet,id,true,true,10).ok,true);assert.deepEqual(slots(),initial)}
 }
});

test('Kitchen requires matcha and the gifted fridge, including direct purchase requests',()=>{
 for(const owned of [{},{matcha:true},{fridge:true},{matcha:true,fridge:true}]){
  const u={...initialUpgrades(),...owned},wallet={money:5000},unlocked=!!owned.matcha&&!!owned.fridge;
  for(const id of ['kitchen-expand','counter']){
   const before=wallet.money,result=purchaseUpgrade(u,wallet,id,true,true,10);
   assert.equal(result.ok,unlocked);
   if(!unlocked){assert.equal(wallet.money,before);assert.equal(result.message,'kitchen expansion is locked until matcha is purchased and the fridge is unlocked')}
  }
 }
});
test('freezer purchases are removed and character purchases are removed',()=>{
 const u=initialUpgrades(),wallet={money:500};
 assert.equal(UPGRADES.find(x=>x.id==='freezer'),undefined);
 assert.equal(purchaseUpgrade(u,wallet,'freezer',true,true,5).ok,false);
 assert.deepEqual(catalogueItems(u,'Character'),[]);
 assert.equal(purchaseUpgrade(u,wallet,'dash',true,true,10).ok,false);
});

test('every garden upgrade requires purchased kitchen renovation, regardless of round',()=>{
 for(const id of ['garden-expand','garden-seating']){
  const item=UPGRADES.find(x=>x.id===id),u={...initialUpgrades(),matcha:true,fridge:true},wallet={money:2000};
  for(const round of [1,5,10,100]){
   assert.equal(upgradeStatus(u,item,round),'locked');
   const result=purchaseUpgrade(u,wallet,id,true,true,round);
   assert.equal(result.ok,false);assert.match(result.message,/kitchen renovation/);
   assert.equal(wallet.money,2000);assert.equal(u[item.flag],false);
  }
  assert.equal(purchaseUpgrade(u,wallet,'kitchen-expand',true,true,1).ok,true);
  assert.equal(upgradeStatus(u,item,1),'buy');
  assert.equal(purchaseUpgrade(u,wallet,id,true,true,1).ok,true);
  assert.equal(wallet.money,1500-item.price);assert.equal(upgradeStatus(u,item,1),'owned');
 }
});

test('matcha automation replaces its station slot instead of adding another card',()=>{const u=initialUpgrades();const before=catalogueItems(u,'Stations');assert.equal(before.filter(x=>x.id.startsWith('matcha')).length,1);u.matcha=true;const after=catalogueItems(u,'Stations');assert.equal(after.length,before.length);assert.equal(after.findIndex(x=>x.id==='matcha-auto'),before.findIndex(x=>x.id==='matcha'));});

test('matcha and automatic matcha share one stable upgrade-tree slot',()=>{
 const u=initialUpgrades(),wallet={money:205};
 const matcha=()=>catalogueItems(u,'Stations').filter(item=>item.tree==='matcha');
 const index=()=>catalogueItems(u,'Stations').findIndex(item=>item.tree==='matcha');
 const slot=index();assert.deepEqual(matcha().map(item=>item.id),['matcha']);
 assert.equal(purchaseUpgrade(u,wallet,'matcha',true,true,60).ok,true);
 assert.deepEqual(matcha().map(item=>item.id),['matcha-auto']);assert.equal(index(),slot);
 assert.equal(upgradeStatus(u,matcha()[0],80),'buy');
 assert.equal(purchaseUpgrade(u,wallet,'matcha-auto',true,true,80).ok,true);
 assert.deepEqual(matcha().map(item=>item.id),['matcha-speed']);assert.equal(index(),slot);
 assert.equal(upgradeStatus(u,matcha()[0],80),'buy');
 assert.equal(purchaseUpgrade(u,wallet,'matcha-speed').ok,true);
 assert.equal(upgradeStatus(u,matcha()[0],80),'owned');
});

test('matcha unlocks on completed shift profit, not the wallet or day',()=>{
 const item=UPGRADES.find(x=>x.id==='matcha'),u=initialUpgrades();
 assert.equal(upgradeStatus(u,item,49),'locked');
 assert.equal(purchaseUpgrade(u,{money:2000},'matcha',true,true,49).ok,false);
 assert.equal(upgradeStatus(u,item,50),'buy');
 assert.equal(purchaseUpgrade(u,{money:2000},'matcha',true,true,50).ok,true);
});

test('matcha automation has no extra profit gate after buying the station',()=>{
 const u=initialUpgrades(),wallet={money:105};
 assert.equal(purchaseUpgrade(u,wallet,'matcha',true,true,60).ok,true);
 assert.equal(purchaseUpgrade(u,wallet,'matcha-auto',true,true,60).ok,true);
 assert.equal(wallet.money,0);assert.equal(u.matchaAuto,true);
});
