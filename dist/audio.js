// Original, gently swung café music and synthesized sounds: no audio downloads.
export function createCafeAudio(button){
 let ctx,master,music,fx,noise,muted=false,timer,nextBeat=0,beat=0,previous=null,lastStep=0,lastWater=0,lastBrew=0;
 try{muted=localStorage.getItem('cafe-muted')==='true'}catch{}
 const chords=[[48,55,59,64],[45,52,55,60],[41,48,52,57],[43,50,53,59]];
 const melody=[[76,0,74,71,0,67,71,74],[72,0,71,67,0,64,67,71],[69,0,72,76,0,72,69,67],[71,0,69,67,0,62,67,74]];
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
 function schedule(){if(!ctx||ctx.state!=='running'||muted||document.hidden)return;
  while(nextBeat<ctx.currentTime+.15){const bar=Math.floor(beat/8)%4,step=beat%8,chord=chords[bar];
   if(step===0){chord.forEach((n,i)=>tone(n,nextBeat+i*.025,2.8,.047));tone(chord[0]-12,nextBeat,1.8,.07)}
   const note=melody[bar][step];if(note){tone(note,nextBeat,1.35,.065);tone(note+12,nextBeat,.45,.008)}
   if(step===4)tone(chord[1]-12,nextBeat,1.2,.045);
   nextBeat+=step%2?.37:.43;beat++;
  }
 }
 function renderButton(){button.textContent=muted?'♫ Off':'♫ On';button.setAttribute('aria-label',muted?'Turn sound on':'Mute music and sound effects');button.setAttribute('aria-pressed',String(!muted))}
 async function start(){try{if(muted||document.hidden)return;if(!ctx){const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio){button.hidden=true;return}ctx=new Audio();master=ctx.createGain();master.gain.value=.5;master.connect(ctx.destination);music=ctx.createGain();music.gain.value=.48;music.connect(master);fx=ctx.createGain();fx.gain.value=.55;fx.connect(master);noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);const data=noise.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;timer=setInterval(schedule,80)}if(ctx.state!=='running'){await ctx.resume();nextBeat=ctx.currentTime+.08}schedule()}catch{/* Audio must never interrupt play. */}}
 button.addEventListener('click',()=>{muted=!muted;try{localStorage.setItem('cafe-muted',String(muted))}catch{}renderButton();if(muted)ctx?.suspend().catch(()=>{});else start();document.getElementById('world').focus()});
 window.addEventListener('pointerdown',e=>{if(!button.contains(e.target))start()});window.addEventListener('keydown',e=>{if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','f','F'].includes(e.key))start()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)ctx?.suspend().catch(()=>{});else start()});window.addEventListener('pagehide',()=>{clearInterval(timer);ctx?.close().catch(()=>{})});renderButton();
 return {update(state,customers,moving,washing,paused){
  const now=ctx?.currentTime??0,current={held:state.held,brew:state.brew?.remaining??null,sink:state.sinkCup,money:customers.money,returns:state.returns.length};
  if(ctx?.state==='running'&&!muted&&!paused&&previous){
   if(current.money>previous.money){[76,79,84].forEach((n,i)=>tone(n,now+i*.09,.55,.12,fx))}
   if(current.held!==previous.held){tone(83,now,.12,.055,fx);tone(90,now+.025,.09,.025,fx)}
   if((current.brew===0&&previous.brew>0)||(current.sink==='clean'&&previous.sink==='dirty')){tone(79,now,.45,.08,fx);tone(84,now+.12,.65,.065,fx)}
   if(current.returns>previous.returns)tone(81,now,.18,.06,fx);
   if(moving&&now-lastStep>.29){rustle(.09,.13,220);lastStep=now}
   if(washing&&now-lastWater>.16){rustle(.23,.10,1500);tone(70+Math.random()*12,now,.065,.022,fx);lastWater=now}
   if(current.brew>0&&now-lastBrew>.23){rustle(.29,.055,650);tone(43,now,.2,.025,fx);lastBrew=now}
  }
  previous=current;
 }};
}
