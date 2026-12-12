import {canonicalKey} from './controls.js?v=keys2';
import {addIngredient,containsIngredient,addColdMilk} from './recipes.js?v=barista-handoff1';
import {phoneRingtoneSamples} from './phone-ringtone.js?v=barista-handoff1';
// Synthesized Foley and café ambience, with two licensed music tracks (no in-game synth music):
// the title track plays everywhere outside shifts:
// "Funk Funky Music" by GR0ZA, Pixabay Content License (https://pixabay.com/music/funk-funky-music-637364/).
// Shifts play "Jazz Background" by AtlasAudio, Pixabay Content License (https://pixabay.com/music/beats-jazz-background-621578/).
export function createCafeAudio(button){
 let ctx,master,music,fx,noise,muted=false,timer,previous=null,lastStep=0;
 // Title screen: a licensed music track over a synthesized café ambience, instead of the in-game loop.
 let title=false,titleTrack=window.maoTitleTrack??undefined,ambienceTrack,titleBus,titleSource,ambience,ambienceLoop,murmurBuffer,nextAmbience=0,titleFade,titleGrind;
 // Shift music: a licensed jazz track while a shift is running, sped up over the final 15 seconds.
 let shift=false,shiftTrack,shiftFade,homeFade,shiftSoft=false,summaryTrack,summaryStart,summaryWanted=false,jazzRest;

 // In the café the music sits under the action sounds: the title track drops to this share of its menu level.
 const CAFE_LEVEL=.6;
 const SPEEDUP_SECONDS=15,TOP_SPEED=1.25;
 // Balance sustained textures below brief cues; equal gain does not mean equal loudness.
 const levels={wash:.035,brew:.42,milk:.07,item:.24,voice:.18,slurp:.22,ready:.18,returned:.16,step:.14};
 const loops=new Map();
 let grindNoise,coffeeGeneration=0;
 const coffeeSources=new Set(),cloverSources=new Set();let cloverGeneration=0;
 function stopCloverSpeech(){cloverGeneration++;for(const source of cloverSources){try{source.stop()}catch{}source.disconnect()}cloverSources.clear()}
 function stopCoffeeSounds(){coffeeGeneration++;for(const source of coffeeSources){source.stop();source.disconnect()}coffeeSources.clear()}
 // Recorded station sounds (Pixabay Content License): grinder by Dragon Studio (coffee-pour.mp3 is kept for milk pouring later), machine hum by
 // alex_jauk, sink washing by freesound_community. Trimmed with fades in dist/sfx/; decoded once and played through the SFX bus. Synth versions remain as a
 // fallback until they load. Lesson goal tick (goal-done.mp3) chosen by auds (Pixabay, alexis_gaming_cam).
 const sampleFiles={grind:'coffee-grind.mp3',machine:'coffee-machine-loop.mp3',wash:'sink-wash-loop.mp3',fridgeOpen:'fridge-open.mp3',fridgeClose:'fridge-close.mp3',served:'served-sparkle.mp3',whoosh:'button-whoosh.mp3',shine:'shift-end-shine.mp3',select:'customiser-click.mp3',bell:'shift-start-bell.mp3',pour:'coffee-pour.mp3',titlePop:'title-pop.mp3',smile:'cat-smile-shine.mp3',bin:'bin-drop.mp3',glug:'drink-glug.mp3',pickUp:'pick-up-snap.mp3',putDown:'put-down.mp3',stationUse:'station-use.mp3',register:'register.mp3',water:'sink-water-loop.mp3',click:'button-click.mp3',goalDone:'goal-done.mp3',hoverClink:'menu-hover-clink.mp3',whisk:'matcha-whisk-loop.mp3',tallyPop:'tally-pop.mp3',clockTick:'night-clock-tick.mp3?v=2'},samples={},sampleLoads={};let samplesRequested=false,quietDropUntil=0,waterSource=null,waterGain=null,whiskSource=null,whiskGain=null;
 function loadSamples(){
  if(samplesRequested||typeof fetch!=='function')return;samplesRequested=true;
  for(const [name,file] of Object.entries(sampleFiles))sampleLoads[name]=fetch(new URL('./sfx/'+file,import.meta.url)).then(response=>response.arrayBuffer()).then(data=>ctx.decodeAudioData(data)).then(buffer=>{samples[name]=buffer}).catch(()=>{});
 }
 // Running water loops while the sink close-up is open.
 function sinkWater(on){
  if(!ctx)return;const at=ctx.currentTime;
  if(on&&!waterSource&&samples.water&&ctx.state==='running'&&!muted){waterSource=ctx.createBufferSource();waterGain=ctx.createGain();waterSource.buffer=samples.water;waterSource.loop=true;waterGain.gain.setValueAtTime(0,at);waterGain.gain.linearRampToValueAtTime(.32,at+.25);waterSource.connect(waterGain);waterGain.connect(fx);waterSource.start(at)}
  else if(!on&&waterSource){const source=waterSource,gain=waterGain;waterSource=waterGain=null;gain.gain.cancelScheduledValues(at);gain.gain.setValueAtTime(gain.gain.value,at);gain.gain.linearRampToValueAtTime(0,at+.3);source.stop(at+.35);source.onended=()=>{source.disconnect();gain.disconnect()}}
 }
 // Matcha whisking (egg-beating recording by freesound_community, from 35s, chosen by auds) loops while the player is stirring the bowl.
 function matchaWhisk(on){
  if(!ctx)return;const at=ctx.currentTime;
  if(on&&!whiskSource&&samples.whisk&&ctx.state==='running'&&!muted){whiskSource=ctx.createBufferSource();whiskGain=ctx.createGain();whiskSource.buffer=samples.whisk;whiskSource.loop=true;whiskGain.gain.setValueAtTime(0,at);whiskGain.gain.linearRampToValueAtTime(.6,at+.08);whiskSource.connect(whiskGain);whiskGain.connect(fx);whiskSource.start(at,Math.random()*samples.whisk.duration)}
  else if(!on&&whiskSource){const source=whiskSource,gain=whiskGain;whiskSource=whiskGain=null;gain.gain.cancelScheduledValues(at);gain.gain.setValueAtTime(gain.gain.value,at);gain.gain.linearRampToValueAtTime(0,at+.15);source.stop(at+.2);source.onended=()=>{source.disconnect();gain.disconnect()}}
 }
 function playSample(name,volume,at=ctx.currentTime,track){
  const buffer=samples[name];if(!buffer)return false;
  const source=ctx.createBufferSource(),gain=ctx.createGain();source.buffer=buffer;gain.gain.value=volume;source.connect(gain);gain.connect(fx);
  track?.add(source);source.onended=()=>{track?.delete(source);source.disconnect();gain.disconnect()};source.start(at);return true;
 }
 function loopCoffee(name,volume){const buffer=samples[name];if(!buffer)return false;const source=ctx.createBufferSource(),gain=ctx.createGain();source.buffer=buffer;source.loop=true;gain.gain.value=volume;source.connect(gain);gain.connect(fx);coffeeSources.add(source);source.onended=()=>{coffeeSources.delete(source);source.disconnect();gain.disconnect()};source.start();return true}
 function grinder(){
  if(playSample('grind',.55,ctx.currentTime,coffeeSources))return;
  if(!grindNoise){const rate=ctx.sampleRate;grindNoise=ctx.createBuffer(1,Math.ceil(rate*.75),rate);const data=grindNoise.getChannelData(0);let grit=0;for(let i=0;i<data.length;i++){const t=i/rate,fade=Math.min(1,t/.035,(.75-t)/.08);grit+=.42*((Math.random()*2-1)-grit);data[i]=fade*(grit*.7+Math.sin(2*Math.PI*145*t)*.24+Math.sin(2*Math.PI*290*t)*.1)*(.8+.2*Math.sin(2*Math.PI*31*t))}}
  const source=ctx.createBufferSource(),gain=ctx.createGain();source.buffer=grindNoise;gain.gain.value=.10;source.connect(gain);gain.connect(fx);coffeeSources.add(source);source.onended=()=>{coffeeSources.delete(source);source.disconnect();gain.disconnect()};source.start();
 }
 let washNoise,brewNoise,milkNoise,ringBuffer,ringSource,ringGain,ringGeneration=0;
 function stopPhoneRing(){ringGeneration++;if(!ringSource)return;const source=ringSource,gain=ringGain;ringSource=ringGain=null;gain.gain.setTargetAtTime(0,ctx.currentTime,.005);source.stop(ctx.currentTime+.025)}
 try{muted=localStorage.getItem('cafe-muted')==='true'}catch{}
 // Player volume settings (0-1) from the Audio sliders: music scales the music tracks, sfx scales every synthesized sound.
 const storedVolume=key=>{try{const v=parseFloat(localStorage.getItem(key));return Number.isFinite(v)?Math.max(0,Math.min(1,v)):1}catch{return 1}};
 let musicVolume=storedVolume('cafe-music-volume'),sfxVolume=storedVolume('cafe-sfx-volume');
 const trackVolume=track=>Math.max(0,Math.min(1,track.base*track.level*(track.sfx?sfxVolume:musicVolume)));
 function applyMusicVolume(){for(const track of [titleTrack,shiftTrack,ambienceTrack,summaryTrack])if(track)try{track.volume=trackVolume(track)}catch{}}
 function tone(note,at,duration,volume,bus=music,type='sine'){
  const osc=ctx.createOscillator(),gain=ctx.createGain();osc.type=type;osc.frequency.value=440*2**((note-69)/12);
  gain.gain.setValueAtTime(0,at);gain.gain.linearRampToValueAtTime(volume,at+.018);gain.gain.exponentialRampToValueAtTime(.0001,at+duration);
  osc.connect(gain);gain.connect(bus);osc.start(at);osc.stop(at+duration+.03);osc.onended=()=>{osc.disconnect();gain.disconnect()};
 }
 function rustle(duration,volume,frequency){
  const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain(),at=ctx.currentTime;
  source.buffer=noise;filter.type='bandpass';filter.frequency.value=frequency;filter.Q.value=.6;gain.gain.setValueAtTime(0,at);gain.gain.linearRampToValueAtTime(volume,at+.02);gain.gain.exponentialRampToValueAtTime(.0001,at+duration);
  source.connect(filter);filter.connect(gain);gain.connect(fx);source.start(at);source.stop(at+duration);source.onended=()=>{source.disconnect();filter.disconnect();gain.disconnect()};
 }
 // Uneven cube impacts: a dull ice knock underneath bright, inharmonic glass rings.
 let iceBuffer;
 function iceClatter(){
  if(!iceBuffer){
   const rate=ctx.sampleRate;iceBuffer=ctx.createBuffer(1,Math.ceil(rate*.7),rate);const samples=iceBuffer.getChannelData(0);
   const impacts=[[0,1,1],[.073,.83,1.13],[.164,.92,.94],[.226,.48,1.21],[.318,.57,1.04],[.393,.28,1.16]];
   for(const [delay,volume,pitch] of impacts){
    const offset=Math.floor(delay*rate);
    for(let j=0;j<rate*.29&&offset+j<samples.length;j++){
     const t=j/rate,attack=Math.min(1,t/.0007),grit=(Math.random()*2-1)*Math.exp(-t/.004);
     const knock=Math.sin(2*Math.PI*710*pitch*t)*Math.exp(-t/.013);
     const ring=Math.sin(2*Math.PI*2570*pitch*t)*Math.exp(-t/.045)+.44*Math.sin(2*Math.PI*4130*pitch*t)*Math.exp(-t/.028)+.2*Math.sin(2*Math.PI*6470*pitch*t)*Math.exp(-t/.018);
     samples[offset+j]+=volume*attack*(.19*grit+.2*knock+.24*ring);
    }
   }
  }
  const source=ctx.createBufferSource(),gain=ctx.createGain();source.buffer=iceBuffer;gain.gain.value=.75;source.connect(gain);gain.connect(fx);source.onended=()=>{source.disconnect();gain.disconnect()};source.start();
 }
 // Short, rounded downward pitch bends replace the old glassy chimes.
 function pop(frequency=150,volume=.10,at=ctx.currentTime,bus=fx){
  const osc=ctx.createOscillator(),gain=ctx.createGain();
  osc.frequency.setValueAtTime(frequency,at);osc.frequency.exponentialRampToValueAtTime(frequency*.48,at+.13);
  gain.gain.setValueAtTime(0,at);gain.gain.linearRampToValueAtTime(volume,at+.006);gain.gain.exponentialRampToValueAtTime(.0001,at+.16);
  osc.connect(gain);gain.connect(bus);osc.start(at);osc.stop(at+.18);osc.onended=()=>{osc.disconnect();gain.disconnect()};
 }
 let milkPourBuffer;
 // Cold milk at the fridge is instant, so it gets a short splash (about 0.9s) with a quick fade instead of the full 3s pour.
 function coldMilkPour(){
  const buffer=samples.pour;if(!buffer)return milkPour();
  const at=ctx.currentTime,source=ctx.createBufferSource(),gain=ctx.createGain();source.buffer=buffer;
  gain.gain.setValueAtTime(.55,at);gain.gain.setValueAtTime(.55,at+.6);gain.gain.linearRampToValueAtTime(0,at+.9);
  source.connect(gain);gain.connect(fx);source.onended=()=>{source.disconnect();gain.disconnect()};source.start(at,0,.92);
 }
 function milkPour(){
  if(playSample('pour',.55))return;
  if(!milkPourBuffer){const rate=ctx.sampleRate,duration=.65,length=Math.ceil(rate*duration);milkPourBuffer=ctx.createBuffer(1,length,rate);const samples=milkPourBuffer.getChannelData(0);let body=0;
   // A liquid trickle with rounded bubbles, rather than broadband steam hiss.
   for(let i=0;i<length;i++){
    const t=i/rate;body+=(1-Math.exp(-2*Math.PI*180/rate))*(Math.random()*2-1-body);
    const envelope=Math.max(0,Math.min(1,t/.06,(duration-t)/.16));let bubbles=0;
    for(const [at,hz] of [[.06,340],[.17,290],[.29,390],[.4,310],[.49,430]]){
     const age=t-at;if(age>=0&&age<.1)bubbles+=Math.sin(2*Math.PI*(hz*age-650*age*age))*(1-Math.exp(-age*300))*Math.exp(-age*45);
    }
    samples[i]=envelope*(body*.12+bubbles*.42);
   }
  }
  const source=ctx.createBufferSource(),gain=ctx.createGain();source.buffer=milkPourBuffer;gain.gain.value=1.1;source.connect(gain);gain.connect(fx);source.onended=()=>{source.disconnect();gain.disconnect()};source.start();
 }
 // Matching pickup/drop timbre, with the same pitch glide played in opposite directions.
 function itemPop(pickingUp){
  if(!pickingUp&&ctx.currentTime<quietDropUntil)return;
  if(playSample(pickingUp?'pickUp':'putDown',pickingUp?.45:.4))return;
  const at=ctx.currentTime,osc=ctx.createOscillator(),gain=ctx.createGain();
  osc.type='sine';osc.frequency.setValueAtTime(pickingUp?170:310,at);
  osc.frequency.exponentialRampToValueAtTime(pickingUp?310:170,at+.11);
  gain.gain.setValueAtTime(0,at);gain.gain.linearRampToValueAtTime(levels.item,at+.008);
  gain.gain.setValueAtTime(levels.item*.75,at+.035);
  gain.gain.exponentialRampToValueAtTime(.0001,at+.16);
  osc.connect(gain);gain.connect(fx);osc.start(at);osc.stop(at+.18);
  osc.onended=()=>{osc.disconnect();gain.disconnect()};
 }
 // A steady tap with broad, soft splashes as hands move through the stream.
 function washingBuffer(){
  if(washNoise)return washNoise;
  const rate=ctx.sampleRate,length=rate*6;
  washNoise=ctx.createBuffer(1,length,rate);const data=washNoise.getChannelData(0);
  let flow=0,body=0;
  for(let i=0;i<length;i++){
   const t=i/rate,white=Math.random()*2-1;
   flow+=.38*(white-flow);body+=.065*(white-body);
   const hands=.5+.22*Math.sin(2*Math.PI*(7/6)*t)+.12*Math.sin(2*Math.PI*(13/6)*t+.7);
   data[i]=flow*(.48+.32*hands)+body*.3+white*.065;
  }
  // Noise swells sound like water hitting palms, rather than individual pitched droplets.
  for(let start=0;start<length;start+=Math.floor(rate*(.12+Math.random()*.18))){
   const duration=.10+Math.random()*.14,level=.10+Math.random()*.12;
   let splash=0;
   for(let j=0;j<duration*rate;j++){
    const progress=j/(duration*rate),envelope=Math.sin(Math.PI*progress)**2;
    splash+=.45*((Math.random()*2-1)-splash);
    data[(start+j)%length]+=level*envelope*splash;
   }
  }
  return washNoise;
 }
 // Soft espresso extraction: pump vibration underneath a thin stream and cup droplets.
 function brewingBuffer(){
  if(brewNoise)return brewNoise;
  const rate=ctx.sampleRate,length=rate*4;
  brewNoise=ctx.createBuffer(1,length,rate);const data=brewNoise.getChannelData(0);
  let water=0;
  for(let i=0;i<length;i++){
   const t=i/rate,white=Math.random()*2-1;
   water+=.16*(white-water);
   const pump=(Math.sin(2*Math.PI*100*t)*.22+Math.sin(2*Math.PI*200*t)*.055)*(1+.12*Math.sin(2*Math.PI*25*t));
   data[i]=pump+water*.32+white*.025;
  }
  for(let start=0;start<length;start+=Math.floor(rate*(.055+Math.random()*.11))){
   const frequency=800+Math.random()*650;
   for(let j=0;j<rate*.07;j++){
    const t=j/rate,envelope=Math.min(1,t/.003)*Math.exp(-t/.013);
    data[(start+j)%length]+=.08*envelope*Math.sin(2*Math.PI*frequency*(t-2*t*t));
   }
  }
  return brewNoise;
 }
 // Airy steam with a low flutter from the wand aerating milk.
 function steamingBuffer(){
  if(milkNoise)return milkNoise;
  const rate=ctx.sampleRate;milkNoise=ctx.createBuffer(1,rate*2,rate);const data=milkNoise.getChannelData(0);let smooth=0;
  for(let i=0;i<data.length;i++){const t=i/rate,white=Math.random()*2-1;smooth+=.12*(white-smooth);data[i]=(white-smooth)*.65*(.78+.12*Math.sin(2*Math.PI*13*t)+.10*Math.sin(2*Math.PI*23*t))}
  return milkNoise;
 }
 // One loop per sound type: coffee and matcha share the same quiet milk steam.
 function machine(name,active){
  const existing=loops.get(name),at=ctx.currentTime;
  if(existing&&!active){existing.gain.gain.cancelScheduledValues(at);existing.gain.gain.setTargetAtTime(0,at,.06);existing.source.stop(at+.4);loops.delete(name)}
  if(!active||existing)return;
  const recorded=name==='steam'?!!samples.machine:name==='wash'&&!!samples.wash;
  const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),soften=ctx.createBiquadFilter(),gain=ctx.createGain();
  source.buffer=recorded?samples[name==='steam'?'machine':'wash']:name==='steam'?brewingBuffer():name==='milk'?steamingBuffer():washingBuffer();source.loop=true;filter.type='highpass';filter.frequency.value=recorded?30:name==='steam'?65:name==='milk'?650:140;filter.Q.value=.55;
  soften.type='lowpass';soften.frequency.value=recorded?12000:name==='steam'?2800:name==='milk'?3200:4600;
  gain.gain.setValueAtTime(0,at);gain.gain.setTargetAtTime(recorded?(name==='steam'?.38:.3):name==='steam'?levels.brew:name==='milk'?levels.milk:levels.wash,at,.06);
  source.connect(filter);filter.connect(soften);soften.connect(gain);gain.connect(fx);source.start(at);
  source.onended=()=>{source.disconnect();filter.disconnect();soften.disconnect();gain.disconnect()};loops.set(name,{source,gain});
 }
 function stopMachines(){stopCoffeeSounds();stopCloverSpeech();if(ctx){sinkWater(false);matchaWhisk(false);machine('steam',false);machine('milk',false);machine('wash',false)}}
 // A brief voiced vowel glide: a happy, wordless "mm-ah", not intelligible speech.
 function happyCustomer(){
  if(playSample('served',.5))return;
  const at=ctx.currentTime,voice=ctx.createOscillator(),envelope=ctx.createGain(),filters=[];
  voice.type='sawtooth';voice.frequency.setValueAtTime(142,at);voice.frequency.linearRampToValueAtTime(188,at+.16);voice.frequency.linearRampToValueAtTime(154,at+.42);
  envelope.gain.setValueAtTime(0,at);envelope.gain.linearRampToValueAtTime(levels.voice,at+.05);envelope.gain.linearRampToValueAtTime(levels.voice*.56,at+.20);envelope.gain.linearRampToValueAtTime(levels.voice*.89,at+.27);envelope.gain.exponentialRampToValueAtTime(.0001,at+.46);
  for(const [from,to] of [[350,650],[1000,1200]]){const filter=ctx.createBiquadFilter();filter.type='bandpass';filter.Q.value=5;filter.frequency.setValueAtTime(from,at);filter.frequency.linearRampToValueAtTime(to,at+.3);voice.connect(filter);filter.connect(envelope);filters.push(filter)}
  envelope.connect(fx);voice.start(at);voice.stop(at+.48);voice.onended=()=>{voice.disconnect();filters.forEach(f=>f.disconnect());envelope.disconnect()};
 }
 // Wrong drink: a squeaky rat "uh-uh", two short falling vowel blips (synthesized, no sample).
 function wrongOrder(){
  if(muted||!ctx)return;
  for(const [start,from,to] of [[0,520,430],[.2,430,300]]){
   const at=ctx.currentTime+start,voice=ctx.createOscillator(),envelope=ctx.createGain(),filter=ctx.createBiquadFilter();
   voice.type='sawtooth';voice.frequency.setValueAtTime(from,at);voice.frequency.linearRampToValueAtTime(to,at+.15);
   filter.type='bandpass';filter.Q.value=4;filter.frequency.value=1300;
   envelope.gain.setValueAtTime(0,at);envelope.gain.linearRampToValueAtTime(levels.voice*.9,at+.02);envelope.gain.exponentialRampToValueAtTime(.0001,at+.16);
   voice.connect(filter);filter.connect(envelope);envelope.connect(fx);voice.start(at);voice.stop(at+.18);voice.onended=()=>{voice.disconnect();filter.disconnect();envelope.disconnect()};
  }
 }
 function slurp(){
  // Customers sip quietly: auds wanted the glug really light.
  if(playSample('glug',.12))return;
  const at=ctx.currentTime,source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();
  source.buffer=noise;filter.type='bandpass';filter.Q.value=3;filter.frequency.setValueAtTime(650,at);filter.frequency.exponentialRampToValueAtTime(1150,at+.18);filter.frequency.exponentialRampToValueAtTime(430,at+.48);
  gain.gain.setValueAtTime(0,at);gain.gain.linearRampToValueAtTime(levels.slurp,at+.06);gain.gain.setValueAtTime(levels.slurp*.69,at+.22);gain.gain.exponentialRampToValueAtTime(.0001,at+.5);
  source.connect(filter);filter.connect(gain);gain.connect(fx);source.start(at);source.stop(at+.52);source.onended=()=>{source.disconnect();filter.disconnect();gain.disconnect()};
 }
 function schedule(){if(!ctx||ctx.state!=='running'||muted||document.hidden)return;if(title)scheduleAmbience()}

 // Distant room murmur: overlapping wordless "voices" (formant-filtered noise swells) over soft room tone.
 function murmur(){
  if(murmurBuffer)return murmurBuffer;
  const rate=ctx.sampleRate,length=rate*8;murmurBuffer=ctx.createBuffer(1,length,rate);const data=murmurBuffer.getChannelData(0);
  let room=0;for(let i=0;i<length;i++){room+=.02*((Math.random()*2-1)-room);data[i]=room*.9}
  for(let voice=0;voice<14;voice++){
   const pitch=110+Math.random()*120,formant=500+Math.random()*700;let at=Math.random()*8;
   for(let words=0;words<10;words++){
    const duration=.12+Math.random()*.22,level=.025+Math.random()*.035,start=Math.floor(at*rate);
    for(let j=0;j<duration*rate;j++){const t=j/rate,env=Math.sin(Math.PI*t/duration)**2;data[(start+j)%length]+=level*env*(Math.sin(2*Math.PI*pitch*t)*.5+Math.sin(2*Math.PI*formant*t)*.35+Math.sin(2*Math.PI*formant*1.9*t)*.15)}
    at+=duration+.04+Math.random()*(Math.random()<.2?.9:.18);
   }
  }
  // Wrap-around crossfade keeps the 8 s loop seamless.
  const fade=Math.floor(rate*.25);for(let i=0;i<fade;i++){const k=i/fade;data[i]=data[i]*k+data[length-fade+i]*(1-k)}
  return murmurBuffer;
 }
 function clink(at,pitch=1,volume=.05){
  for(const [hz,decay,level] of [[2350,.09,1],[3780,.06,.55],[5620,.04,.3]]){
   const osc=ctx.createOscillator(),gain=ctx.createGain();osc.frequency.value=hz*pitch;
   gain.gain.setValueAtTime(0,at);gain.gain.linearRampToValueAtTime(volume*level,at+.002);gain.gain.exponentialRampToValueAtTime(.0001,at+decay*3);
   osc.connect(gain);gain.connect(ambience);osc.start(at);osc.stop(at+decay*3+.02);osc.onended=()=>{osc.disconnect();gain.disconnect()};
  }
 }
 function ambienceBurst(buffer,at,duration,volume,highpass){
  const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();source.buffer=buffer;source.loop=true;
  filter.type='highpass';filter.frequency.value=highpass;gain.gain.setValueAtTime(0,at);gain.gain.linearRampToValueAtTime(volume,at+.25);gain.gain.setValueAtTime(volume,at+duration-.4);gain.gain.linearRampToValueAtTime(0,at+duration);
  source.connect(filter);filter.connect(gain);gain.connect(ambience);source.start(at,Math.random());source.stop(at+duration+.05);source.onended=()=>{source.disconnect();filter.disconnect();gain.disconnect()};
 }
 // Occasional café moments: cups on saucers, the grinder, an espresso pull or the steam wand.
 function scheduleAmbience(){
  const now=ctx.currentTime;if(nextAmbience<now)nextAmbience=now+1.5;if(nextAmbience>now+.2)return;
  const at=nextAmbience,roll=Math.random();
  // Only cup-and-saucer clinks: the noise-based grinder, pump and steam bursts sounded like gusts of wind.
  clink(at,.85+Math.random()*.4);if(roll<.6)clink(at+.12+Math.random()*.1,.8+Math.random()*.3,.03);
  nextAmbience=at+2.5+Math.random()*5;
 }
 // Café ambience under the menus: murmur bed plus occasional moments, faded with the menus.
 function startAmbience(){
  if(!title||titleSource)return;
  if(!titleBus){titleBus=ctx.createGain();titleBus.connect(master);const distance=ctx.createBiquadFilter();distance.type='lowpass';distance.frequency.value=3200;ambience=ctx.createGain();ambience.gain.value=.55;ambience.connect(distance);distance.connect(titleBus)}
  titleBus.gain.cancelScheduledValues(ctx.currentTime);titleBus.gain.setValueAtTime(0,ctx.currentTime);titleBus.gain.linearRampToValueAtTime(1,ctx.currentTime+1.2);
  // Café chatter: a recorded loop ("People talking at cafe ambience", freesound_community, Pixabay Content License,
  // https://pixabay.com/sound-effects/city-people-talking-at-cafe-ambience-6159/), loudness-normalised with a crossfaded seam.
  // It follows the SFX slider. The synthesized cup clinks play on top; titleSource only marks the ambience as running.
  ambienceTrack??=mediaTrack('cafe-ambience.mp3',.12);
  if(ambienceTrack){ambienceTrack.sfx=true;fadeTrack(ambienceTrack,1,1.2);ambienceTrack.play().catch(()=>{})}
  titleSource=ctx.createBufferSource();titleSource.buffer=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);titleSource.loop=true;titleSource.connect(ambience);titleSource.start();
  nextAmbience=ctx.currentTime+2;
 }
 function stopAmbience(){if(ambienceTrack){clearInterval(ambienceTrack.fading);ambienceTrack.level=0;ambienceTrack.pause()}if(titleSource){try{titleSource.stop()}catch{}titleSource.disconnect();titleSource=null}}
 // The title track is the café's music everywhere outside a shift: menus, naming, the customiser and prep time.
 if(titleTrack)titleTrack.adopted=true;
 function playHome(){
  if(shift||muted||document.hidden)return;
  titleTrack??=mediaTrack('title-funk-gr0za.mp3',.2);if(!titleTrack)return;
  clearTimeout(homeFade);const target=title?1:CAFE_LEVEL;fadeTrack(titleTrack,target,Math.abs(titleTrack.level-target)<.05?.01:.6);if(titleTrack.paused)titleTrack.play().catch(()=>{});
 }
 function pauseMusic(){titleTrack?.pause();shiftTrack?.pause();summaryTrack?.pause();stopAmbience()}
 function setTitleScreen(on){
  if(on===title)return;title=on;clearTimeout(titleFade);
  if(titleTrack&&!titleTrack.paused&&!shift)fadeTrack(titleTrack,on?1:CAFE_LEVEL,1.8);
  if(on){if(ctx?.state==='running'&&!muted)startAmbience();return}
  if(!ctx||!titleSource){stopAmbience();return}
  // Leaving the menus: only the ambience fades; the music carries on into the café.
  const at=ctx.currentTime;titleBus.gain.cancelScheduledValues(at);titleBus.gain.setValueAtTime(titleBus.gain.value,at);titleBus.gain.linearRampToValueAtTime(0,at+1.8);fadeTrack(ambienceTrack,0,1.8);
  titleFade=setTimeout(()=>{if(!title)stopAmbience()},1900);
 }
 // Music files play straight from an <audio> element rather than through Web Audio, which Safari can leave silent.
 // Fades step the element's own volume; base is its level relative to the synthesized mix.
 function mediaTrack(file,base){
  if(typeof window.Audio!=='function')return null;
  const track=new window.Audio(new URL('./music/'+file,import.meta.url).href);track.loop=true;track.preload='auto';track.base=base;track.level=0;
  try{track.volume=0}catch{}return track;
 }
 function fadeTrack(track,to,seconds){
  if(!track)return;clearInterval(track.fading);const from=track.level,started=Date.now();
  const step=()=>{const k=Math.min(1,(Date.now()-started)/(seconds*1000));track.level=from+(to-from)*k;try{track.volume=trackVolume(track)}catch{}if(k>=1)clearInterval(track.fading)};
  step();track.fading=setInterval(step,40);
 }
 // End of shift: the jazz eases out and, once the shine has rung, auds's soft beat loop plays under the summary.
 function summaryMusic(on){
  if(on){if(summaryWanted)return;summaryWanted=true;clearTimeout(jazzRest);fadeTrack(shiftTrack,0,.8);jazzRest=setTimeout(()=>{if(summaryWanted)shiftTrack?.pause()},850);
   summaryStart=setTimeout(()=>{if(!summaryWanted)return;summaryTrack??=mediaTrack('summary-beat-loop.mp3',.08);if(!summaryTrack)return;summaryTrack.currentTime=0;summaryTrack.level=0;summaryTrack.play().catch(()=>{});fadeTrack(summaryTrack,1,.8)},1400);return}
  if(!summaryWanted)return;summaryWanted=false;clearTimeout(summaryStart);if(summaryTrack){fadeTrack(summaryTrack,0,.8);setTimeout(()=>{if(!summaryWanted)summaryTrack.pause()},850)}
 }
 // Called every frame: swaps to the jazz track while a shift runs, pausing with the game.
 // soft: the end-of-shift summary, where the jazz gives way to the beat loop (summaryMusic).
 function shiftMusic(playing,remaining=Infinity,paused=false,soft=false){
  if(!ctx)return;
  if(playing&&!shift){
   shift=true;clearTimeout(shiftFade);
   if(titleTrack&&!titleTrack.paused){fadeTrack(titleTrack,0,.8);homeFade=setTimeout(()=>{if(shift)titleTrack.pause()},850)}
   shiftTrack??=mediaTrack('shift-jazz-atlasaudio.mp3',.09);
   shiftSoft=soft;if(shiftTrack){shiftTrack.currentTime=0;shiftTrack.playbackRate=1;shiftTrack.level=0;if(!soft)fadeTrack(shiftTrack,1,.6)}if(soft)summaryMusic(true)
  }else if(!playing&&shift){
   // Ease the jazz out after the shift, then the title track comes back.
   shift=false;shiftSoft=false;summaryMusic(false);fadeTrack(shiftTrack,0,1.2);
   shiftFade=setTimeout(()=>{if(!shift){shiftTrack?.pause();if(shiftTrack)shiftTrack.playbackRate=1;if(ctx.state==='running')playHome()}},1300);return;
  }
  if(!shift||!shiftTrack)return;
  if(soft!==shiftSoft){shiftSoft=soft;if(soft)summaryMusic(true);else{summaryMusic(false);fadeTrack(shiftTrack,1,.8)}}
  const audible=ctx.state==='running'&&!muted&&!document.hidden&&!paused;
  if(!audible){if(!shiftTrack.paused)shiftTrack.pause();summaryTrack?.pause();return}
  if(soft){if(summaryTrack?.paused&&summaryTrack.level>0)summaryTrack.play().catch(()=>{});return}
  // Gradual tempo rise over the final seconds (pitch is preserved by the browser).
  const rate=soft?1:1+(TOP_SPEED-1)*Math.max(0,Math.min(1,1-remaining/SPEEDUP_SECONDS));
  if(Math.abs(shiftTrack.playbackRate-rate)>.004)shiftTrack.playbackRate=rate;
  if(shiftTrack.paused)shiftTrack.play().catch(()=>{});
 }
 function renderButton(){button.classList.toggle('is-muted',muted);button.setAttribute('aria-label',muted?'Turn sound on':'Mute music and sound effects');button.setAttribute('aria-pressed',String(!muted));button.removeAttribute('title');button.setAttribute('aria-keyshortcuts','M')}
 async function start(){try{if(muted||document.hidden)return;if(!ctx){const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio){button.hidden=true;return}ctx=new Audio();setTimeout(loadSamples,0);master=ctx.createGain();master.gain.value=.5*sfxVolume;master.connect(ctx.destination);music=ctx.createGain();music.gain.value=1.5;music.connect(master);fx=ctx.createGain();fx.gain.value=.55;fx.connect(master);noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);const data=noise.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;timer=setInterval(schedule,80)}playHome();startAmbience();if(ctx.state!=='running')await ctx.resume();startAmbience();schedule()}catch{/* Audio must never interrupt play. */}}
 function toggleSound(){muted=!muted;try{localStorage.setItem('cafe-muted',String(muted))}catch{}renderButton();if(muted){stopPhoneRing();stopMachines();pauseMusic();ctx?.suspend().catch(()=>{})}else start()}
 button.addEventListener('click',()=>{toggleSound();document.getElementById('world').focus()});
 window.addEventListener('pointerdown',e=>{if(!button.contains(e.target))start()});window.addEventListener('keydown',e=>{if(e.target?.closest?.('input,textarea,select,[contenteditable]:not([contenteditable="false"])')||e.ctrlKey||e.metaKey||e.altKey)return;if(e.key.toLowerCase()==='m'){if(!e.repeat){e.preventDefault();toggleSound()}return}if(['arrowup','arrowdown','arrowleft','arrowright','f'].includes(canonicalKey(e.key)))start()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){stopPhoneRing();stopMachines();pauseMusic();ctx?.suspend().catch(()=>{})}else start()});window.addEventListener('pagehide',()=>{clearInterval(timer);ctx?.close().catch(()=>{})});renderButton();
 function setVolume(kind,value){
  value=Math.max(0,Math.min(1,+value||0));
  if(kind==='music'){musicVolume=value;applyMusicVolume()}else{sfxVolume=value;applyMusicVolume();if(master)master.gain.setTargetAtTime(.5*sfxVolume,ctx.currentTime,.02)}
  try{localStorage.setItem(kind==='music'?'cafe-music-volume':'cafe-sfx-volume',String(value))}catch{}
  if(muted&&value>0)toggleSound();
 }
 // auds's ticking clock (Pixabay, Dragon Studio), cut to the night → dawn after Open (~1.1s).
 function nightClock(){if(muted||!ctx)return;playSample('clockTick',.8)}
 function goalDone(){if(muted||!ctx)return;playSample('goalDone',.7)}
 // Order rail tickets (auds): the game's own button whoosh when a finished ticket flies off, button click when a new one lands.
 function orderTicket(kind){try{if(muted||!ctx||ctx.state!=='running'||document.hidden)return;if(kind==='done')playSample('whoosh',.4);else playSample('click',.55)}catch{/* Tickets must never depend on audio. */}}
 // The total's rubber stamp: when the shift made a profit, the cash register's "cha-CHING" with the CHING landing on the stamp's
 // touch; otherwise the low pop thunk on the touch. hitIn = seconds until the stamp touches the paper. CHING_AT was measured in
 // register.mp3 (the bell's attack peaks 0.14s in, after the drawer's "cha"); output latency is taken off so the ear hears it on time.
 const CHING_AT=.14,POP_AT=.01;
 function stampHit(profit,hitIn=0){
  if(muted||!ctx||ctx.state!=='running'||document.hidden)return;
  const money=profit>0&&samples.register,buffer=money?samples.register:samples.tallyPop;if(!buffer)return;
  try{const source=ctx.createBufferSource(),gain=ctx.createGain(),rate=money?1:.66;source.buffer=buffer;source.playbackRate.value=rate;gain.gain.value=money?.55:.42;
   const now=ctx.currentTime,at=now+hitIn-(money?CHING_AT:POP_AT)/rate-(ctx.outputLatency||ctx.baseLatency||0);
   source.connect(gain);gain.connect(fx);source.onended=()=>{source.disconnect();gain.disconnect()};
   if(at>=now)source.start(at);else source.start(now,Math.min(buffer.duration,(now-at)*rate));
  }catch{/* Sound must never block the summary. */}
 }
 // auds's pop recording plays for each line of the end-of-shift tally, softly, nudged up in pitch line by line so it never sounds the same twice.
 function tallyPop(step=0,kind='sale'){
  if(muted||!ctx||ctx.state!=='running'||document.hidden)return;const buffer=samples.tallyPop;if(!buffer)return;
  try{const source=ctx.createBufferSource(),gain=ctx.createGain();source.buffer=buffer;
   source.playbackRate.value=kind==='stamp'?.66:kind==='cost'?.82:Math.min(1.35,.96+step*.045)*(.97+Math.random()*.06);gain.gain.value=kind==='stamp'?.42:.3;
   source.connect(gain);gain.connect(fx);source.onended=()=>{source.disconnect();gain.disconnect()};source.start();
  }catch{/* Sound must never block the summary. */}
 }
 return {goalDone,nightClock,orderTicket,tallyPop,stampHit,wrongOrder,get muted(){return muted},get musicVolume(){return musicVolume},get sfxVolume(){return sfxVolume},setVolume,toggleSound,setTitleScreen,start,shiftMusic,stopCoffeeSounds,stopCloverSpeech,async cloverSpeak(syllable=0,voice=1){
  // Original short vowel-like dog chatter, pitched per syllable; no sampled voices.
  const generation=cloverGeneration;try{await start();if(generation!==cloverGeneration||!ctx||ctx.state!=='running'||muted||document.hidden)return;
   const at=ctx.currentTime,osc=ctx.createOscillator(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();
   const pitch=[235,310,265,355,285,245][Math.floor(syllable/2)%6]*voice;osc.type='triangle';osc.frequency.setValueAtTime(pitch,at);osc.frequency.exponentialRampToValueAtTime(pitch*.72,at+.065);
   filter.type='bandpass';filter.frequency.value=[850,1200,1650][syllable%3];filter.Q.value=1.2;gain.gain.setValueAtTime(0,at);gain.gain.linearRampToValueAtTime(.22,at+.009);gain.gain.exponentialRampToValueAtTime(.001,at+.075);
   osc.connect(filter);filter.connect(gain);gain.connect(fx);cloverSources.add(osc);osc.onended=()=>{cloverSources.delete(osc);osc.disconnect();filter.disconnect();gain.disconnect()};osc.start(at);osc.stop(at+.085);
  }catch{/* Chatter must never interrupt the conversation. */}
 },async kitchenPlace(){
  try{await start();if(!ctx||ctx.state!=='running'||muted||document.hidden)return;pop(95,.10);rustle(.07,.035,220)}catch{/* Placement must never depend on audio. */}
 },async buttonPress(kind){
  // Start buttons pop (the title Start adds the cat-smile shine) and whoosh once their screen leaves (game.js);
  // the start-shift mug whooshes; main buttons click; minor controls get the light click.
  try{if(kind==='whoosh'){await start();if(ctx?.state==='running'&&!muted&&!document.hidden)playSample('whoosh',.5);return}
   if(kind==='start'||kind==='title'||kind==='pop'){await start();if(!ctx||ctx.state!=='running'||muted||document.hidden)return;if(!samples.titlePop)await sampleLoads.titlePop;playSample('titlePop',.55);if(kind==='title')playSample('smile',.3,ctx.currentTime+.05);return}
   const name=kind==='key'?'whoosh':kind==='select'?'select':'click';await start();if(!ctx||ctx.state!=='running'||muted||document.hidden)return;if(!samples[name])await sampleLoads[name];if(kind==='key')playSample(name,.5);else if(kind==='select')playSample(name,.8);else{playSample(name,.9);pop(170,.12)}}catch{/* Buttons must never depend on audio. */}
 },menuHover(){
  // Title menu Start/Load hover: one soft cup clink (auds's Pixabay "cup clink" recording, first hit, trimmed and quietened).
  // Only plays once audio is already running: hovering alone is not a gesture that can unlock sound.
  try{if(!ctx||ctx.state!=='running'||muted||document.hidden)return;playSample('hoverClink',.35)}catch{/* Hover must never depend on audio. */}
 },sinkWater,matchaWhisk,async trash(){
  try{await start();if(!ctx||ctx.state!=='running'||muted||document.hidden)return;quietDropUntil=ctx.currentTime+.4;playSample('bin',.5)}catch{/* The bin must never depend on audio. */}
 },async stationUse(){
  try{await start();if(!ctx||ctx.state!=='running'||muted||document.hidden)return;playSample('stationUse',.45)}catch{/* Stations must never depend on audio. */}
 },async fridgeDoor(kind){
  try{await start();if(!ctx||ctx.state!=='running'||muted||document.hidden)return;playSample(kind==='open'?'fridgeOpen':'fridgeClose',kind==='open'?.5:.4)}catch{/* The fridge must never depend on audio. */}
 },async coffeeAction(kind){
  const generation=coffeeGeneration;await start();if(!ctx||ctx.state!=='running'||muted||document.hidden||generation!==coffeeGeneration)return;
  if(kind==='grind')grinder();
  // Coffee mini game holds: the recorded grinder or machine hum loops for as long as the beat is held.
  else if(kind==='grind-hold'||kind==='pull'){if(!loopCoffee(kind==='pull'?'machine':'grind',kind==='pull'?.4:.55)&&kind==='grind-hold')grinder()}
  else if(kind==='tamp-hold'){pop(115,.15);rustle(.07,.06,550)}
  else if(kind==='hold-stop')stopCoffeeSounds();
  else if(kind==='sweet')playSample('goalDone',.55);
  else if(kind==='perfect-shot')playSample('smile',.5);
  else if(kind==='tamp'){pop(115,.15);rustle(.07,.06,550)}
  else if(kind==='lock'){pop(240,.23);rustle(.08,.09,1900)}
  else if(kind==='place'){pop(170,.13);rustle(.06,.05,1300)}
 },async roundCue(kind){
  try{await start();if(!ctx||ctx.state!=='running'||muted)return;const at=ctx.currentTime;
   // A shift ends with auds's recorded shine; the synth chime stays as the fallback.
   if(kind==='end'&&playSample('shine',.55))return;
   if(kind==='start'&&playSample('bell',.5))return;
   const notes=kind==='start'?[72,76,79,84]:[79,76,72,60];
   notes.forEach((note,i)=>{tone(note,at+i*.15,i===3?.8:.3,.20,fx,'sine');tone(note+12,at+i*.15,.22,.045,fx,'triangle')});
  }catch{/* Round transitions must never depend on audio. */}
 },async phoneRing(){
  try{
   stopPhoneRing();const generation=ringGeneration;await start();if(!ctx||ctx.state!=='running'||muted||document.hidden||generation!==ringGeneration)return;
   if(!ringBuffer){const samples=phoneRingtoneSamples(ctx.sampleRate);ringBuffer=ctx.createBuffer(1,samples.length,ctx.sampleRate);ringBuffer.getChannelData(0).set(samples)}
   const source=ctx.createBufferSource(),gain=ctx.createGain();source.buffer=ringBuffer;gain.gain.value=.85;source.connect(gain);gain.connect(fx);ringSource=source;ringGain=gain;
   source.onended=()=>{source.disconnect();gain.disconnect();if(ringSource===source)ringSource=ringGain=null};source.start();
  }catch{}
 },stopPhoneRing(){stopPhoneRing()
 },async purchase(){
  try{await start();if(!ctx||ctx.state!=='running'||muted)return;const at=ctx.currentTime;
   if(!samples.register)await sampleLoads.register;if(playSample('register',.5))return;
   rustle(.09,.12,2400);tone(84,at,.14,.22,fx,'triangle');tone(91,at+.10,.42,.25,fx,'sine');tone(96,at+.11,.30,.10,fx,'sine');
  }catch{/* Sound must not interrupt a purchase. */}
 },update(state,customers,moving,washing,paused){
  if(paused){sinkWater(false);matchaWhisk(false)}
  const now=ctx?.currentTime??0,current={held:state.held,out:state.loose?.['order-counter'],brew:state.brew?.remaining??null,sink:state.sinkCup,brew2:state.brew2?.remaining??null,sink2:state.sinkCup2,money:customers.money,returns:state.returns.length,phases:customers.people.map(p=>p.phase)};
  const machines=state.machineVersion?state.stations.filter(m=>m.slots):null;
  // Milk dropped into a coffee machine or matcha (by you or staff) starts a steam timer: pour sound when one appears.
  current.milkIn=machines?machines.flatMap(m=>[...(m.milk?.remaining>0?[m.id+':milk']:[]),...(m.slots??[]).flatMap((slot,i)=>slot.production?.milkRemaining>0?[m.id+':'+i]:[])]):[...(state.milk?.remaining>0?['milk']:[]),...(state.matcha?.milkRemaining>0?['matcha']:[])];
  if(machines)current.outputs=Object.fromEntries(machines.flatMap(m=>m.slots.map((slot,i)=>[m.id+':'+i,slot.production==='clean'||!!(slot.production&&(slot.production.poured||(!slot.production.manual&&slot.production.remaining===0)))])));
  const audible=ctx?.state==='running'&&!muted&&!paused;
  if(ctx){machine('milk',audible&&((machines?machines.some(m=>m.milk?.remaining>0||m.slots?.some(s=>s.production?.milkRemaining>0)):state.milk?.remaining>0)||(state.staff?.members??(state.staff?.hired?[state.staff]:[])).some(p=>p.onDuty&&p.task?.phase==='steam')));machine('steam',audible&&(machines?machines.filter(m=>m.type==='coffee').flatMap(m=>m.slots.map(s=>s.production)):[state.brew,state.brew2]).some(b=>b&&b.remaining>0&&!b.manual&&!b.waiting));machine('wash',audible&&(machines?machines.some(m=>m.type==='sink'&&m.slots.some(s=>s.production==='dirty')&&(m.level>1||washing)):washing&&(current.sink==='dirty'||current.sink2==='dirty')))}
  if(audible&&previous){
   if(previous.held&&current.held&&!containsIngredient(previous.held,'ice')&&addIngredient(previous.held,'ice')===current.held){iceClatter()}
   if(current.money>previous.money)happyCustomer();
   const coffeeToOut=['coffee','matcha'].includes(previous.held)&&(current.out===previous.held&&previous.out!==previous.held||current.money>previous.money);
   if(previous.held&&current.held&&addColdMilk(previous.held)===current.held)coldMilkPour();
   if(current.milkIn.some(key=>!previous.milkIn?.includes(key)))milkPour();
   if(!previous.held&&current.held){itemPop(true);if(current.held==='milk')rustle(.12,.10,650)}
   if(previous.held&&!current.held&&!coffeeToOut)itemPop(false);
   if(machines?Object.entries(current.outputs).some(([id,ready])=>ready&&previous.outputs?.[id]===false):(current.brew===0&&previous.brew>0)||(current.sink==='clean'&&previous.sink==='dirty')||(current.brew2===0&&previous.brew2>0)||(current.sink2==='clean'&&previous.sink2==='dirty'))pop(190,levels.ready);
   if(current.returns>previous.returns)pop(120,levels.returned);
   current.phases.forEach((phase,i)=>{if(phase==='drinking'&&previous.phases[i]!=='drinking')slurp()});
   if(moving&&now-lastStep>.29){rustle(.09,levels.step,160);lastStep=now}
  }
  previous=current;
 }};
}
