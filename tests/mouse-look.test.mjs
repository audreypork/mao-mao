import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

function controls(requestPointerLock){
 const events={},classes=new Set();
 const canvas={requestPointerLock,classList:{add:x=>classes.add(x),remove:x=>classes.delete(x)},addEventListener:(name,fn)=>events[name]=fn};
 const document={hidden:false,pointerLockElement:null,addEventListener:(name,fn)=>events[name]=fn,exitPointerLock(){this.pointerLockElement=null}};
 const context=vm.createContext({canvas,document,performance:{now:()=>1000},multiplayer:null,inFirstPerson:()=>true,stationCloseups:{active:false},catCustomisation:null,phone:null,shop:null,firstPerson:{yaw:0,pitch:0},player:{},THREE:{MathUtils:{clamp:(n,a,b)=>Math.max(a,Math.min(b,n))}},emotes:null,clearInput:()=>{},drag:null});
 const source=fs.readFileSync(new URL('../dist/game.js',import.meta.url),'utf8');
 vm.runInContext(source.slice(source.indexOf('let lastLookEscape='),source.indexOf("window.addEventListener('keydown',e=>{if(e.key==='Escape')")),context);
 return{canvas,document,events,classes,context,run:code=>vm.runInContext(code,context),move:x=>events.mousemove({target:canvas,clientX:x,clientY:100,movementX:10,movementY:0})};
}
test('uncaptured mouse movement turns without dragging, stays visible and safely re-enters',()=>{
 const c=controls();c.run('captureMouseLook()');c.move(100);c.move(120);
 assert.equal(c.context.firstPerson.yaw,-.05);assert.equal(c.classes.has('mouse-look'),false);
 c.events.mouseleave();c.move(500);assert.equal(c.context.firstPerson.yaw,-.05);
 c.move(520);assert.equal(c.context.firstPerson.yaw,-.1);
 c.run('releaseMouseLook()');c.move(600);assert.equal(c.context.firstPerson.yaw,-.1);
});
test('rejected pointer capture retains mouse-look without hiding the cursor',async()=>{
 const c=controls(()=>Promise.reject(new Error('unavailable')));c.run('captureMouseLook()');await new Promise(resolve=>setImmediate(resolve));
 c.events.pointerlockerror();c.move(100);c.move(120);assert.equal(c.context.firstPerson.yaw,-.05);assert.equal(c.classes.has('mouse-look'),false);
});
test('successful pointer capture uses relative movement and release stops turning',()=>{
 const c=controls(()=>{});c.run('captureMouseLook()');c.document.pointerLockElement=c.canvas;c.events.pointerlockchange();
 assert.equal(c.classes.has('mouse-look'),true);c.move(100);assert.equal(c.context.firstPerson.yaw,-.025);
 c.document.pointerLockElement=null;c.events.pointerlockchange();c.move(200);assert.equal(c.context.firstPerson.yaw,-.025);assert.equal(c.classes.has('mouse-look'),false);
});
