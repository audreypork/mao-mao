import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const source=fs.readFileSync(new URL('../dist/game.js',import.meta.url),'utf8');
test('paused world returns before advancing customers, stations, or the round on either clock',()=>{
 const context=vm.createContext({pauseMenu:{active:true}});
 vm.runInContext(source.slice(source.indexOf('function tickWorld(dt)'),source.indexOf('// Rearranging onto')),context);
 assert.doesNotThrow(()=>vm.runInContext('tickWorld(5)',context));
});
test('paused frames clear touch controls, silence activity, and reset elapsed time without simulating',()=>{
 const calls=[];const context=vm.createContext({pauseMenu:{active:true},last:0,touchControls:{update:value=>calls.push(['touch',value])},cafeAudio:{update:(...args)=>calls.push(['audio',args.at(-1)])},countertops:{},customers:{},requestAnimationFrame:()=>calls.push(['frame'])});
 vm.runInContext(source.slice(source.indexOf('function frame(now)'),source.indexOf('// Agent tools')),context);
 vm.runInContext('frame(8000)',context);
 assert.equal(context.last,8000);assert.deepEqual(calls.slice(-3),[['touch',false],['audio',true],['frame']]);
});
