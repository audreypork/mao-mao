import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const source=fs.readFileSync(new URL('../dist/game.js',import.meta.url),'utf8');
test('shared upgrades dismiss the local phone on host and guest',()=>{
 for(const role of ['host','guest']){
  const phone={active:true,close(){this.active=false}},shop={active:false,open(){this.active=true},close(){this.active=false},setTab(){},setVote(){}};
  const context=vm.createContext({phone,shop,planning:{},syncingPlanning:false,lastPlanningRevision:0,catCustomisation:null,round:{number:2},setArrange(){},clearInput(){},document:{body:{classList:{add(){}}}},refreshPlanning(){},voteLooks(){return{}}});
  const name=role==='host'?'function setSharedShop(':'function applyPlanning(';
  const end=role==='host'?'function planningCommand(':"$('openShop').onclick";
  vm.runInContext(source.slice(source.indexOf(name),source.indexOf(end)),context);
  vm.runInContext(role==='host'?'setSharedShop(true)':"applyPlanning({open:true,revision:1,tab:'Stations'})",context);
  assert.equal(phone.active,false);assert.equal(shop.active,true);
 }
});
