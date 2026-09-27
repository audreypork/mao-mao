import test from 'node:test';
import assert from 'node:assert/strict';
import {createEmotes} from '../dist/emotes.js';
const vector=()=>({x:0,y:0,z:0,set(x,y,z){Object.assign(this,{x,y,z})}});
const rig=()=>({body:{position:vector(),rotation:vector()},head:{rotation:vector()},limbs:Object.fromEntries(['leftArm','rightArm','leftLeg','rightLeg'].map(k=>[k,{rotation:vector()}])),setExpression(value){this.expression=value}});
test('each emote reproduces its pose remotely and cancels without leaving a stuck pose',()=>{
 for(const kind of ['cheer','flop','wink']){
  const a=rig(),b=rig(),local=createEmotes(a),remote=createEmotes(b);
  local.start(kind);local.update(.9);remote.sync(JSON.parse(JSON.stringify(local.snapshot)));remote.update(0);
  assert.deepEqual(remote.snapshot,local.snapshot);assert.equal(b.expression,a.expression);assert.equal(b.body.rotation.x,a.body.rotation.x);assert.equal(b.limbs.leftArm.rotation.z,a.limbs.leftArm.rotation.z);
  local.cancel();remote.sync(local.snapshot);assert.equal(remote.active,false);assert.equal(b.body.rotation.x,0);assert.equal(b.head.rotation.z,0);
 }
});
test('remote playback completes naturally and rejects invalid poses',()=>{
 const remote=createEmotes(rig());remote.sync({kind:'flop',elapsed:3.9});remote.update(.2);assert.equal(remote.active,false);
 for(const pose of [{kind:'invalid',elapsed:0},{kind:'wink',elapsed:NaN},{kind:'cheer',elapsed:-1},{kind:'wink',elapsed:4}]){remote.sync(pose);assert.equal(remote.active,false)}
});

test('repeated and different emotes cannot interrupt or extend an active animation',()=>{
 for(const kind of ['cheer','flop','wink']){
  const local=createEmotes(rig()),remote=createEmotes(rig());
  assert.equal(local.start(kind),true);local.update(.9);
  const original=local.snapshot;
  for(let i=0;i<10;i++)for(const next of ['cheer','flop','wink']){
   assert.equal(local.start(next),false);assert.deepEqual(local.snapshot,original);
  }
  remote.sync(local.snapshot);assert.deepEqual(remote.snapshot,original);
  local.update((kind==='flop'?4:3)-.9);
  assert.equal(local.active,false);assert.equal(local.start('wink'),true);
  assert.deepEqual(local.snapshot,{kind:'wink',elapsed:0});
 }
});
