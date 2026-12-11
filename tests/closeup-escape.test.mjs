import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {createPauseMenu} from '../dist/pause-menu.js';
const source=fs.readFileSync(new URL('../dist/game.js',import.meta.url),'utf8');
const canOpenSource=source.match(/canOpen:(\(\)=>[^,]*),/)[1];
const canOpenWith=(closeupActive,phoneActive=false)=>vm.runInContext(`(${canOpenSource})()`,vm.createContext({gameStarted:true,cafeNaming:{active:false},saveMenu:{active:false},$:()=>({hidden:true}),catCustomisation:{active:false},shop:{active:false},stationCloseups:{active:closeupActive},phone:{active:phoneActive}}));
test('the pause menu cannot open while a machine or fridge close-up is open',()=>{
 assert.equal(canOpenWith(false),true);
 assert.equal(canOpenWith(true),false);
});
test('the pause menu cannot open over the Clover phone, so Esc steps back on the phone instead',()=>{
 assert.equal(canOpenWith(false,true),false);
});
test('Escape inside a close-up is left for the close-up to handle instead of opening settings',()=>{
 const original={document:globalThis.document,window:globalThis.window};let keydown,paused=0,closeupActive=true;
 const element=()=>({children:[],hidden:false,dataset:{},style:{setProperty(){}},classList:{add(){},remove(){},toggle(){}},setAttribute(){},removeAttribute(){},focus(){},addEventListener(){},prepend(){},append(){},querySelector:()=>element(),querySelectorAll:()=>[],showModal(){this.open=true},close(){this.open=false}});
 try{
  globalThis.window={addEventListener(name,fn){if(name==='keydown')keydown=fn}};
  globalThis.document={activeElement:null,createElement:()=>element(),body:{append(){}}};
  createPauseMenu({canOpen:()=>!closeupActive,onPause:()=>paused++,onResume(){},onChange(){},getMode:()=>'playing'});
  let prevented=false,stopped=false;
  const event={key:'Escape',repeat:false,preventDefault(){prevented=true},stopImmediatePropagation(){stopped=true}};
  keydown(event);
  assert.equal(paused,0);assert.equal(prevented,false);assert.equal(stopped,false);
  closeupActive=false;keydown({...event});
  assert.equal(paused,1);
 }finally{globalThis.document=original.document;globalThis.window=original.window}
});
