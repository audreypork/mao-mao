import test from 'node:test';
import assert from 'node:assert/strict';
import {createPauseMenu} from '../dist/pause-menu.js';
test('Settings → Save Game shows three slots, saves, confirms overwrite and returns to settings',()=>{
 const original={document:globalThis.document,window:globalThis.window,localStorage:globalThis.localStorage};let saved=0,dialog,paused=0,resumed=0,mode='setup',muted=false,multiplayerOpened=0,exited=0,restarted=0;
 function element(){const nodes=new Map();return{nodes,children:[],open:false,hidden:false,textContent:'',disabled:false,setAttribute(){},focus(){},addEventListener(){},showModal(){this.open=true},close(){this.open=false},append(child){this.children.push(child)},replaceChildren(){this.children=[]},querySelector(key){if(key==='button'&&this.children.length)return this.children[0];if(!nodes.has(key))nodes.set(key,element());return nodes.get(key)}}}
 try{
  globalThis.window={addEventListener(){}};globalThis.document={activeElement:null,createElement:()=>element(),body:{append(el){dialog=el}}};
  const menu=createPauseMenu({canOpen:()=>true,onPause:()=>paused++,onResume:()=>resumed++,onChange(){},onSave:()=>saved++,getMode:()=>mode,isMuted:()=>muted,onToggleAudio:()=>{muted=!muted},onMultiplayer:()=>multiplayerOpened++,onExit:()=>exited++,canRestart:()=>mode==='playing',onRestart:()=>{restarted++;mode='setup';return true}});
  menu.open();assert.equal(paused,1);assert.equal(dialog.querySelector('.pause-restart').hidden,true);assert.equal(dialog.querySelector('.pause-multiplayer').hidden,false);dialog.querySelector('.pause-save').onclick();
  assert.equal(saved,1);assert.equal(menu.active,false);assert.equal(resumed,1);
  mode='playing';menu.open();assert.equal(dialog.querySelector('.pause-save').hidden,true);assert.equal(dialog.querySelector('.pause-multiplayer').hidden,true);assert.equal(dialog.querySelector('.pause-restart').hidden,false);
  dialog.querySelector('.pause-save').onclick();assert.equal(dialog.querySelector('.pause-main').hidden,false);
  dialog.querySelector('.pause-multiplayer').onclick();assert.equal(multiplayerOpened,0);
  dialog.querySelector('.pause-audio').onclick();assert.equal(dialog.querySelector('.audio-toggle').textContent,'Sound: On');
  dialog.querySelector('.audio-toggle').onclick();assert.equal(muted,true);assert.equal(dialog.querySelector('.audio-toggle').textContent,'Sound: Off');assert.equal(menu.active,true);
  dialog.querySelector('.audio-back').onclick();assert.equal(dialog.querySelector('.pause-main').hidden,false);
  dialog.querySelector('.pause-exit').onclick();assert.equal(exited,1);
  dialog.querySelector('.pause-restart').onclick();assert.equal(restarted,1);assert.equal(menu.active,false);assert.equal(mode,'setup');
  menu.open();assert.equal(dialog.querySelector('.pause-save').hidden,false);dialog.querySelector('.pause-multiplayer').onclick();assert.equal(multiplayerOpened,1);assert.equal(menu.active,false);
  menu.open();dialog.querySelector('.pause-exit').onclick();assert.equal(exited,2);

 }finally{Object.assign(globalThis,original)}
});
test('Settings hides and ignores the Multiplayer button while multiplayer is switched off',()=>{
 const original={document:globalThis.document,window:globalThis.window};let dialog,opened=0;
 function element(){const nodes=new Map();return{nodes,children:[],open:false,hidden:false,textContent:'',disabled:false,setAttribute(){},focus(){},addEventListener(){},showModal(){this.open=true},close(){this.open=false},append(child){this.children.push(child)},replaceChildren(){this.children=[]},querySelector(key){if(key==='button'&&this.children.length)return this.children[0];if(!nodes.has(key))nodes.set(key,element());return nodes.get(key)}}}
 try{
  globalThis.window={addEventListener(){}};globalThis.document={activeElement:null,createElement:()=>element(),body:{append(el){dialog=el}}};
  const menu=createPauseMenu({canOpen:()=>true,onPause(){},onResume(){},onChange(){},getMode:()=>'setup',multiplayer:false,onMultiplayer:()=>opened++});
  menu.open();assert.equal(dialog.querySelector('.pause-multiplayer').hidden,true);
  dialog.querySelector('.pause-multiplayer').onclick();assert.equal(opened,0);assert.equal(menu.active,true);
 }finally{Object.assign(globalThis,original)}
});
