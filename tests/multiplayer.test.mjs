import test from 'node:test';
import assert from 'node:assert/strict';
import {stationKey,stationPatch,applyStationPatch,validPose,validCode,makeLease,acceptsLease} from '../dist/multiplayer-state.js';
import {useStation} from '../dist/station-actions.js';
import {initialStations,tickCoffee} from '../dist/stations.js';
import {initialCustomers,tickCustomers} from '../dist/customers.js';
const kitchen=()=>({...initialStations(),upgrades:{coffee:0,sink:0,cups:3}});
test('sequential host transactions cannot duplicate the last clean cup',()=>{
 const state=kitchen(),holder=state.stations.find(s=>s.id==='cups');holder.cups=1;
 useStation(state,{id:holder.counter,kind:'counter'});assert.equal(state.held,'clean');
 state.held=null;useStation(state,{id:holder.counter,kind:'counter'});assert.equal(state.held,null);assert.equal(holder.cups,0);
});
test('a remote station patch cannot overwrite other stations, shared wallet or inventory',()=>{
 const state=kitchen();state.brew={manual:false,remaining:1};state.sinkCup='dirty';
 assert.equal(applyStationPatch(state,'sink',{sinkCup:'clean',washRemaining:2,money:999,held:'coffee',brew:null,stations:[]}),true);
 assert.equal(state.sinkCup,'clean');assert.deepEqual(state.brew,{manual:false,remaining:1});assert.equal(state.money,undefined);assert.equal(state.held,null);assert.equal(state.stations.length,3);
 assert.equal(applyStationPatch(state,'sink',{washRemaining:Infinity}),false);
});
test('lease tokens reject work from an old round or expired visit; milk shares the coffee lock',()=>{
 const lease=makeLease('milk',3);assert.equal(stationKey('milk'),'coffee');
 assert.equal(acceptsLease(lease,{token:lease.token,round:3},3),true);
 assert.equal(acceptsLease(lease,{token:'wrong',round:3},3),false);
 assert.equal(acceptsLease(lease,{token:lease.token,round:3},4),false);
 assert.equal(acceptsLease(null,{token:lease.token,round:3},3),false);
});
test('manual coffee transfers back to host extraction, another player serves it once',()=>{
 const state=kitchen();state.held='clean';assert.equal(useStation(state,{id:'counter-1',kind:'counter'}),null);assert.equal(useStation(state,{id:'counter-1',kind:'counter'}),'coffee');
 const remote=structuredClone(state);remote.brew.manual=false;remote.brew.prep=5;
 applyStationPatch(state,'coffee',stationPatch(remote,'coffee'));tickCoffee(state,2.5);
 useStation(state,{id:'counter-1',kind:'counter'});assert.equal(state.held,'coffee');assert.equal(state.brew,null);
 useStation(state,{id:'order-counter',kind:'order-counter'});assert.equal(state.held,null);
 const customers=initialCustomers();customers.people[0].phase='waiting';tickCustomers(customers,state,.1);const earned=customers.money;assert.equal(earned,6);tickCustomers(customers,state,.1);assert.equal(customers.money,earned);
});
test('unfinished washing transfers without being reset; codes and positions are bounded',()=>{
 const state=kitchen();state.sinkCup='dirty';const remote=structuredClone(state);remote.washRemaining=1.2;remote.washDetail={soaped:true,marks:Array(6).fill(.5),rinse:0};
 applyStationPatch(state,'sink',stationPatch(remote,'sink'));assert.equal(state.washRemaining,1.2);assert.equal(state.washDetail.soaped,true);
 const keyed=kitchen();keyed.sinkCup='dirty';const remoteKeys=structuredClone(keyed);remoteKeys.washDetail={soaped:true,marks:[0,0,0,1,1,1,1,1],keys:['up','down','left','right','up','up','down','left'],rinse:0};
 applyStationPatch(keyed,'sink',stationPatch(remoteKeys,'sink'));assert.deepEqual(keyed.washDetail.keys,remoteKeys.washDetail.keys);
 assert.equal(validCode('CATCAFE'),true);assert.equal(validCode(''),false);assert.equal(validCode('<script>'),false);
 assert.equal(validPose({x:0,z:1,angle:2}),true);assert.equal(validPose({x:NaN,z:1,angle:2}),false);
});
