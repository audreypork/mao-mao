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
test('movement before clicking never rotates the camera',()=>{
 const c=controls();c.move(100,1);c.move(1000,1);
 assert.equal(c.context.firstPerson.yaw,0);assert.equal(c.classes.has('mouse-look'),false);
 assert.equal(c.hint.hidden,true);
});
test('capture rejection enables click-to-look and a new click still retries',async()=>{
 let requests=0;const c=controls(()=>{requests++;return Promise.reject(new Error('blocked'))});
 c.down(100);await new Promise(resolve=>setImmediate(resolve));
 c.move(100);c.move(200);c.run('tickLookSmoothing(1)');assert.ok(Math.abs(c.context.firstPerson.yaw+.24)<1e-9);assert.equal(c.hint.hidden,true);assert.equal(c.classes.has('mouse-look'),true);
 c.down(100);await new Promise(resolve=>setImmediate(resolve));assert.equal(requests,2);
});
test('captured movement can rotate past a full circle without buttons or screen movement',()=>{
 const c=controls(()=>{});c.down(100);c.document.pointerLockElement=c.canvas;c.events.pointerlockchange();
 for(let i=0;i<200;i++)c.move(100);
 c.run('tickCursorLook(1)');assert.ok(Math.abs(c.context.firstPerson.yaw+4.8)<1e-9);
 assert.equal(c.hint.hidden,true);assert.equal(c.classes.has('mouse-look'),true);
 c.document.pointerLockElement=null;c.events.pointerlockchange();const yaw=c.context.firstPerson.yaw;c.move(1000,1);c.run('tickCursorLook(1)');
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

test('backup turns through a full circle at the edge and releases for menus and Escape',()=>{
 const c=controls();c.canvas.getBoundingClientRect=()=>({left:0,right:800,top:0,bottom:600});
 c.down();c.events.mousemove({target:c.canvas,clientX:799,clientY:300});
 for(let i=0;i<200;i++)c.run('tickCursorLook(.02)');assert.ok(c.context.firstPerson.yaw< -6.28);
 const yaw=c.context.firstPerson.yaw;c.context.stationCloseups.active=true;c.run('tickCursorLook(1)');c.move(50);assert.equal(c.context.firstPerson.yaw,yaw);
 c.context.stationCloseups.active=false;c.run('releaseMouseLook()');c.move(700);c.run('tickCursorLook(1)');assert.equal(c.context.firstPerson.yaw,yaw);
});
test('failed capture change does not cancel the backup and leaving the canvas stops edge turning',()=>{
 const c=controls();c.down();c.events.pointerlockchange();assert.equal(c.run('mouseLook.fallback'),true);
 c.move(799);c.events.mouseleave();assert.equal(c.run('mouseLook.x'),null);
});

test('mouse look eases toward the mouse instead of snapping, and menus drop any queued turn',()=>{
 const c=controls(()=>{});c.down(100);c.document.pointerLockElement=c.canvas;c.events.pointerlockchange();
 c.move(100);assert.equal(c.context.firstPerson.yaw,0);
 c.run('tickCursorLook(1/60)');const first=c.context.firstPerson.yaw;assert.ok(first<0&&first>-.024);
 for(let i=0;i<30;i++)c.run('tickCursorLook(1/60)');assert.ok(Math.abs(c.context.firstPerson.yaw+.024)<1e-6);
 c.move(100);c.context.stationCloseups.active=true;c.run('tickCursorLook(1)');c.context.stationCloseups.active=false;
 const yaw=c.context.firstPerson.yaw;c.run('tickCursorLook(1)');assert.equal(c.context.firstPerson.yaw,yaw);
});
