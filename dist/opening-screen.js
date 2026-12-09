// Title music starts as early as the browser allows: it tries to play straight away (allowed for sites the
// player visits often) and otherwise on the very first click, tap or key press, even before the game finishes
// loading. The file is buffered from the moment the page opens. audio.js adopts this track once the game loads.
const titleMusic=(()=>{
  let muted=false;try{muted=localStorage.getItem('cafe-muted')==='true'}catch{}
  if(typeof Audio!=='function')return null;
  const track=new Audio('music/title-funk-gr0za.mp3');
  track.loop=true;track.preload='auto';track.base=.2;track.level=1;track.volume=track.base;track.load();
  const events=['pointerdown','pointerup','touchend','click','keydown'];
  const stop=()=>events.forEach(name=>window.removeEventListener(name,begin,true));
  function begin(){if(muted||track.adopted||!track.paused)return stop();track.play().then(stop,()=>{})}
  events.forEach(name=>window.addEventListener(name,begin,true));
  begin();
  return track;
})();
window.maoTitleTrack=titleMusic;
const screen=document.getElementById('loading');
const play=document.getElementById('openingPlay');
play.hidden=true;play.disabled=true;play.className='mug mug-start';
play.innerHTML='Start<span class="mug-handle" aria-hidden="true"></span>';
const status=document.getElementById('openingStatus');
const progress=document.getElementById('openingProgress');
const retry=document.getElementById('openingRetry');
const choices=document.createElement('div');choices.className='opening-menu';choices.hidden=true;
// Menu buttons are coffee mugs; the cat peeking out of Start lives in opening-screen.css.
for(const [label,handler,id] of [['Load','onSaved','openingSaved'],['Multiplayer','onMultiplayer','openingMultiplayer']]){const button=document.createElement('button');button.type='button';button.id=id;button.className='mug mug-secondary';button.innerHTML=label+'<span class="mug-handle" aria-hidden="true"></span>';button.onclick=()=>window.maoOpening[handler]?.();choices.append(button)}
const startStage=document.createElement('div');startStage.className='mug-stage';
const startCat=document.createElement('span');startCat.className='mug-cat';startCat.setAttribute('aria-hidden','true');
play.after(startStage);startStage.append(play);startStage.append(startCat);startStage.after(choices);
const settings=document.createElement('button');settings.type='button';settings.id='openingSettings';settings.className='opening-gear';settings.hidden=true;settings.setAttribute('aria-label','Settings');
settings.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" fill="currentColor" d="M20.39 10.12 L23.11 10.55 L23.11 13.45 L20.39 13.88 L19.26 16.61 L20.88 18.83 L18.83 20.88 L16.61 19.26 L13.88 20.39 L13.45 23.11 L10.55 23.11 L10.12 20.39 L7.39 19.26 L5.17 20.88 L3.12 18.83 L4.74 16.61 L3.61 13.88 L0.89 13.45 L0.89 10.55 L3.61 10.12 L4.74 7.39 L3.12 5.17 L5.17 3.12 L7.39 4.74 L10.12 3.61 L10.55 0.89 L13.45 0.89 L13.88 3.61 L16.61 4.74 L18.83 3.12 L20.88 5.17 L19.26 7.39 Z M12 8.4 A3.6 3.6 0 1 0 12 15.6 A3.6 3.6 0 1 0 12 8.4 Z"></path></svg>';
settings.onclick=()=>window.maoOpening.onAudio?.();
screen.append(settings);
const prompt=document.getElementById('openingPrompt');
let failed=false,leaving=false,waiting=false,walk=null;
const stopWalk=()=>{walk?.dispose();walk=null};
const stopScene=()=>window.maoOpening.stopScene?.();
screen.showModal();
screen.addEventListener('cancel',event=>event.preventDefault());
screen.addEventListener('keydown',event=>event.stopPropagation());
window.maoOpening={
  onPlay:null,
  dismiss(){stopWalk();stopScene();screen.close();screen.hidden=true},
  ready(){
      if(failed||leaving||waiting)return;
      if(window.maoOpening.resume&&window.maoOpening.onPlay){
        leaving=true;
        window.maoOpening.dismiss();
        window.maoOpening.onPlay();
        return;
      }
      // The cat finishes its walk, waves, and waits for one click. That click is also what lets the title music play.
      waiting=true;
      progress.setAttribute('aria-valuenow','100');
      status.textContent='Your little café is ready.';
      const showPrompt=()=>{if(!waiting)return;screen.classList.add('is-ready');prompt.hidden=false};
      if(walk)walk.finish().then(showPrompt);else showPrompt();
  },
  enterMenu(){
      if(!waiting||leaving)return;
      waiting=false;
      stopWalk();
      prompt.hidden=true;
      screen.classList.remove('is-ready');
      screen.classList.add('is-loaded');
      window.maoOpening.showScene?.();
      play.hidden=false;play.disabled=false;choices.hidden=false;settings.hidden=false;document.getElementById('openingSaved').disabled=!window.maoOpening.hasSaves?.();
      play.focus({preventScroll:true});
  }
};
// Click anywhere, or press any key, once loading is done. Keys act on release so the same press can't also hit Start.
screen.addEventListener('click',()=>{if(waiting)window.maoOpening.enterMenu()});
screen.addEventListener('keyup',event=>{if(waiting&&!event.repeat)window.maoOpening.enterMenu()});
play.addEventListener('click',()=>{
  if(leaving||play.disabled||!window.maoOpening.onPlay)return;
  leaving=true;
  screen.classList.add('is-leaving');
  setTimeout(()=>{
    stopScene();screen.close();screen.hidden=true;
    window.maoOpening.onPlay();
  },matchMedia('(prefers-reduced-motion: reduce)').matches?0:350);
});
retry.addEventListener('click',()=>location.reload());
import('./game.js?v=cat-customiser6').catch(error=>{
  console.error('Unable to open the café',error);
  failed=true;stopWalk();prompt.hidden=true;progress.hidden=true;play.hidden=true;retry.hidden=false;
  status.classList.remove('sr-only');
  status.textContent='The kitchen couldn’t open. Please reload, or try a browser with 3D graphics enabled.';
  retry.focus();
});

