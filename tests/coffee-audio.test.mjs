import test from 'node:test';
import assert from 'node:assert/strict';
import {createCafeAudio} from '../dist/audio.js';

test('coffee audio plays on demand, stops on exit, respects mute and starts extraction once',async()=>{
 const saved=Object.fromEntries(['window','document','localStorage','setInterval','clearInterval'].map(key=>[key,globalThis[key]]));
 const sources=[],oscillators=[],handlers={},buttonHandlers={},attributes={};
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
  const audio=createCafeAudio({classList:{toggle(){}},setAttribute:(name,value)=>attributes[name]=value,removeAttribute:name=>delete attributes[name],addEventListener:(name,fn)=>buttonHandlers[name]=fn,contains:()=>false});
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
  state.held='coffee';audio.update(state,customers,false,false,false);const beforeIce=sources.length;state.held='iced-coffee';audio.update(state,customers,false,false,false);assert.equal(sources.length,beforeIce+1);const ice=sources.at(-1);assert.ok(ice.started);assert.equal(ice.buffer.getChannelData(0).length,30870);assert.ok(ice.buffer.getChannelData(0).some(sample=>Math.abs(sample)>.1));audio.update(state,customers,false,false,false);assert.equal(sources.length,beforeIce+1);
  state.held='coffee';audio.update(state,customers,false,false,false);const beforeMilk=sources.length;state.held='cold:latte';audio.update(state,customers,false,false,false);assert.equal(sources.length,beforeMilk+1);const pour=sources.at(-1);assert.equal(pour.buffer.getChannelData(0).length,28665);assert.ok(pour.started);assert.ok(pour.buffer.getChannelData(0).some(x=>Math.abs(x)>.01));audio.update(state,customers,false,false,false);assert.equal(sources.length,beforeMilk+1);
  state.held=null;audio.update(state,customers,false,false,false);const beforeCarton=sources.length;state.held='milk';audio.update(state,customers,false,false,false);assert.equal(sources.length,beforeCarton+1);audio.update(state,customers,false,false,false);assert.equal(sources.length,beforeCarton+1);
  const beforeChatter=oscillators.length;await audio.cloverSpeak(2);assert.ok(oscillators.length>beforeChatter);const chatter=oscillators.at(-1);audio.stopCloverSpeech();assert.equal(chatter.stopped,true);
  buttonHandlers.click();const mutedSpeech=oscillators.length;await audio.cloverSpeak(4);assert.equal(oscillators.length,mutedSpeech);const before=sources.length;await audio.coffeeAction('grind');await audio.kitchenPlace();assert.equal(sources.length,before);
  state.held='latte';audio.update(state,customers,false,false,false);const mutedIce=oscillators.length;state.held='iced-latte';audio.update(state,customers,false,false,false);assert.equal(oscillators.length,mutedIce);
  state.held='matcha';audio.update(state,customers,false,false,false);const mutedMilk=sources.length;state.held='cold:matcha-latte';audio.update(state,customers,false,false,false);assert.equal(sources.length,mutedMilk);
  assert.equal(attributes['aria-pressed'],'false');
  const muteKey=(extra={})=>handlers.keydown({key:'m',preventDefault(){},...extra});
  muteKey({repeat:true});assert.equal(attributes['aria-pressed'],'false');
  muteKey({target:{closest:()=>({})}});assert.equal(attributes['aria-pressed'],'false');
  muteKey({metaKey:true});assert.equal(attributes['aria-pressed'],'false');
  muteKey();assert.equal(attributes['aria-pressed'],'true');
  await audio.coffeeAction('grind');assert.ok(sources.length>before);
  muteKey();assert.equal(attributes['aria-pressed'],'false');
  const mutedCount=sources.length;await audio.coffeeAction('grind');assert.equal(sources.length,mutedCount);
  buttonHandlers.click();assert.equal(attributes['aria-pressed'],'true');
  handlers.pagehide();
 }finally{for(const [key,value] of Object.entries(saved)){if(value===undefined)delete globalThis[key];else globalThis[key]=value}}
});
