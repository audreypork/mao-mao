import test from 'node:test';
import assert from 'node:assert/strict';
import {createCafeAudio} from '../dist/audio.js';

test('title track plays with café ambience on the menus and keeps playing into the café, with no synth music',async()=>{
 const saved=Object.fromEntries(['window','document','localStorage','setInterval','clearInterval','setTimeout','clearTimeout'].map(key=>[key,globalThis[key]]));
 const sources=[],oscillators=[],tracks=[],handlers={},timeouts=[];let interval;
 const param=()=>({value:1,setValueAtTime(v){this.value=v},linearRampToValueAtTime(v){this.value=v},exponentialRampToValueAtTime(){},setTargetAtTime(){},cancelScheduledValues(){}});
 const node=()=>({gain:param(),frequency:param(),Q:param(),connect(){},disconnect(){},start(){this.started=true},stop(){this.stopped=true}});
 class AudioContext{
  state='running';currentTime=0;sampleRate=8000;destination={};
  createGain(){return node()}createBiquadFilter(){return node()}
  createOscillator(){const n=node();oscillators.push(n);return n}
  createBufferSource(){const n=node();sources.push(n);return n}
  
  createBuffer(channels,length){const samples=new Float32Array(length);return{getChannelData:()=>samples}}
  async resume(){}async suspend(){this.state='suspended'}async close(){}
 }
 class Audio{constructor(src){this.src=src;this.playing=false;this.paused=true;tracks.push(this)}play(){this.playing=true;this.paused=false;return Promise.resolve()}pause(){this.playing=false;this.paused=true}}
 globalThis.window={AudioContext,Audio,addEventListener:(name,fn)=>handlers[name]=fn};
 globalThis.document={hidden:false,addEventListener(){},getElementById:()=>({focus(){}})};
 globalThis.localStorage={getItem:()=>null,setItem(){}};
 globalThis.setInterval=fn=>{interval??=fn;return 1};globalThis.clearInterval=()=>{};
 globalThis.setTimeout=fn=>{timeouts.push(fn);return timeouts.length};globalThis.clearTimeout=()=>{};
 try{
  const audio=createCafeAudio({classList:{toggle(){}},setAttribute(){},removeAttribute(){},addEventListener(){},contains:()=>false});
  audio.setTitleScreen(true);
  assert.equal(tracks.length,0,'nothing plays before the first interaction');
  await audio.start();
  assert.equal(tracks.length,2);assert.match(tracks[0].src,/music\/title-funk-gr0za\.mp3$/);assert.ok(tracks[0].playing);
  const chatter=tracks.find(t=>/cafe-ambience\.mp3$/.test(t.src));assert.ok(chatter?.playing,'recorded café chatter loops on the menus');
  const murmur=sources.find(s=>s.loop&&s.started);assert.ok(murmur,'café murmur bed loops under the music');
  const beforeBeats=oscillators.length;for(let i=0;i<40;i++){interval()}
  assert.ok(oscillators.every((o,i)=>i<beforeBeats||o.frequency.value>2000),'only ambience clinks, no in-game music beats, on the title screen');
  audio.toggleSound();assert.equal(tracks[0].playing,false,'muting pauses the title track');
  audio.toggleSound();assert.equal(tracks[0].playing,true);
  audio.setTitleScreen(false);timeouts.forEach(fn=>fn());
  assert.equal(tracks[0].playing,true,'the title track carries on into the café');
  assert.equal(chatter.playing,false,'café chatter stops after the menus');
  assert.equal(murmur.stopped,true,'the ambience bed stops after the menus');
  const beforeCafe=oscillators.length;for(let i=0;i<40;i++)interval();
  assert.equal(oscillators.length,beforeCafe,'no synthesized music in the café');
 }finally{Object.assign(globalThis,saved)}
});

test('shift music plays during a shift, speeds up over the last 15 seconds and pauses with the game',async()=>{
 const saved=Object.fromEntries(['window','document','localStorage','setInterval','clearInterval','setTimeout','clearTimeout'].map(key=>[key,globalThis[key]]));
 const tracks=[],timeouts=[];
 const param=()=>({value:1,setValueAtTime(v){this.value=v},linearRampToValueAtTime(v){this.value=v},exponentialRampToValueAtTime(){},setTargetAtTime(){},cancelScheduledValues(){}});
 const node=()=>({gain:param(),frequency:param(),Q:param(),connect(){},disconnect(){},start(){},stop(){}});
 class AudioContext{state='running';currentTime=0;sampleRate=8000;destination={};createGain(){return node()}createBiquadFilter(){return node()}createOscillator(){return node()}createBufferSource(){return node()}createBuffer(c,length){const samples=new Float32Array(length);return{getChannelData:()=>samples}}async resume(){}async suspend(){}async close(){}}
 class Audio{constructor(src){this.src=src;this.paused=true;this.playbackRate=1;this.currentTime=0;tracks.push(this)}play(){this.paused=false;return Promise.resolve()}pause(){this.paused=true}}
 globalThis.window={AudioContext,Audio,addEventListener(){}};
 globalThis.document={hidden:false,addEventListener(){},getElementById:()=>({focus(){}})};
 globalThis.localStorage={getItem:()=>null,setItem(){}};
 globalThis.setInterval=()=>1;globalThis.clearInterval=()=>{};
 globalThis.setTimeout=fn=>{timeouts.push(fn);return timeouts.length};globalThis.clearTimeout=()=>{};
 try{
  const audio=createCafeAudio({classList:{toggle(){}},setAttribute(){},removeAttribute(){},addEventListener(){},contains:()=>false});
  await audio.start();
  audio.shiftMusic(true,90,false);
  const home=tracks.find(t=>/title-funk/.test(t.src)),jazz=tracks.find(t=>/shift-jazz/.test(t.src));timeouts.forEach(fn=>fn());assert.equal(home.paused,true,'title track makes way for the shift');assert.match(jazz.src,/music\/shift-jazz-atlasaudio\.mp3$/);assert.equal(jazz.paused,false);assert.equal(jazz.playbackRate,1);
  audio.shiftMusic(true,15,false);assert.equal(jazz.playbackRate,1);
  audio.shiftMusic(true,7.5,false);assert.ok(Math.abs(jazz.playbackRate-1.125)<.01,'halfway through the final stretch');
  audio.shiftMusic(true,0,false);assert.ok(Math.abs(jazz.playbackRate-1.25)<.01);
  audio.shiftMusic(true,5,true);assert.equal(jazz.paused,true,'paused game pauses the music');
  audio.shiftMusic(true,5,false);assert.equal(jazz.paused,false);
  audio.shiftMusic(true,0,false,true);timeouts.splice(0).forEach(fn=>fn());assert.equal(jazz.paused,true,'jazz gives way on the shift summary');const beat=tracks.find(t=>/summary-beat-loop\.mp3$/.test(t.src));assert.ok(beat,'summary beat loop is created');assert.equal(beat.paused,false,'beat loop plays under the summary');
  audio.shiftMusic(false);timeouts.splice(0).forEach(fn=>fn());assert.equal(jazz.paused,true);assert.equal(beat.paused,true,'beat loop stops after the summary');assert.equal(jazz.playbackRate,1);assert.equal(home.paused,false,'title track returns after the shift');
  audio.shiftMusic(true,120,false);assert.equal(tracks.filter(t=>/shift-jazz/.test(t.src)).length,1,'the next shift reuses the track');assert.equal(jazz.currentTime,0);assert.equal(jazz.paused,false);
 }finally{Object.assign(globalThis,saved)}
});
