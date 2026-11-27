import test from 'node:test';
import assert from 'node:assert/strict';
import {useStation} from '../dist/station-actions.js';
import {initialStations,interactCup,tickCoffee,tickAutoSink} from '../dist/stations.js';
import {prepareMatcha} from '../dist/matcha.js';
const target=id=>({id,kind:'counter'});
test('manual espresso still waits for a separate preparation press',()=>{
 const s={...initialStations(),upgrades:{coffee:0,sink:0},held:'clean'};
 assert.equal(useStation(s,target('counter-1')),null);assert.equal(s.held,null);
 tickCoffee(s,10);assert.equal(s.brew.remaining,2.5);
 assert.equal(useStation(s,target('counter-1')),'coffee');assert.equal(s.brew.waiting,false);
 s.brew.manual=false;s.brew.prep=5;
 tickCoffee(s,2.5);assert.equal(s.held,null);
 useStation(s,target('counter-1'));assert.equal(s.held,'coffee');assert.equal(s.brew,null);
});
test('automatic espresso starts on placement at every upgrade level',()=>{
 for(const coffee of [1,2,3,4,5]){
  const s={...initialStations(),upgrades:{coffee,sink:0},held:'clean'};
  assert.equal(useStation(s,target('counter-1')),null);assert.equal(s.held,null);
  assert.equal(s.brew.waiting,false);assert.equal(s.brew.manual,false);
  tickCoffee(s,1);assert.equal(s.brew.remaining,coffee>=3?.5:1.5);
  assert.equal(useStation(s,target('counter-1')),null);assert.equal(s.held,'clean');assert.equal(s.brew,null);useStation(s,target('counter-1'));tickCoffee(s,1);
  assert.equal(tickCoffee(s,1.5),true);assert.equal(s.held,null);
  useStation(s,target('counter-1'));assert.equal(s.held,'coffee');assert.equal(s.brew,null);
 }
});
test('automatic sink starts on placement without a second interaction',()=>{
 const s={...initialStations(),upgrades:{sink:1},held:'dirty'};
 assert.equal(useStation(s,target('counter-6')),null);assert.equal(s.held,null);
 tickAutoSink(s,1);assert.equal(s.washRemaining,1);assert.equal(s.sinkCup,'dirty');
 assert.equal(tickAutoSink(s,1),true);assert.equal(s.sinkCup,'clean');
 useStation(s,target('counter-6'));assert.equal(s.held,'clean');assert.equal(s.sinkCup,null);
});
test('matcha placement, preparation and collection are separate actions',()=>{
 const s={...initialStations(),upgrades:{},held:'clean'};s.stations.push({id:'matcha',counter:'counter-2'});
 assert.equal(useStation(s,target('counter-2')),null);assert.equal(s.held,null);
 assert.equal(useStation(s,target('counter-2')),'matcha');
 prepareMatcha(s,'scoop');prepareMatcha(s,'water');for(let i=0;i<20;i++)prepareMatcha(s,'whisk',.08);
 assert.equal(prepareMatcha(s,'pour'),true);assert.equal(s.held,null);assert.equal(s.matcha.poured,true);
 assert.equal(useStation(s,target('counter-2')),null);assert.equal(s.held,'matcha');assert.equal(s.matcha,null);
});
test('dropping a dirty cup does not open the manual sink',()=>{
 const s={...initialStations(),upgrades:{sink:0},held:'dirty'};
 assert.equal(useStation(s,target('counter-6')),null);assert.equal(s.sinkCup,'dirty');
 assert.equal(useStation(s,target('counter-6')),'sink');
});

test('direct cup placement initializes automatic brewing without a start action',()=>{
 const s={...initialStations(),upgrades:{coffee:1},held:'clean'};
 assert.equal(interactCup(s,'counter-1'),true);
 assert.equal(s.brew.waiting,false);assert.equal(s.brew.manual,false);
 tickCoffee(s,.1);assert.equal(s.brew.remaining,2.4);
});
test('an automatic brew with a leftover waiting flag starts on the next tick',()=>{
 const s={...initialStations(),upgrades:{coffee:1},held:'clean'};
 useStation(s,target('counter-1'));s.brew.waiting=true;
 tickCoffee(s,.1);assert.equal(s.brew.remaining,2.4);assert.equal(s.brew.waiting,false);
});

test('return counter gives back the newest cup first and preserves earlier cups',()=>{
 const s=initialStations();
 // Different cup contents make collection order observable.
 for(const cup of ['dirty','clean','coffee']){
  s.held=cup;useStation(s,target('return-counter'));assert.equal(s.held,null);
 }
 assert.deepEqual(s.returns,['dirty','clean','coffee']);
 s.held='matcha';useStation(s,target('return-counter'));
 assert.equal(s.held,'matcha');assert.equal(s.returns.length,3);
 s.held=null;
 for(const cup of ['coffee','clean','dirty']){
  useStation(s,target('return-counter'));assert.equal(s.held,cup);s.held=null;
 }
 assert.deepEqual(s.returns,[]);
 useStation(s,target('return-counter'));assert.equal(s.held,null);
});
