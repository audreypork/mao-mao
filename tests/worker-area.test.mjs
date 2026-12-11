import test from 'node:test';
import assert from 'node:assert/strict';
import {areaTiles,squareWorkArea,inWorkArea,workerAreaSize,rollWorkerArea} from '../dist/staff-area.js';
import {recruitCandidates,staffMembers,staffWorkArea,staffPath,hireBarista,startStaffShift,tickStaff,staffWorldPositions} from '../dist/staff.js';
import {initialLayout,centerOf,tileAt} from '../dist/layout.js';
import {initialStations,tickCoffee} from '../dist/stations.js';
import {migrateMachines} from '../dist/machines.js';
import {moveCharacter,CAT_CLEARANCE,canPassActors} from '../dist/player-movement.js';
const round={phase:'finished',earned:105,shiftsCompleted:5};
function setup(){const k=initialStations();migrateMachines(k);return k}
test('work area rarity: 3×3 is the norm, bigger squares are rarer in the first shifts',()=>{
 const sweep=shifts=>{const counts={3:0,4:0,5:0};for(let i=0;i<10000;i++)counts[rollWorkerArea(()=>(i+.5)/10000,shifts)]++;return counts};
 assert.deepEqual(sweep(1),{3:9700,4:250,5:50});assert.deepEqual(sweep(3),{3:9700,4:250,5:50});
 assert.deepEqual(sweep(4),{3:9000,4:800,5:200});assert.deepEqual(sweep(),sweep(20));
 for(const workAreaSize of [null,undefined,8,NaN,'4'])assert.equal(workerAreaSize({workAreaSize}),3);
 const k=setup();k.staff={members:[{maxRadius:8}]};assert.equal(staffMembers(k)[0].workAreaSize,3);
});
test('each candidate rolls once and rare sizes survive hire, save, reload and reopen',()=>{
 const k=setup();let calls=0;const rolls=[.1,.96,.999],c=recruitCandidates(k,round,()=>rolls[calls++]);
 assert.deepEqual(c.map(p=>p.workAreaSize),[3,4,5]);
 const saved=JSON.parse(JSON.stringify(k));recruitCandidates(saved,round,()=>{throw Error('rerolled')});
 assert.equal(hireBarista(saved,round,100,c[2].candidateId).ok,true);assert.equal(staffMembers(saved)[0].workAreaSize,5);
});
test('overlay squares contain exactly 9, 16 or 25 unique tiles even at kitchen edges',()=>{
 for(const size of [3,4,5])for(const home of [{column:0,row:0},{column:5,row:4},{column:2,row:1}]){
  const area=squareWorkArea(home,size),tiles=areaTiles(area);assert.equal(tiles.length,size*size);
  assert.equal(new Set(tiles.map(p=>p.column+','+p.row)).size,size*size);assert.ok(tiles.every(p=>inWorkArea(area,p)));
 }
});
test('pathfinding and highlight share the exact same square and disallow outside detours',()=>{
 const k=setup(),layout=initialLayout();recruitCandidates(k,round,()=>.1);hireBarista(k,round,100);const p=staffMembers(k)[0],area=staffWorkArea(k,layout,p);
 assert.equal(area.size,3);assert.equal(staffPath(layout,centerOf(2,1),{column:4,row:1},area),null);
 const path=staffPath(layout,centerOf(2,1),{column:3,row:2},area);assert.ok(path);
 const barrier=[...layout,{id:'block',kind:'counter',column:2,row:1},{id:'block2',kind:'counter',column:2,row:2}];
 assert.equal(staffPath(barrier,centerOf(1,1),{column:3,row:1},area),null);
});
test('ordinary workers brew within 3×3, and relocation updates their displayed area',()=>{
 const k=setup(),layout=initialLayout();k.stations.find(m=>m.id==='cups').counter='counter-2';
 recruitCandidates(k,round,()=>.1);hireBarista(k,round,100);const p=staffMembers(k)[0];p.present=true;startStaffShift(k,{money:100},layout);
 const area=staffWorkArea(k,layout,p);for(let i=0;i<200;i++){tickStaff(k,{people:[{phase:'waiting',order:'coffee'}]},.1,[],null,layout);tickCoffee(k,.1)}
 assert.equal(k.brew.drink,'coffee');assert.deepEqual(p.workArea,area);
 assert.equal(staffWorldPositions(k,layout,true).length,1);p.present=false;assert.equal(staffWorldPositions(k,layout,true).length,1);
 k.stations.find(m=>m.type==='coffee').counter='counter-4';assert.notDeepEqual(staffWorkArea(k,layout,p),area);
});
test('players cannot walk, dash or take a network-sized step through any worker',()=>{
 const workers=[{x:0,z:0},{x:2,z:0}];for(const distance of [.1,1,8]){const result=moveCharacter({x:-1.3,z:0},distance,0,()=>true,workers);assert.ok(result.x<=-CAT_CLEARANCE+1e-8)}
 const slide=moveCharacter({x:-1.2,z:0},1,1,()=>true,workers);assert.ok(slide.z>.9);
 assert.equal(canPassActors({x:-2,z:0},{x:2,z:0},[{x:0,z:0}]),false);
 assert.equal(canPassActors({x:.4,z:0},{x:.9,z:0},[{x:0,z:0}]),true);
 assert.equal(canPassActors({x:.4,z:0},{x:-.9,z:0},[{x:0,z:0}]),false);
});
test('a reassigned worker can enter its new area without ever leaving after entering',()=>{
 const area=squareWorkArea({column:4,row:2},3),path=staffPath([],centerOf(0,2),{column:4,row:2},area);assert.ok(path);
 // Walk the route in small steps: once inside the area, it never leaves again.
 let entered=false;for(let i=1;i<path.length;i++)for(let t=0;t<=1;t+=.02){const x=path[i-1].x+(path[i].x-path[i-1].x)*t,z=path[i-1].z+(path[i].z-path[i-1].z)*t,inside=inWorkArea(area,tileAt(x,z));if(entered)assert.ok(inside,'left the area after entering');entered||=inside}
 assert.ok(entered);
});
