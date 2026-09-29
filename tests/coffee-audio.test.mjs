import test from 'node:test';
import assert from 'node:assert/strict';
import {createCafeAudio} from '../dist/audio.js';

test('coffee audio plays on demand, stops on exit, respects mute and starts extraction once',async()=>{
 const saved=Object.fromEntries(['window','document','localStorage','setInterval','clearInterval'].map(key=>[key,globalThis[key]]));
 const sources=[],oscillators=[],handlers={},buttonHandlers={};
 const param=()=>({value:0,setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){},setTargetAtTime(){},cancelScheduledValues(){}});
 const node=()=>({gain:param(),frequency:param(),Q:param(),connect(){},disconnect(){},start(){this.started=true},stop(){this.stopped=true}});
 class AudioContext{
  state='running';currentTime=0;sampleRate=44100;destination={};
  createGain(){return node()}
  createOscillator(){const n=node();oscillators.push(n);return n}
  createBufferSource(){const n=node();sources.push(n);return n}
  createBiquadFilter(){return node()}
  createBuffer(channels,length){const samples=new Float32Array(length);return{getChannelData:()=>samples}}
  async resume(){this.state='running'}async suspend(){this.state='suspended'}async close(){}
 }
 globalThis.window={AudioContext,addEventListener:(name,fn)=>handlers[name]=fn};
 globalThis.document={hidden:false,addEventListener(){},getElementById:()=>({focus(){}})};
 globalThis.localStorage={getItem:()=>null,setItem(){}};globalThis.setInterval=()=>0;globalThis.clearInterval=()=>{};
 try{
  const audio=createCafeAudio({classList:{toggle(){}},setAttribute(){},addEventListener:(name,fn)=>buttonHandlers[name]=fn,contains:()=>false});
  await audio.coffeeAction('grind');const grinder=sources.find(s=>s.buffer?.getChannelData(0).length===33075);
  assert.ok(grinder?.started);audio.stopCoffeeSounds();assert.equal(grinder.stopped,true);
  const beforePlacement=oscillators.length;await audio.kitchenPlace();assert.ok(oscillators.length>beforePlacement);
  for(const action of ['tamp','place','lock']){const before=oscillators.length;await audio.coffeeAction(action);assert.ok(oscillators.length>before)}
  const state={held:null,loose:{},brew:{remaining:2.5,manual:false,waiting:false},sinkCup:null,returns:[]},customers={money:0,people:[]};
  audio.update(state,customers,false,false,false);const count=oscillators.length;
  audio.update(state,customers,false,false,false);assert.equal(oscillators.length,count);
  state.milk={remaining:3};audio.update(state,customers,false,false,false);
  const steam=sources.find(s=>s.loop&&s.buffer?.getChannelData(0).length===88200);assert.ok(steam?.started);
  const afterSteam=sources.length;audio.update(state,customers,false,false,false);assert.equal(sources.length,afterSteam);
  state.milk.remaining=0;audio.update(state,customers,false,false,false);assert.equal(steam.stopped,true);
  buttonHandlers.click();const before=sources.length;await audio.coffeeAction('grind');await audio.kitchenPlace();assert.equal(sources.length,before);
  handlers.pagehide();
 }finally{for(const [key,value] of Object.entries(saved)){if(value===undefined)delete globalThis[key];else globalThis[key]=value}}
});
