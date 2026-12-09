import test from 'node:test';
import assert from 'node:assert/strict';
import {initialLayout,rotatePiece,pieceFront} from '../dist/layout.js';
import {initialStations,moveStation,rotateCounterContents,snapStationsToCounters,stationFront} from '../dist/stations.js';
import {staffWorkArea,staffPosition} from '../dist/staff.js';

test('a station placed on a counter snaps to face that counter front',()=>{
 const layout=initialLayout(),kitchen=initialStations();
 layout.find(p=>p.id==='counter-2').rotation=3;
 assert.equal(moveStation(kitchen,layout,'coffee','counter-2'),true);
 assert.equal(kitchen.stations.find(s=>s.id==='coffee').rotation,3);
});
test('turning a counter turns the station on it, so they keep the same front',()=>{
 const layout=initialLayout(),kitchen=initialStations();
 for(let turn=0;turn<4;turn++){
  assert.equal(rotatePiece(layout,'counter-1').ok,true);rotateCounterContents(kitchen,'counter-1',1);
  assert.equal(kitchen.stations.find(s=>s.id==='coffee').rotation,layout.find(p=>p.id==='counter-1').rotation);
 }
});
test('old saves with hand-turned stations snap back to their counter front',()=>{
 const layout=initialLayout(),kitchen=initialStations();
 kitchen.stations.find(s=>s.id==='sink').rotation=2;kitchen.stations.find(s=>s.id==='cups').rotation=1;
 assert.equal(snapStationsToCounters(kitchen,layout),true);
 for(const s of kitchen.stations)assert.equal(s.rotation,layout.find(p=>p.id===s.counter).rotation,s.id);
 assert.equal(snapStationsToCounters(kitchen,layout),false,'already snapped');
});
test('stations waiting in the inventory keep their rotation until placed',()=>{
 const layout=initialLayout({unplaced:true}),kitchen=initialStations({unplaced:true});
 kitchen.stations[0].rotation=2;snapStationsToCounters(kitchen,layout);assert.equal(kitchen.stations[0].rotation,2);
});
test('every station reports the proper front tile for staff to stand on',()=>{
 const layout=initialLayout(),kitchen=initialStations(),counter=layout.find(p=>p.id==='counter-1');
 assert.deepEqual(stationFront(kitchen,layout,'coffee'),{counter:'counter-1',column:counter.column,row:counter.row+1,direction:[0,1],rotation:0});
 counter.rotation=1;assert.deepEqual(pieceFront(counter),{column:counter.column+1,row:counter.row,direction:[1,0],rotation:1});
 assert.equal(stationFront(kitchen,layout,'nope'),null);
});
test('staff work at the counter front even if a station rotation is stale',()=>{
 const layout=initialLayout(),kitchen={...initialStations(),staff:[]};
 const coffee=kitchen.stations.find(s=>s.id==='coffee');coffee.rotation=2;
 const counter=layout.find(p=>p.id==='counter-1'),person={id:'dog',role:'barista',machineId:'coffee',onDuty:true};
 const at=staffPosition(kitchen,layout,person);
 assert.deepEqual({column:at.column,row:at.row},{column:counter.column,row:counter.row+1});
 const area=staffWorkArea(kitchen,layout,person);assert.ok(area,'has a work area');
});
