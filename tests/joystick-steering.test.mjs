import test from 'node:test';
import assert from 'node:assert/strict';
import {steerJoystick} from '../dist/joystick-steering.js';
const close=(a,b)=>assert.ok(Math.abs(a-b)<.001,`${a} != ${b}`);
test('forward, sideways and backward joystick input steer toward travel',()=>{
 for(const [x,y,target] of [[0,-1,0],[1,0,-Math.PI/2],[-1,0,Math.PI/2],[0,1,-Math.PI]]){
  let yaw=0,result;for(let i=0;i<120;i++){result=steerJoystick(x,y,0,yaw,1/60);yaw=result.yaw}
  close(Math.sin(yaw),Math.sin(target));close(Math.cos(yaw),Math.cos(target));
  close(result.dx,x);close(result.dz,y);
 }
});
test('holding sideways has a fixed destination instead of continuously spinning',()=>{
 let yaw=.7;
 for(let i=0;i<600;i++){const r=steerJoystick(1,0,.7,yaw,1/60);yaw=r.yaw;close(r.dx,Math.cos(.7));close(r.dz,-Math.sin(.7))}
 close(yaw,.7-Math.PI/2);
});
test('release retains facing and the next forward gesture uses the new view',()=>{
 const yaw=-Math.PI/2;
 assert.deepEqual(steerJoystick(0,0,0,yaw,.1),{dx:0,dz:0,yaw});
 const r=steerJoystick(0,-1,yaw,yaw,.1);close(r.dx,1);close(r.dz,0);close(r.yaw,yaw);
});
test('steering respects analog speed and follows the shortest angular path',()=>{
 const small=steerJoystick(.2,0,0,0,.1);close(Math.hypot(small.dx,small.dz),.2);
 const diagonal=steerJoystick(1,-1,0,0,.1);close(Math.hypot(diagonal.dx,diagonal.dz),1);
 const r=steerJoystick(0,-1,-Math.PI+.05,Math.PI-.05,.1);
 assert.ok(r.yaw>Math.PI-.05);assert.ok(r.yaw<Math.PI+.05);
});
