import test from 'node:test';
import assert from 'node:assert/strict';
import {addFridgeMilk} from '../dist/milk.js';
import {createCafeAudio} from '../dist/audio.js';

test('coffee audio plays on demand, stops on exit, respects mute and starts extraction once',async()=>{
 const saved=Object.fromEntries(['window','document','localStorage','setInterval','clearInterval'].map(key=>[key,globalThis[key]]));
 const sources=[],oscillators=[],handlers={},buttonHandlers={},attributes={};
 const param=()=>({value:0,setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){},setTargetAtTime(value){this.target=value},cancelScheduledValues(){}});
 const node=()=>({gain:param(),frequency:param(),Q:param(),connect(destination){this.destination=destination},disconnect(){},start(){this.started=true},stop(){this.stopped=true}});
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
  state.held='coffee';audio.update(state,customers,false,false,false);const beforeMilk=sources.length;state.fridgePlaced=true;assert.equal(addFridgeMilk(state),true);assert.equal(state.held,'cold:latte');audio.update(state,customers,false,false,false);assert.equal(sources.length,beforeMilk+1);const pour=sources.at(-1);assert.equal(pour.buffer.getChannelData(0).length,28665);assert.ok(pour.started);assert.ok(pour.buffer.getChannelData(0).some(x=>Math.abs(x)>.01));audio.update(state,customers,false,false,false);assert.equal(sources.length,beforeMilk+1);
  // Every cold-drink route gets exactly one audible pour, with no repeat on idle frames.
  assert.equal(pour.destination.gain.value,1.1);
  const samples=pour.buffer.getChannelData(0);
  const rms=Math.sqrt(samples.reduce((sum,x)=>sum+x*x,0)/samples.length);
  assert.ok(rms*pour.destination.gain.value>.05,'liquid cue must remain audible through the effects bus');
  for(const cup of ['iced-coffee','iced-matcha','coffee+matcha+ice','matcha','coffee+matcha']){
   state.held=cup;audio.update(state,customers,false,false,false);const before=sources.length;
   assert.equal(addFridgeMilk(state),true);audio.update(state,customers,false,false,false);
   assert.equal(sources.length,before+1,cup);assert.equal(sources.at(-1).buffer,pour.buffer);
   audio.update(state,customers,false,false,false);assert.equal(sources.length,before+1);
   assert.equal(addFridgeMilk(state),false);audio.update(state,customers,false,false,false);assert.equal(sources.length,before+1);
  }
  state.held=null;audio.update(state,customers,false,false,false);const beforeCarton=sources.length;state.held='milk';audio.update(state,customers,false,false,false);assert.equal(sources.length,beforeCarton+1);audio.update(state,customers,false,false,false);assert.equal(sources.length,beforeCarton+1);
  // Both station types use the same steam loop and gain, even when active together.
  const stations=[{id:'coffee-1',type:'coffee',slots:[],milk:{remaining:3}},{id:'matcha-1',type:'matcha',slots:[{production:null}]}];
  state.machineVersion=1;state.stations=stations;audio.update(state,customers,false,false,false);
  const coffeeSteam=sources.findLast(s=>s.loop),machinePour=sources.at(-1);assert.ok(!machinePour.loop&&machinePour.started,'dropping milk into a machine plays the pour');const steamGain=coffeeSteam.destination.destination.destination.gain.target;
  assert.equal(coffeeSteam.loop,true);assert.ok(steamGain<=.08);
  stations[0].milk.remaining=0;audio.update(state,customers,false,false,false);assert.ok(coffeeSteam.stopped);
  stations[1].slots[0].production={milkRemaining:3};audio.update(state,customers,false,false,false);
  const matchaSteam=sources.findLast(s=>s.loop);assert.equal(matchaSteam.destination.destination.destination.gain.target,steamGain);
  const together=sources.length;stations[0].milk.remaining=3;audio.update(state,customers,false,false,false);assert.equal(sources.filter(s=>s.loop).length,sources.slice(0,together).filter(s=>s.loop).length,'no second steam loop');
  stations[0].milk.remaining=0;stations[1].slots[0].production=null;audio.update(state,customers,false,false,false);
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
