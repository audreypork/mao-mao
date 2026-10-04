import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

function controls(requestPointerLock){
 const events={},classes=new Set(),hint={hidden:true};
 const canvas={requestPointerLock,classList:{add:x=>classes.add(x),remove:x=>classes.delete(x)},addEventListener:(name,fn)=>events[name]=fn};
 const document={hidden:false,pointerLockElement:null,getElementById:()=>hint,addEventListener:(name,fn)=>events[name]=fn,exitPointerLock(){this.pointerLockElement=null}};
 const context=vm.createContext({pauseMenu:null,canvas,document,performance:{now:()=>1000},multiplayer:null,inFirstPerson:()=>true,stationCloseups:{active:false},catCustomisation:null,phone:null,shop:null,firstPerson:{yaw:0,pitch:0},player:{},THREE:{MathUtils:{clamp:(n,a,b)=>Math.max(a,Math.min(b,n))}},emotes:null,clearInput:()=>{},drag:null});
 const source=fs.readFileSync(new URL('../dist/game.js',import.meta.url),'utf8');
 vm.runInContext(source.slice(source.indexOf('let lastLookEscape='),source.indexOf("window.addEventListener('keydown',e=>{if(e.key==='Escape')")),context);
 return{canvas,document,events,classes,hint,context,run:code=>vm.runInContext(code,context),down:x=>vm.runInContext('captureMouseLook()',context),move:(x,buttons=0)=>events.mousemove({target:canvas,buttons,clientX:x,clientY:100,movementX:10,movementY:0})};
}
test('uncaptured movement never rotates, even while holding the mouse',()=>{
 const c=controls();c.down(100);c.move(100,1);c.move(1000,1);
 assert.equal(c.context.firstPerson.yaw,0);assert.equal(c.classes.has('mouse-look'),false);
 assert.equal(c.hint.hidden,true);assert.equal(c.run('mouseLook.fallback'),true);
});
test('capture rejection quietly enables drag fallback without repeated requests',async()=>{
 let requests=0;const c=controls(()=>{requests++;return Promise.reject(new Error('blocked'))});
 c.down(100);await new Promise(resolve=>setImmediate(resolve));
 c.move(200,1);assert.equal(c.context.firstPerson.yaw,0);assert.equal(c.hint.hidden,true);assert.equal(c.run('mouseLook.fallback'),true);
 c.down(100);await new Promise(resolve=>setImmediate(resolve));assert.equal(requests,1);
});
test('captured movement can rotate past a full circle without buttons or screen movement',()=>{
 const c=controls(()=>{});c.down(100);c.document.pointerLockElement=c.canvas;c.events.pointerlockchange();
 for(let i=0;i<200;i++)c.move(100);
 assert.ok(Math.abs(c.context.firstPerson.yaw+7.5)<1e-10);
 assert.equal(c.hint.hidden,true);assert.equal(c.classes.has('mouse-look'),true);
 c.document.pointerLockElement=null;c.events.pointerlockchange();const yaw=c.context.firstPerson.yaw;c.move(1000,1);
 assert.equal(c.context.firstPerson.yaw,yaw);assert.equal(c.hint.hidden,true);
});
test('menus and cancelled requests cannot enable mouse capture',()=>{
 const c=controls(()=>{});c.down(100);c.context.stationCloseups.active=true;
 c.document.pointerLockElement=c.canvas;c.events.pointerlockchange();
 assert.equal(c.document.pointerLockElement,null);assert.equal(c.classes.has('mouse-look'),false);
 c.context.stationCloseups.active=false;c.down(100);c.run('releaseMouseLook()');
 c.document.pointerLockElement=c.canvas;c.events.pointerlockchange();assert.equal(c.document.pointerLockElement,null);
});
test('Escape cooldown avoids immediate recapture and touch sensitivity stays unchanged',()=>{
 let requests=0;const c=controls(()=>{requests++});c.run('lastLookEscape=900');c.down(100);assert.equal(requests,0);
 c.run('lookBy(100,0)');assert.equal(c.context.firstPerson.yaw,-.25);
});

test('first click can drag the camera while mouse capture is pending or rejected',()=>{
 const source=fs.readFileSync(new URL('../dist/game.js',import.meta.url),'utf8');
 for(const request of [()=>{},()=>Promise.reject(new Error('blocked'))]){
  const c=controls(request);Object.assign(c.context,{purchasePlacement:false,edit:{active:false},window:{},view:{}});
  c.canvas.focus=()=>{};c.canvas.setPointerCapture=()=>{};
  vm.runInContext(source.slice(source.indexOf("canvas.addEventListener('pointerdown',e=>"),source.indexOf("canvas.addEventListener('pointerup',e=>")),c.context);
  c.events.pointerdown({pointerType:'mouse',button:0,pointerId:1,clientX:100,clientY:100});
  c.events.pointermove({pointerId:1,clientX:200,clientY:100});
  assert.equal(c.context.firstPerson.yaw,-.25);
 }
});