// The garden behind the main menu is decoration: if it can't load, the menu still works.
let titleScene=null;
window.maoOpening.showScene=()=>{
  if(titleScene||leaving)return;
  const host=document.createElement('div');host.className='title-scene';host.setAttribute('aria-hidden','true');screen.prepend(host);
  titleScene={dispose(){host.remove()}};
  import('./title-scene.js?v=cat-customiser6').then(({createTitleScene})=>{
    if(leaving||!titleScene)return;
    titleScene=createTitleScene(host,{reducedMotion:matchMedia('(prefers-reduced-motion: reduce)').matches}).start();
    const dispose=titleScene.dispose;titleScene.dispose=()=>{dispose();host.remove()};
  }).catch(error=>console.warn('Title garden unavailable',error));
};
window.maoOpening.stopScene=()=>{titleScene?.dispose();titleScene=null};

// The walking cat is decoration: it must never prevent the actual game from opening.
const stones=Array.from({length:9},()=>{const stone=document.createElement('span');stone.className='walk-stone';return stone});
document.querySelector('#openingWalk .walk-stones')?.append(...stones);
import('./loading-walk.js?v=loading-walk1').then(({createLoadingWalk})=>{
  if(failed||leaving||waiting||screen.classList.contains('is-loaded'))return;
  walk=createLoadingWalk(document.getElementById('openingWalk'),stones,{reducedMotion:matchMedia('(prefers-reduced-motion: reduce)').matches});
}).catch(error=>console.warn('Loading walk unavailable',error));
for(const [delay,text] of [[500,'Stocking the fridge room…'],[1000,'Setting the dining tables…'],[1600,'Making room for your imagination…']]){
  setTimeout(()=>{if(!failed&&!leaving&&!waiting&&!screen.classList.contains('is-loaded'))status.textContent=text},delay);
}
