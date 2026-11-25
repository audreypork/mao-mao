import test from 'node:test';
import assert from 'node:assert/strict';
import {initialUpgrades,purchaseUpgrade,catalogueItems} from '../dist/upgrades.js';
import {initialStations,interactCup,tickCoffee,tickAutoSink,coffeeSlots,sinkSlots} from '../dist/stations.js';
import {tickAutoMatcha} from '../dist/matcha.js';

test('third stars require prior upgrades, cost $100 once, and keep their catalogue slots',()=>{
 for(const [id,prerequisites,key] of [['coffee3',['coffee1','coffee2'],'coffee'],['sink3',['sink1','sink2'],'sink'],['matcha-speed',['matcha','matcha-auto'],'matchaSpeed']]){
  const u=initialUpgrades(),wallet={money:500};
  assert.equal(purchaseUpgrade(u,wallet,id).ok,false);assert.equal(wallet.money,500);
  const slot=catalogueItems(u,'Stations').findIndex(item=>item.id===prerequisites[0]);
  for(const prior of prerequisites)assert.equal(purchaseUpgrade(u,wallet,prior,true,true,80).ok,true);
  assert.equal(catalogueItems(u,'Stations')[slot].id,id);
  wallet.money=99;assert.equal(purchaseUpgrade(u,wallet,id).ok,false);assert.equal(wallet.money,99);
  wallet.money=100;assert.equal(purchaseUpgrade(u,wallet,id).ok,true);assert.equal(wallet.money,0);
  assert.equal(purchaseUpgrade(u,wallet,id).ok,false);assert.equal(wallet.money,0);
  assert.equal(catalogueItems(u,'Stations')[slot].id,id);
  assert.equal(JSON.parse(JSON.stringify(u))[key],key==='matchaSpeed'?true:3);
 }
});
test('third-star coffee and sink process both slots twice as fast',()=>{
 for(const level of [2,3]){
  const s=initialStations();s.upgrades={...initialUpgrades(),coffee:level,sink:level};
  for(let i=0;i<2;i++){s.held='clean';interactCup(s,'counter-1');s.held='dirty';interactCup(s,'counter-6')}
  assert.equal(coffeeSlots(s).length,2);assert.equal(sinkSlots(s).length,2);
  tickCoffee(s,-1);tickAutoSink(s,-1);assert.equal(s.brew.remaining,2.5);assert.equal(s.washRemaining,2);
  tickCoffee(s,.625);tickAutoSink(s,.5);
  for(const slot of coffeeSlots(s))assert.equal(s[slot].remaining,level===3?1.25:1.875);
  for(const slot of sinkSlots(s))assert.equal(s[slot],'dirty');
  tickCoffee(s,.625);tickAutoSink(s,.5);
  for(const slot of coffeeSlots(s))assert.equal(s[slot].remaining,level===3?0:1.25);
  for(const slot of sinkSlots(s))assert.equal(s[slot],level===3?'clean':'dirty');
 }
});
test('third-star matcha reaches halfway after one second and finishes after two',()=>{
 for(const speed of [false,true]){
  const s=initialStations();s.upgrades={...initialUpgrades(),matcha:true,matchaAuto:true,matchaSpeed:speed};s.stations.push({id:'matcha',counter:'counter-2'});
  s.held='clean';interactCup(s,'counter-2');tickAutoMatcha(s,-1);assert.equal(s.matcha.remaining,4);
  tickAutoMatcha(s,1);assert.equal(s.matcha.progress,speed?.5:.25);
  tickAutoMatcha(s,1);assert.equal(!!s.matcha.poured,speed);
  if(speed){interactCup(s,'counter-2');assert.equal(s.held,'matcha')}
 }
});
