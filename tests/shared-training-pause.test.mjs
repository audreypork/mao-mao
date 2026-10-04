import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const source=fs.readFileSync(new URL('../dist/game.js',import.meta.url),'utf8');
function getFunction(name,end,context){vm.runInContext(source.slice(source.indexOf('function '+name+'('),source.indexOf(end,source.indexOf('function '+name+'('))),context)}
test('host pauses the entire simulation for either player’s onboarding',()=>{
 for(const trainer of ['host','guest']){
  const c=vm.createContext({round:{phase:'playing',remaining:50},stationCloseups:{onboarding:trainer==='host'},remoteLease:{onboarding:trainer==='guest'},multiplayer:{role:'host'},pauseMenu:null,phone:null});
  getFunction('onboardingPaused','function updateRoundUI',c);
  getFunction('tickWorld','// Rearranging',c);
  // No machine or customer tick should be reached while training is active.
  vm.runInContext('tickWorld(20)',c);assert.equal(c.round.remaining,50);
 }
});
test('waiting player cannot move or interact while their friend trains',()=>{
 const c=vm.createContext({onboardingPaused:()=>true,remotePlayer:{moving:true},correctRemotePosition(){c.corrected=true}});
 getFunction('performAction',"window.addEventListener('keydown'",c);
 getFunction('acceptRemotePose','function acceptRemoteAction',c);
 getFunction('acceptRemoteAction','function acceptRemoteStation',c);
 vm.runInContext('performAction();acceptRemoteAction({});acceptRemotePose({})',c);
 assert.equal(c.remotePlayer.moving,false);assert.equal(c.corrected,true);
});
test('training controls stay open, while a waiting player leaves their ordinary station',()=>{
 for(const onboarding of [true,false]){
  let closes=0,clears=0;
  const c=vm.createContext({onboardingPaused:()=>true,trainingPauseActive:false,clearInput(){clears++},stationCloseups:{active:true,onboarding,close(){closes++}}});
  getFunction('syncTrainingPause','function frame',c);
  vm.runInContext('syncTrainingPause();syncTrainingPause()',c);
  assert.equal(clears,1);assert.equal(closes,onboarding?0:1);
 }
});
