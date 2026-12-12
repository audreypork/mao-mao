import test from 'node:test';
import assert from 'node:assert/strict';
import {machineCatalogue,purchaseMachine,MACHINE_CAP} from '../dist/machine-shop.js';
import {initialStations} from '../dist/stations.js';

test('you can own at most three coffee machines and sinks', () => {
 const kitchen={...initialStations(),loose:{},returns:[],upgrades:{}},wallet={money:1000};
 for(const type of ['coffee','sink']){
  assert.equal(MACHINE_CAP[type],3);
  while(kitchen.stations.filter(m=>(m.type??m.id)===type).length<3)assert.equal(purchaseMachine(kitchen,wallet,'machine:new:'+type,[]).ok,true);
  assert.equal(machineCatalogue(kitchen,null,0,[]).some(i=>i.id==='machine:new:'+type),false,'no fourth one on sale');
  assert.equal(purchaseMachine(kitchen,wallet,'machine:new:'+type,[]).ok,false);
 }
 assert.ok(machineCatalogue(kitchen,null,0,[]).some(i=>i.id==='machine:new:cups'),'cup holders have no cap');
});
