import test from 'node:test';
import assert from 'node:assert/strict';
import {createFrameGate,createRouteCache} from '../dist/performance-budget.js';
test('60 FPS gate caps high-refresh screens without losing elapsed simulation time',()=>{
 for(const hz of [60,120,144,240]){
  const due=createFrameGate();let count=0,elapsed=0,last=0;
  for(let i=0;i<=hz*10;i++){const now=i*1000/hz;if(due(now)){count++;elapsed+=now-last;last=now}}
  assert.ok(count>=599&&count<=602,`${hz} Hz: ${count} frames`);assert.ok(elapsed>=9980);
 }
});
test('staff routes are reused at larger team sizes and invalidate for furniture changes',()=>{
 for(const workers of [2,8,16]){
  const cache=createRouteCache(),layout=[{id:'counter',column:0,row:0,kind:'counter'}];let searches=0;
  const lookup=i=>cache.get({column:i,row:1},{column:2,row:3},{size:3},()=>{searches++;return[{x:i,z:1},{x:2,z:3}]});
  for(let frame=0;frame<600;frame++){cache.prepare(layout,20,5);for(let i=0;i<workers;i++)lookup(i).shift()}
  assert.equal(searches,workers);assert.equal(lookup(0).length,2);
  layout[0].stored=true;cache.prepare(layout,20,5);lookup(0);assert.equal(searches,workers+1);
  cache.prepare(layout,21,5);lookup(0);assert.equal(searches,workers+2);
 }
});
test('unreachable routes are cached separately for each work area',()=>{
 const cache=createRouteCache();let searches=0;cache.prepare([],6,5);
 for(let i=0;i<60;i++)assert.equal(cache.get({column:0,row:0},{column:5,row:4},{size:3},()=>{searches++;return null}),null);
 assert.equal(searches,1);cache.get({column:0,row:0},{column:5,row:4},{size:5},()=>{searches++;return []});assert.equal(searches,2);
});
