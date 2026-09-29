import test from 'node:test';
import assert from 'node:assert/strict';
import {applyKitchenEdit,createPurchaseVote,approvePurchase} from '../dist/cooperation.js';
import {initialLayout} from '../dist/layout.js';
import {initialStations} from '../dist/stations.js';
test('purchase needs two distinct players in the same round',()=>{
 const vote=createPurchaseVote(1,'coffee1','guest',2);
 assert.equal(approvePurchase(vote,1,'guest',2),false);
 assert.equal(approvePurchase(vote,0,'host',2),false);
 assert.equal(approvePurchase(vote,1,'host',3),false);
 assert.equal(approvePurchase(vote,1,'stranger',2),false);
 assert.deepEqual(vote.votes,['guest']);
 assert.equal(approvePurchase(vote,1,'host',2),true);
 assert.equal(approvePurchase(null,1,'host',2),false);
});
test('shared placement validates boundaries, occupied squares and fixed fixtures',()=>{
 const layout=initialLayout(),kitchen=initialStations(),before=JSON.stringify(layout);
 for(const edit of [
  {type:'piece',id:'counter-1',column:-1,row:2,rotation:0},
  {type:'piece',id:'counter-1',column:1,row:0,rotation:0},
  {type:'piece',id:'order-counter',column:3,row:3,rotation:0},
  {type:'piece',id:'counter-1',column:3,row:3,rotation:NaN},
 ])assert.equal(applyKitchenEdit(layout,kitchen,edit).ok,false);
 assert.equal(JSON.stringify(layout),before);
 assert.equal(applyKitchenEdit(layout,kitchen,{type:'piece',id:'counter-1',column:3,row:3,rotation:1}).ok,true);
 assert.equal(kitchen.stations[0].rotation,1);
});
test('stations can move to empty counters, but cannot replace another station',()=>{
 const layout=initialLayout(),kitchen=initialStations();
 assert.equal(applyKitchenEdit(layout,kitchen,{type:'station',id:'coffee',counter:'counter-3',rotation:1}).ok,false);
 assert.equal(applyKitchenEdit(layout,kitchen,{type:'station',id:'coffee',counter:'counter-2',rotation:2}).ok,true);
 assert.equal(kitchen.stations[0].counter,'counter-2');assert.equal(kitchen.stations[0].rotation,2);
});

test('moving a stamp preserves the other player’s choice and buys only on agreement',async()=>{
 const {moveUpgradeVote,agreedUpgrade,upgradeVoters}=await import('../dist/cooperation.js');
 let vote=moveUpgradeVote(null,'coffee1','host',2);
 vote=moveUpgradeVote(vote,'sink1','guest',2);assert.equal(agreedUpgrade(vote),null);
 assert.deepEqual(upgradeVoters(vote,'coffee1'),['host']);assert.deepEqual(upgradeVoters(vote,'sink1'),['guest']);
 vote=moveUpgradeVote(vote,'cups','host',2);assert.deepEqual(upgradeVoters(vote,'coffee1'),[]);assert.deepEqual(upgradeVoters(vote,'sink1'),['guest']);
 vote=moveUpgradeVote(vote,'cups','guest',2);assert.equal(agreedUpgrade(vote),'cups');assert.deepEqual(upgradeVoters(vote,'cups'),['host','guest']);
 vote=moveUpgradeVote(vote,'coffee1','host',3);assert.deepEqual(vote.choices,{host:'coffee1'});assert.equal(agreedUpgrade(vote),null);
});
