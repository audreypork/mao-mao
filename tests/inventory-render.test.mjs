import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const source=fs.readFileSync(new URL('../dist/game.js',import.meta.url),'utf8');
test('inventory resizing keeps the previous image until the next draw',()=>{
 const events=[];
 const rect={width:900,height:600};
 const context=vm.createContext({
  canvas:{getBoundingClientRect:()=>rect},viewport:{width:900,height:600},
  overheadCamera:{updateProjectionMatrix(){}},eyeCamera:{updateProjectionMatrix(){}},
  upgrades:{},view:{target:{},zoom:1},updateCamera(){},scene:{},camera:{},vibe:{render:()=>events.push(['draw'])},
  renderer:{setSize:(w,h)=>events.push(['clear',w,h]),render:()=>events.push(['draw'])},
  window:{addEventListener(){}},
 });
 vm.runInContext(source.slice(source.indexOf('let rendererSizePending=true;'),source.indexOf('new ResizeObserver(resize)')),context);
 vm.runInContext('renderScene()',context);
 events.length=0;
 // A ResizeObserver notification arrives after drawing and before paint.
 rect.width=780;
 vm.runInContext('resize()',context);
 assert.deepEqual(events,[],'the observer must leave the current image intact');
 vm.runInContext('renderScene()',context);
 assert.deepEqual(events,[['clear',780,600],['draw']]);
 events.length=0;
 vm.runInContext('resize();renderScene()',context);
 assert.deepEqual(events,[['draw']],'unchanged dimensions must not reset the buffer');
});
