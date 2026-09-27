import test from 'node:test';
import assert from 'node:assert/strict';
import {useStation} from '../dist/station-actions.js';
import {initialStations,tickCoffee} from '../dist/stations.js';
import {prepareMatcha} from '../dist/matcha.js';
const target=id=>({id,kind:'counter'});
test('manual and automatic espresso require a separate start press',()=>{
 for(const coffee of [0,1]){
  const s={...initialStations(),upgrades:{coffee,sink:0},held:'clean'};
  assert.equal(useStation(s,target('counter-1')),null);assert.equal(s.held,null);
  tickCoffee(s,10);assert.equal(s.brew.remaining,2.5);
  assert.equal(useStation(s,target('counter-1')),coffee?null:'coffee');
  assert.equal(s.brew.waiting,false);
  if(!coffee){s.brew.manual=false;s.brew.prep=5}
  tickCoffee(s,2.5);assert.equal(s.held,null);
  useStation(s,target('counter-1'));assert.equal(s.held,'coffee');assert.equal(s.brew,null);
 }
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
