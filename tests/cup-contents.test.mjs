import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../dist/vendor/three.module.js';
import {visibleCup,createCupContents,cupLayers} from '../dist/cup-contents.js';
import {renderMachineContents} from '../dist/machine-render.js';
import {createMachine,migrateMachines,machineView} from '../dist/machines.js';
import {initialStations,interactCup,tickCoffee} from '../dist/stations.js';
import {tickAutoMatcha,prepareMatcha,addMatchaMilk} from '../dist/matcha.js';
import {RECIPES,canAddIngredient,addIngredient} from '../dist/recipes.js';
import {cupVisualKey} from '../dist/network-performance.js';

for(const type of ['coffee','matcha'])for(const level of [1,2])test(type+' level '+level+' preserves all input ingredients until the addition is ready',()=>{
 for(const input of ['clean',...Object.keys(RECIPES),'coffee+matcha','cold:latte','cold:matcha-latte']){
  if(!canAddIngredient(input,type))continue;
  const k=initialStations();migrateMachines(k);const m=createMachine(type,'test',{counter:'counter-2',level});k.stations.push(m);const v=machineView(k,'test');k.held=input;interactCup(v,'counter-2');const p=m.slots[0].production;
  assert.equal(p.inputCup,input);assert.equal(visibleCup(type,p),input);
  const calls=[];renderMachineContents({kitchen:{stations:[m]},models:new Map([['test',new THREE.Group()]]),art:{cup:(dirty,filled,kind)=>{calls.push({dirty,filled,kind});return new THREE.Group()}},milkJug:()=>new THREE.Group(),items:[]});
  assert.deepEqual(calls,[{dirty:false,filled:input!=='clean',kind:input}]);
  if(type==='coffee'){p.manual=false;tickCoffee(v,3)}else if(level===2)tickAutoMatcha(v,4);else{prepareMatcha(v,'scoop');prepareMatcha(v,'water');for(let i=0;i<15;i++)prepareMatcha(v,'whisk',.08);prepareMatcha(v,'pour')}
  assert.equal(visibleCup(type,p),addIngredient(input,type));assert.equal(p.inputCup,input);
 }
});
test('milk added during matcha prep is visible without showing unpoured matcha',()=>{
 const state={held:'milk',matcha:{inputCup:'coffee',drink:'coffee+matcha',step:0,progress:0,ready:false}};
 assert.equal(addMatchaMilk(state),true);assert.equal(visibleCup('matcha',state.matcha),'coffee');tickAutoMatcha(state,3);assert.equal(visibleCup('matcha',state.matcha),'latte');state.matcha.poured=true;assert.equal(visibleCup('matcha',state.matcha),'dirty-matcha-latte');
 const empty={held:'milk',matcha:{inputCup:'clean',drink:'matcha',step:0,progress:0,ready:false}};addMatchaMilk(empty);assert.equal(visibleCup('matcha',empty.matcha),'clean');tickAutoMatcha(empty,3);assert.equal(visibleCup('matcha',empty.matcha),'milk');assert.equal(cupLayers('milk')[0].color,'#f5e9cb');
});
test('shared 3D contents retain coffee, milk, matcha and ice and reuse unchanged meshes',()=>{
 const g=createCupContents(THREE);g.setCup('dirty-iced-matcha-latte');const colors=g.children.map(m=>m.material.color.getHexString());for(const color of ['58301c','f5e9cb','90b34d','d4edf1'])assert.ok(colors.includes(color));assert.equal(g.children.filter(m=>m.userData.ice).length,3);assert.equal(g.children.filter(m=>m.userData.straw).length,1);
 const first=g.children[0];g.setCup('dirty-iced-matcha-latte');assert.equal(g.children[0],first);g.setCup('latte');assert.equal(g.children.some(m=>m.userData.ice),false);g.setCup('clean');assert.equal(g.visible,false);assert.equal(g.children.length,0);
});
test('cup mesh invalidation follows input contents even before production finishes',()=>{
 const k=initialStations();migrateMachines(k);k.brew={inputCup:'matcha',drink:'dirty-matcha-latte',remaining:2.5,manual:true};const before=cupVisualKey(k);k.brew.inputCup='matcha-latte';assert.notEqual(cupVisualKey(k),before);
});
