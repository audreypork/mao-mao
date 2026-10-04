import test from 'node:test';
import assert from 'node:assert/strict';
import {listSaveSlots,saveGame} from '../dist/save-games.js';
import {createPauseMenu} from '../dist/pause-menu.js';
const state=()=>({world:{round:{number:3,remaining:42,result:null},customers:{money:75,served:2},kitchen:{held:'coffee'},layout:[{id:'counter-1'}]},phone:{stage:'shop'}});
function storage(){const data=new Map();return{data,getItem:key=>data.get(key)??null,setItem:(key,value)=>data.set(key,value)}}
test('three independent slots persist full snapshots across menu sessions',()=>{
 const db=storage();assert.deepEqual(listSaveSlots(db),[1,2,3].map(slot=>({slot,empty:true})));
 const snapshot=state();saveGame(2,snapshot,db,new Date('2026-10-04T10:00:00Z'));snapshot.world.customers.money=0;
 const slots=listSaveSlots(db);assert.equal(slots.length,3);assert.equal(slots[0].empty,true);assert.equal(slots[1].money,75);
 const saved=JSON.parse([...db.data.values()][0]);assert.equal(saved.state.world.kitchen.held,'coffee');assert.equal(saved.state.phone.stage,'shop');
 saveGame(1,state(),db);saveGame(3,state(),db);saveGame(2,state(),db);assert.equal(db.data.size,3);
 assert.throws(()=>saveGame(4,state(),db));assert.throws(()=>saveGame(0,state(),db));
});
test('corrupt saves remain occupied and storage errors are not reported as successful saves',()=>{
 const db=storage();saveGame(1,state(),db);db.data.set([...db.data.keys()][0],'{broken');
 assert.equal(listSaveSlots(db)[0].unreadable,true);assert.equal(listSaveSlots(db)[0].empty,false);
 assert.throws(()=>saveGame(1,state(),{setItem(){throw new Error('Storage full')}}),/Storage full/);
});
test('Settings → Save Game shows three slots, saves, confirms overwrite and returns to settings',()=>{
 const original={document:globalThis.document,window:globalThis.window,localStorage:globalThis.localStorage};let dialog,paused=0,resumed=0,mode='setup',muted=false,multiplayerOpened=0,exited=0,restarted=0;
 function element(){const nodes=new Map();return{nodes,children:[],open:false,hidden:false,textContent:'',disabled:false,setAttribute(){},focus(){},addEventListener(){},showModal(){this.open=true},close(){this.open=false},append(child){this.children.push(child)},replaceChildren(){this.children=[]},querySelector(key){if(key==='button'&&this.children.length)return this.children[0];if(!nodes.has(key))nodes.set(key,element());return nodes.get(key)}}}
 try{
  const db=storage();globalThis.localStorage=db;globalThis.window={addEventListener(){}};globalThis.document={activeElement:null,createElement:()=>element(),body:{append(el){dialog=el}}};
  const menu=createPauseMenu({canOpen:()=>true,onPause:()=>paused++,onResume:()=>resumed++,onChange(){},getSaveData:state,getMode:()=>mode,isMuted:()=>muted,onToggleAudio:()=>{muted=!muted},onMultiplayer:()=>multiplayerOpened++,onExit:()=>exited++,canRestart:()=>mode==='playing',onRestart:()=>{restarted++;mode='setup';return true}});
  menu.open();assert.equal(paused,1);assert.equal(dialog.querySelector('.pause-restart').hidden,true);assert.equal(dialog.querySelector('.pause-multiplayer').hidden,false);dialog.querySelector('.pause-save').onclick();
  const slots=dialog.querySelector('.save-slots');assert.equal(slots.children.length,3);assert.match(slots.children[0].textContent,/Slot 1 · Empty/);
  slots.children[0].onclick();assert.equal(db.data.size,1);assert.match(dialog.querySelector('.save-status').textContent,/Saved to slot 1/);
  const before=[...db.data.values()][0];slots.children[0].onclick();assert.equal(dialog.querySelector('.save-confirm').hidden,false);assert.equal([...db.data.values()][0],before);
  dialog.querySelector('.save-confirm').onclick();assert.equal(dialog.querySelector('.save-confirm').hidden,true);
  dialog.querySelector('.save-back').onclick();assert.equal(dialog.querySelector('.pause-main').hidden,false);
  dialog.querySelector('.pause-resume').onclick();assert.equal(menu.active,false);assert.equal(resumed,1);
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
