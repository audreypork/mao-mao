import test from 'node:test';
import assert from 'node:assert/strict';
import {customerRoute,avoidCustomers} from '../dist/customer-paths.js';
import {CUSTOMER_LANE_X,CHARACTER_RADIUS,LEFT_WALL_X} from '../dist/counter-dimensions.js';

const ctx={laneX:CUSTOMER_LANE_X,sipSpot:i=>[-6.65,-1.8+i*.95]};
// Plays a few rats through scripted phases and returns the closest any two visible rats got.
function closest(script,seconds=2.2){
 const offsets=script.map(()=>[0,0]);let min=Infinity,maxX=-Infinity;
 // settle into the opening frame first, as if the scene had already been running
 for(let f=0;f<120;f++)avoidCustomers(script.map((s,i)=>{const p=s(0);return p?customerRoute(p,i,ctx):null}),offsets,1/60,CUSTOMER_LANE_X);
 for(let t=0;t<=seconds;t+=1/60){
  const routes=script.map((s,i)=>{const p=s(t);return p?customerRoute(p,i,ctx):null});
  const spots=avoidCustomers(routes,offsets,1/60,CUSTOMER_LANE_X);
  for(let a=0;a<spots.length;a++)if(spots[a]){maxX=Math.max(maxX,spots[a][0]);for(let b=a+1;b<spots.length;b++)if(spots[b])min=Math.min(min,Math.hypot(spots[a][0]-spots[b][0],spots[a][1]-spots[b][1]))}
 }
 return{min,maxX};
}
const touch=2*CHARACTER_RADIUS;

test('a new rat walking in never walks through an angry rat walking out',()=>{
 const {min}=closest([t=>({phase:'angry',elapsed:t}),t=>({phase:'arriving',elapsed:t})]);
 assert.ok(min>=touch,`rats got ${min.toFixed(2)} apart`);
});
test('a new rat walks around a rat handing its mug back at the hatch',()=>{
 const {min}=closest([t=>({phase:'returning',elapsed:5+t}),t=>({phase:'arriving',elapsed:t})]);
 assert.ok(min>=touch,`rats got ${min.toFixed(2)} apart`);
});
test('a rat leaving after handing its mug back never meets the rat walking in',()=>{
 const {min}=closest([t=>({phase:'leaving',elapsed:t}),t=>({phase:'arriving',elapsed:t})]);
 assert.ok(min>=touch,`rats got ${min.toFixed(2)} apart`);
});
test('rats waiting to hand back mugs line up instead of stacking',()=>{
 const {min}=closest([t=>({phase:'returning',elapsed:t}),t=>({phase:'returning',elapsed:t+1.5}),t=>({phase:'returning',elapsed:5})],3);
 assert.ok(min>=touch,`rats got ${min.toFixed(2)} apart`);
});
test('leaving rats exit clear of the next customer waiting at the start spot',()=>{
 const {min}=closest([t=>({phase:'leaving',elapsed:t}),()=>({phase:'queued',elapsed:0})]);
 assert.ok(min>=touch,`rats got ${min.toFixed(2)} apart`);
});
test('side-stepping never pushes a rat into the café wall',()=>{
 const {maxX}=closest([t=>({phase:'returning',elapsed:5+t}),t=>({phase:'arriving',elapsed:t}),t=>({phase:'angry',elapsed:t})]);
 assert.ok(maxX+CHARACTER_RADIUS<LEFT_WALL_X-.62/2);
});
test('a rat walking to its seat goes around rats already drinking',()=>{
 const {min}=closest([t=>({phase:'walking',elapsed:t}),()=>({phase:'drinking',elapsed:0}),t=>({phase:'returning',elapsed:t+.5}),t=>({phase:'arriving',elapsed:t})],1.4);
 assert.ok(min>=touch,`rats got ${min.toFixed(2)} apart`);
});
