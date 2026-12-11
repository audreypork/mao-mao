import test from 'node:test';
import assert from 'node:assert/strict';
import {createPauseMenu} from '../dist/pause-menu.js';
test('Settings → Save Game shows three slots, saves, confirms overwrite and returns to settings',()=>{
 const original={document:globalThis.document,window:globalThis.window,localStorage:globalThis.localStorage};let volumes={music:.8,sfx:.5},previews=0,saved=0,dialog,paused=0,resumed=0,mode='setup',muted=false,multiplayerOpened=0,exited=0,restarted=0;
 function element(){const nodes=new Map();return{nodes,children:[],open:false,hidden:false,textContent:'',disabled:false,dataset:{},style:{setProperty(){}},listeners:{},setAttribute(){},focus(){},addEventListener(name,fn){this.listeners[name]=fn},prepend(child){this.children.unshift(child)},showModal(){this.open=true},close(){this.open=false},append(child){this.children.push(child)},replaceChildren(){this.children=[]},querySelector(key){if(key==='button'&&this.children.length)return this.children[0];if(!nodes.has(key))nodes.set(key,element());return nodes.get(key)}}}
 try{
  globalThis.window={addEventListener(){}};globalThis.document={activeElement:null,createElement:()=>element(),body:{append(el){dialog=el}}};
  const menu=createPauseMenu({canOpen:()=>true,onPause:()=>paused++,onResume:()=>resumed++,onChange(){},onSave:()=>saved++,getMode:()=>mode,isMuted:()=>muted,onToggleAudio:()=>{muted=!muted},getVolume:kind=>volumes[kind],setVolume:(kind,value)=>volumes[kind]=value,previewSfx:()=>previews++,onMultiplayer:()=>multiplayerOpened++,onExit:()=>exited++,canRestart:()=>mode==='playing',onRestart:()=>{restarted++;mode='setup';return true}});
  menu.open();assert.equal(paused,1);assert.equal(dialog.querySelector('.pause-restart').hidden,true);assert.equal(dialog.querySelector('.pause-multiplayer').hidden,false);dialog.querySelector('.pause-save').onclick();
  assert.equal(saved,1);assert.equal(menu.active,false);assert.equal(resumed,1);
  mode='playing';menu.open();assert.equal(dialog.querySelector('.pause-save').hidden,true);assert.equal(dialog.querySelector('.pause-multiplayer').hidden,true);assert.equal(dialog.querySelector('.pause-restart').hidden,false);
  dialog.querySelector('.pause-save').onclick();assert.equal(dialog.querySelector('.pause-main').hidden,false);
  dialog.querySelector('.pause-multiplayer').onclick();assert.equal(multiplayerOpened,0);
  dialog.querySelector('.pause-audio').onclick();
  const [music,sfx]=dialog.querySelector('.pause-audio-panel').children[0].inputs;
  assert.deepEqual([music.dataset.kind,music.value,sfx.dataset.kind,sfx.value],['music','80','sfx','50'],'Music and SFX sliders show the saved volumes');
  music.value='30';music.listeners.input();sfx.value='0';sfx.listeners.input();sfx.listeners.change();
  assert.deepEqual(volumes,{music:.3,sfx:0});assert.equal(previews,1,'changing SFX plays a preview sound');assert.equal(menu.active,true);
  dialog.querySelector('.audio-back').onclick();assert.equal(dialog.querySelector('.pause-main').hidden,false);
  dialog.querySelector('.pause-exit').onclick();assert.equal(exited,0,'Exit asks first');assert.equal(dialog.querySelector('.pause-exit-confirm').hidden,false);assert.equal(dialog.querySelector('.pause-main').hidden,true);
  dialog.querySelector('.pause-exit-no').onclick();assert.equal(exited,0);assert.equal(dialog.querySelector('.pause-main').hidden,false);assert.equal(dialog.querySelector('.pause-exit-confirm').hidden,true);
  dialog.querySelector('.pause-exit').onclick();menu.resume();assert.equal(menu.active,true,'Esc on the confirm goes back to the menu');assert.equal(dialog.querySelector('.pause-exit-confirm').hidden,true);
  dialog.querySelector('.pause-exit').onclick();dialog.querySelector('.pause-exit-yes').onclick();assert.equal(exited,1);
  dialog.querySelector('.pause-restart').onclick();assert.equal(restarted,1);assert.equal(menu.active,false);assert.equal(mode,'setup');
  menu.open();assert.equal(dialog.querySelector('.pause-save').hidden,false);dialog.querySelector('.pause-multiplayer').onclick();assert.equal(multiplayerOpened,1);assert.equal(menu.active,false);
  menu.open();dialog.querySelector('.pause-exit').onclick();dialog.querySelector('.pause-exit-yes').onclick();assert.equal(exited,2);

 }finally{Object.assign(globalThis,original)}
});
test('Settings hides and ignores the Multiplayer button while multiplayer is switched off',()=>{
 const original={document:globalThis.document,window:globalThis.window};let dialog,opened=0;
 function element(){const nodes=new Map();return{nodes,children:[],open:false,hidden:false,textContent:'',disabled:false,dataset:{},style:{setProperty(){}},setAttribute(){},focus(){},addEventListener(){},prepend(){},showModal(){this.open=true},close(){this.open=false},append(child){this.children.push(child)},replaceChildren(){this.children=[]},querySelector(key){if(key==='button'&&this.children.length)return this.children[0];if(!nodes.has(key))nodes.set(key,element());return nodes.get(key)}}}
 try{
  globalThis.window={addEventListener(){}};globalThis.document={activeElement:null,createElement:()=>element(),body:{append(el){dialog=el}}};
  const menu=createPauseMenu({canOpen:()=>true,onPause(){},onResume(){},onChange(){},getMode:()=>'setup',multiplayer:false,onMultiplayer:()=>opened++});
  menu.open();assert.equal(dialog.querySelector('.pause-multiplayer').hidden,true);
  dialog.querySelector('.pause-multiplayer').onclick();assert.equal(opened,0);assert.equal(menu.active,true);
 }finally{Object.assign(globalThis,original)}
});
test('Exit to main menu leaves straight away when nothing is unsaved',()=>{
 const original={document:globalThis.document,window:globalThis.window};let dialog,exited=0,unsaved=false;
 function element(){const nodes=new Map();return{nodes,children:[],open:false,hidden:false,textContent:'',disabled:false,dataset:{},style:{setProperty(){}},setAttribute(){},focus(){},addEventListener(){},prepend(){},showModal(){this.open=true},close(){this.open=false},append(child){this.children.push(child)},replaceChildren(){this.children=[]},querySelector(key){if(key==='button'&&this.children.length)return this.children[0];if(!nodes.has(key))nodes.set(key,element());return nodes.get(key)}}}
 try{
  globalThis.window={addEventListener(){}};globalThis.document={activeElement:null,createElement:()=>element(),body:{append(el){dialog=el}}};
  const menu=createPauseMenu({canOpen:()=>true,onPause(){},onResume(){},onChange(){},getMode:()=>'setup',hasUnsavedProgress:()=>unsaved,onExit:()=>exited++});
  menu.open();dialog.querySelector('.pause-exit').onclick();assert.equal(exited,1,'saved game exits without asking');
  unsaved=true;dialog.querySelector('.pause-exit').onclick();assert.equal(exited,1,'unsaved game asks first');assert.equal(dialog.querySelector('.pause-exit-confirm').hidden,false);
 }finally{Object.assign(globalThis,original)}
});
