import test from 'node:test';
import assert from 'node:assert/strict';
import {machineCatalogue,purchaseMachine} from '../dist/machine-shop.js';
import {initialStations,interactCup,stationAt} from '../dist/stations.js';
import {resetRoundCups} from '../dist/rounds.js';

test('you can buy, use and sell a second cup holder', () => {
 const kitchen={...initialStations(),loose:{},returns:[],upgrades:{}},wallet={money:100};
 const offer=machineCatalogue(kitchen,null,0,[]).find(i=>i.id==='machine:new:cups');
 assert.ok(offer,'cup holder is in the Buy list even when you own one');
 assert.equal(offer.description,'3 clean cups');
 const result=purchaseMachine(kitchen,wallet,'machine:new:cups',[]);
 assert.equal(result.ok,true);assert.equal(wallet.money,70);
 const second=kitchen.stations.find(s=>s.id===result.machineId);
 assert.notEqual(second.id,'cups');assert.equal(second.type,'cups');assert.equal(second.cups,3);
 assert.equal(machineCatalogue(kitchen,null,0,[]).filter(i=>i.title==='Cup holder'&&i.ownedMachine).length,2);
 second.counter='counter-9';second.cups=0;
 resetRoundCups(kitchen);assert.equal(second.cups,3,'every holder refills at the start of a shift');
 assert.equal(interactCup(kitchen,'counter-9'),true);assert.equal(kitchen.held,'clean');assert.equal(stationAt(kitchen,'counter-9').cups,2);
 second.counter=null;
 assert.equal(purchaseMachine(kitchen,wallet,'machine:sell:'+second.id,[]).ok,true);assert.equal(wallet.money,100);
});

test('every station type stays in the Buy list after you own one', () => {
 const kitchen={...initialStations(),loose:{},returns:[],upgrades:{},machineUnlocks:{fridge:true}};
 const layout=[{id:'counter-1',kind:'counter'},{id:'fridge',kind:'fridge'},{id:'bin',kind:'bin'}];
 const ids=machineCatalogue(kitchen,null,0,layout).filter(i=>i.id.startsWith('machine:new:')).map(i=>i.id.slice(12));
 for(const kind of ['coffee','sink','cups','counter','bin','fridge'])assert.ok(ids.includes(kind),kind);
});
