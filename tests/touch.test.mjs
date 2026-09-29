import test from 'node:test';
import assert from 'node:assert/strict';
import {createTouchControls} from '../dist/touch.js';
class Element extends EventTarget{
 style={};hidden=false;captures=new Set();
 set innerHTML(value){}
 append(){}
 querySelector(selector){return this.children[selector]}
 getBoundingClientRect(){return{left:0,top:0,width:100,height:100}}
 setPointerCapture(id){this.captures.add(id)}
 hasPointerCapture(id){return this.captures.has(id)}
 releasePointerCapture(id){this.captures.delete(id)}
}
const pointer=(element,type,extra={})=>{const e=new Event(type,{cancelable:true});Object.assign(e,{pointerId:1,button:0,clientX:82,clientY:50,...extra});element.dispatchEvent(e)};
test('touch detection, joystick movement, actions and interrupted gestures',()=>{
 const descriptors=Object.fromEntries(['window','document','navigator','matchMedia'].map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]));
 try{
  const root=new Element(),pad=new Element(),knob=new Element(),button=new Element(),dash=new Element(),win=new EventTarget(),doc=new EventTarget(),coarse={matches:false},nav={maxTouchPoints:0};
  root.children={'.thumb-pad':pad,'.thumb-knob':knob,button};
  doc.body={append(){}};doc.createElement=tag=>tag==='div'?root:dash;
  for(const [key,value] of Object.entries({window:win,document:doc,navigator:nav,matchMedia:()=>coarse}))Object.defineProperty(globalThis,key,{value,configurable:true});
  let uses=0,dashes=0;const controls=createTouchControls({onAction:()=>uses++,onDash:()=>dashes++});
  controls.update(true);assert.equal(root.hidden,true,'mouse-only desktops stay uncluttered');
  nav.maxTouchPoints=5;controls.update(true);assert.equal(root.hidden,false,'touchscreen devices show controls');
  pointer(pad,'pointerdown');assert.equal(controls.x,1);assert.equal(controls.y,0);
  pointer(pad,'pointermove',{clientX:50,clientY:18});assert.equal(controls.x,0);assert.equal(controls.y,-1);
  pointer(pad,'pointercancel');assert.equal(controls.y,0);assert.equal(pad.captures.size,0);
  pointer(pad,'pointerdown');controls.update(false);assert.equal(root.hidden,true);assert.equal(controls.x,0);
  nav.maxTouchPoints=0;coarse.matches=true;controls.update(true);assert.equal(root.hidden,false);
  pointer(pad,'pointerdown');win.dispatchEvent(new Event('blur'));assert.equal(controls.x,0);
  coarse.matches=false;controls.update(true);assert.equal(root.hidden,true);
  pointer(win,'pointerdown',{pointerType:'touch'});controls.update(true);assert.equal(root.hidden,false);
  button.dispatchEvent(new Event('click'));assert.equal(uses,1);
  controls.setDash(true,1.5);assert.equal(dash.disabled,true);assert.equal(dash.textContent,'2s');
  controls.setDash(true,0);assert.equal(dash.disabled,false);dash.onclick();assert.equal(dashes,1);
 }finally{for(const [key,descriptor] of Object.entries(descriptors)){if(descriptor)Object.defineProperty(globalThis,key,descriptor);else delete globalThis[key]}}
});
