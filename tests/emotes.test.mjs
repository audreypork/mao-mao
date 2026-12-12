import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {createEmotes} from '../dist/emotes.js';
const vector=()=>({x:0,y:0,z:0,set(x,y,z){Object.assign(this,{x,y,z})}});
const rig=()=>({body:{position:vector(),rotation:vector()},head:{rotation:vector()},limbs:Object.fromEntries(['leftArm','rightArm','leftLeg','rightLeg'].map(k=>[k,{rotation:vector()}])),setExpression(value){this.expression=value}});
test('first-person emotes reveal the cat and held cup, then restore the preferred view',()=>{
 const source=fs.readFileSync(new URL('../dist/game.js',import.meta.url),'utf8');
 for(const enabled of [true,false])for(const kind of ['cheer','flop','wink']){
  const emotes=createEmotes(rig()),parent=()=>({add(item){item.parent=this}});
  const eyeCamera={...parent(),position:vector(),rotation:vector(),updateMatrixWorld(){}},actor=parent();
  const cup={userData:{held:true},position:vector(),rotation:vector()};
  const context=vm.createContext({firstPerson:{enabled,yaw:.4,pitch:-.18},round:{phase:'playing'},edit:{active:false},emotes,mouseLook:{active:false},eyeCamera,overheadCamera:{},roomEnclosure:{},actor,shadow:{},document:{body:{classList:{toggle(){}}}},player:{x:1,z:2},cupModels:[cup],timeOfDay:{animating:false,target:'day'}});
  vm.runInContext(source.slice(source.indexOf('function inFirstPerson()'),source.indexOf('const view=')),context);
  const update=()=>vm.runInContext('updateViewMode()',context);
  update();emotes.start(kind);emotes.update(.9);update();
  assert.equal(context.actor.visible,true);assert.equal(context.camera,context.overheadCamera);assert.equal(cup.parent,actor);
  emotes.update(kind==='flop'?1.1:.6);update();
  assert.equal(context.actor.visible,!enabled);assert.equal(context.camera,enabled?eyeCamera:context.overheadCamera);assert.equal(cup.parent,enabled?eyeCamera:actor);
  assert.equal(context.firstPerson.enabled,enabled);assert.equal(context.firstPerson.yaw,.4);
 }
});
test('each emote reproduces its pose remotely and cancels without leaving a stuck pose',()=>{
 for(const kind of ['cheer','flop','wink']){
  const a=rig(),b=rig(),local=createEmotes(a),remote=createEmotes(b);
  local.start(kind);local.update(.9);remote.sync(JSON.parse(JSON.stringify(local.snapshot)));remote.update(0);
  assert.deepEqual(remote.snapshot,local.snapshot);assert.equal(b.expression,a.expression);assert.equal(b.body.rotation.x,a.body.rotation.x);assert.equal(b.limbs.leftArm.rotation.z,a.limbs.leftArm.rotation.z);
  local.cancel();remote.sync(local.snapshot);assert.equal(remote.active,false);assert.equal(b.body.rotation.x,0);assert.equal(b.head.rotation.z,0);
 }
});
test('remote playback completes naturally and rejects invalid poses',()=>{
 const remote=createEmotes(rig());remote.sync({kind:'flop',elapsed:1.9});assert.equal(remote.active,true);remote.update(.2);assert.equal(remote.active,false);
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
  local.update((kind==='flop'?2:1.5)-.9);
  assert.equal(local.active,false);assert.equal(local.start('wink'),true);
  assert.deepEqual(local.snapshot,{kind:'wink',elapsed:0});
 }
});

test('emotes finish at half their original duration locally and remotely',()=>{
 for(const kind of ['cheer','wink','flop']){
  const duration=kind==='flop'?2:1.5,local=createEmotes(rig()),remote=createEmotes(rig());
  local.start(kind);local.update(duration-.01);assert.equal(local.active,true);
  remote.sync(local.snapshot);assert.equal(remote.active,true);
  local.update(.02);remote.update(.02);
  assert.equal(local.active,false);assert.equal(remote.active,false);
  remote.sync({kind,elapsed:duration});assert.equal(remote.active,false);
 }
});

test('a waving cat turns to face the camera, wherever it was facing',()=>{
 const source=fs.readFileSync(new URL('../dist/game.js',import.meta.url),'utf8');
 const fn=source.slice(source.indexOf('function turnToCamera('),source.indexOf('function updatePlayer('));
 for(const [start,yaw] of [[Math.PI,0],[0,Math.PI*.75],[-2,2.5]]){
  const context=vm.createContext({Math,view:{yaw},player:{angle:start},actor:{rotation:{y:start}}});
  vm.runInContext(fn,context);for(let i=0;i<30;i++)vm.runInContext('turnToCamera(1/60)',context);
  const off=Math.atan2(Math.sin(yaw-context.player.angle),Math.cos(yaw-context.player.angle));
  assert.ok(Math.abs(off)<.02,`faces the camera (off by ${off})`);assert.equal(context.actor.rotation.y,context.player.angle);
 }
 assert.match(source,/if\(emotes\.snapshot\?\.kind==='cheer'\)turnToCamera\(dt\);/);
 assert.match(fs.readFileSync(new URL('../dist/cat-customisation.js',import.meta.url),'utf8'),/previewEmotes\.snapshot\?\.kind==='cheer'\)angle\+=/);
});
