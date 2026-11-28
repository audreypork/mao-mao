import test from 'node:test';
import assert from 'node:assert/strict';
import {moveCharacter,findPlayerSpawn,CAT_CLEARANCE} from '../dist/player-movement.js';
const free=()=>true;
test('head-on movement stops before the other cat, even across a large network step',()=>{
 const p=moveCharacter({x:-2,z:0},4,0,free,{x:0,z:0});
 assert.ok(p.x<=-CAT_CLEARANCE);assert.ok(p.x>-CAT_CLEARANCE-.07);
});
test('cats can slide past each other without overlapping',()=>{
 const p=moveCharacter({x:-CAT_CLEARANCE-.08,z:0},1,1,free,{x:0,z:0});
 assert.ok(p.z>.9);assert.ok(Math.hypot(p.x,p.z)>=CAT_CLEARANCE);
});
test('simultaneous opposing inputs remain separated when resolved by the host',()=>{
 let a={x:-1,z:0},b={x:1,z:0};
 for(let i=0;i<50;i++){a=moveCharacter(a,.088,0,free,b);b=moveCharacter(b,-.088,0,free,a);assert.ok(Math.hypot(a.x-b.x,a.z-b.z)>=CAT_CLEARANCE)}
});
test('furniture still blocks movement and cats may separate after network overlap',()=>{
 const p=moveCharacter({x:0,z:0},3,1,(x)=>x<.5);assert.ok(p.x<.5);assert.ok(p.z>.99);
 const apart=moveCharacter({x:.4,z:0},.5,0,free,{x:0,z:0});assert.ok(apart.x>.89);
 const inward=moveCharacter({x:.4,z:0},-.2,0,free,{x:0,z:0});assert.equal(inward.x,.4);
});
test('joining chooses a free tile away from the host',()=>{
 const p=findPlayerSpawn({x:0,z:0},{x:0,z:0},p=>p!==1,[{x:1,z:0},{x:2,z:0},{x:3,z:0}]);assert.deepEqual(p,{x:2,z:0});
});
