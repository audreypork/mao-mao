import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
function opening(resume){
 const nodes=new Map(),timers=[];
 function node(id){if(!nodes.has(id))nodes.set(id,{hidden:false,disabled:true,classes:new Set(),classList:{add(name){nodes.get(id).classes.add(name)},remove(name){nodes.get(id).classes.delete(name)}},setAttribute(){},after(){},append(){},addEventListener(){},showModal(){},close(){this.closed=true},focus(){this.focused=true}});return nodes.get(id)}
 const window={};let launches=0;
 const context=vm.createContext({window,document:{getElementById:node,createElement:()=>node('new'+nodes.size)},performance:{now:()=>0},setTimeout:fn=>timers.push(fn)});
 const source=fs.readFileSync(new URL('../dist/opening-screen.js',import.meta.url),'utf8');
 vm.runInContext(source.slice(0,source.indexOf("import('./game.js")),context);
 window.maoOpening.resume=resume;window.maoOpening.onPlay=()=>launches++;window.maoOpening.hasSaves=()=>true;
 window.maoOpening.ready();
 return{node,window,get launches(){return launches},timers};
}
test('saved game goes directly from loader to game without revealing or focusing the menu',()=>{
 const screen=opening(true);
 assert.equal(screen.launches,1);assert.equal(screen.node('loading').hidden,true);
 assert.equal(screen.node('loading').classes.has('is-loaded'),false);
 assert.equal(screen.node('openingPlay').focused,undefined);
 assert.equal(screen.timers.length,0);
});
test('finished loading waits for one click, then presents the main menu',()=>{
 const screen=opening(false);
 assert.equal(screen.launches,0);
 assert.equal(screen.node('loading').classes.has('is-loaded'),false);
 assert.equal(screen.node('loading').classes.has('is-ready'),true);
 assert.equal(screen.node('openingPrompt').hidden,false);
 assert.equal(screen.node('openingPlay').focused,undefined);
 screen.window.maoOpening.enterMenu();
 assert.equal(screen.node('loading').classes.has('is-loaded'),true);
 assert.equal(screen.node('openingPrompt').hidden,true);
 assert.equal(screen.node('openingPlay').focused,true);
 assert.equal(screen.node('openingPlay').disabled,false);
 assert.equal(screen.timers.length,0);
 assert.equal(screen.launches,0);
});
