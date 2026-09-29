import test from 'node:test';
import assert from 'node:assert/strict';
import {steerJoystick} from '../dist/joystick-steering.js';
const close=(a,b)=>assert.ok(Math.abs(a-b)<.00001,`${a} != ${b}`);
test('up and down move forward and backward without turning',()=>{
 const forward=steerJoystick(0,-1,.6,1/60),back=steerJoystick(0,1,.6,1/60);
 close(forward.yaw,.6);close(back.yaw,.6);close(forward.dx,-back.dx);close(forward.dz,-back.dz);
 close(Math.hypot(forward.dx,forward.dz),.65);
});
test('left and right turn slowly in place at a consistent rate',()=>{
 for(const fps of [30,60,120]){
  let yaw=0;for(let i=0;i<fps;i++){const r=steerJoystick(1,0,yaw,1/fps);yaw=r.yaw;close(r.dx,0);close(r.dz,0)}
  close(yaw,-1.05);
 }
 assert.ok(steerJoystick(-1,0,0,.04).yaw>0);
});
test('thumb jitter does not turn or move; small turns are gentler',()=>{
 assert.deepEqual(steerJoystick(.2,.15,1,.04),{dx:0,dz:0,yaw:1});
 assert.ok(Math.abs(steerJoystick(.4,0,0,.04).yaw)<Math.abs(steerJoystick(1,0,0,.04).yaw)*.1);
});
test('diagonal input moves in the new facing direction and release stops steering',()=>{
 const r=steerJoystick(.6,-.8,.5,.04);
 assert.ok(r.yaw<.5);close(Math.atan2(-r.dx,-r.dz),r.yaw);
 assert.deepEqual(steerJoystick(0,0,r.yaw,.04),{dx:0,dz:0,yaw:r.yaw});
});
