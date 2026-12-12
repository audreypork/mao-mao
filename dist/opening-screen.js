// Title music starts as early as the browser allows: it tries to play straight away (allowed for sites the
// player visits often) and otherwise on the very first click, tap or key press, even before the game finishes
// loading. The file starts buffering once the loading cat is on screen, so it doesn't hold up the loader. audio.js adopts this track once the game loads.
const titleMusic=(()=>{
  let muted=false;try{muted=localStorage.getItem('cafe-muted')==='true'}catch{}
  if(typeof Audio!=='function')return null;
  const track=new Audio('music/title-funk-gr0za.mp3');
  track.loop=true;track.preload='none';track.base=.2;track.level=1;
  let music=1;try{const v=parseFloat(localStorage.getItem('cafe-music-volume'));if(Number.isFinite(v))music=Math.max(0,Math.min(1,v))}catch{}
  track.volume=track.base*music;
  const events=['pointerdown','pointerup','touchend','click','keydown'];
  const stop=()=>events.forEach(name=>window.removeEventListener(name,begin,true));
  function begin(){if(muted||track.adopted||!track.paused)return stop();track.play().then(stop,()=>{})}
  events.forEach(name=>window.addEventListener(name,begin,true));
  // The no-click autoplay try waits until the loading cat is on screen (see below), so the download doesn't hold it up.
  track.tryPlay=begin;
  // Loading a save (or leaving to the menu) reloads the page: pick the title music up where it was instead of starting it over.
  try{const saved=JSON.parse(sessionStorage.getItem('mao-music-resume')||'null');sessionStorage.removeItem('mao-music-resume');
   if(saved&&Date.now()-saved.at<20000&&!muted){track.preload='auto';track.addEventListener('loadedmetadata',()=>{const at=saved.time+(Date.now()-saved.at)/1000;try{track.currentTime=track.duration?at%track.duration:at}catch{}},{once:true});track.load();begin()}}catch{}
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
let failed=false,leaving=false,walk=null,walkShownAt=0,holding=false,heldOnce=false;
const MIN_RUN=1800;
const stopWalk=()=>{walk?.dispose();walk=null};
const stopScene=()=>window.maoOpening.stopScene?.();
screen.showModal();
screen.addEventListener('cancel',event=>event.preventDefault());
screen.addEventListener('keydown',event=>event.stopPropagation());
window.maoOpening={
  onPlay:null,
  dismiss(){stopWalk();stopScene();screen.close();screen.hidden=true},
  // Back from a screen that comes before the café (e.g. Esc while naming it): the main menu again, no reload.
  show(){leaving=false;screen.classList.remove('is-leaving');screen.hidden=false;if(!screen.open)screen.showModal();window.maoOpening.showScene?.();document.activeElement?.blur?.()},
  ready(){
      if(failed||leaving||holding||screen.classList.contains('is-loaded'))return;
      if(window.maoOpening.resume&&window.maoOpening.onPlay){
        leaving=true;
        window.maoOpening.dismiss();
        window.maoOpening.onPlay();
        return;
      }
      // Loading done: straight into the main menu, once the running cat has had a moment on screen.
      // Always let the bar visibly run to the end before handing over.
      const wait=walkShownAt&&!heldOnce?Math.max(300,MIN_RUN-(performance.now()-walkShownAt)):0;
      if(wait>0){
        // Build the menu's garden behind the loader now, and open the menu once it has drawn (at most 1.5s), so buttons and art arrive together.
        window.maoOpening.showScene?.();
        const fill=progress.querySelector?.('span');if(fill){fill.style.transition='width .28s ease-out';fill.style.width='100%'}
        if(!holding){holding=true;const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
          Promise.all([sleep(wait),Promise.race([sceneDrawn,sleep(1500)])]).then(()=>{holding=false;heldOnce=true;window.maoOpening.ready()})}
        return}
      stopWalk();
      screen.classList.add('is-loaded');
      progress.setAttribute('aria-valuenow','100');
      status.textContent='Your little café is ready.';
      window.maoOpening.showScene?.();
      // Garden first, then the front cat pops up a beat later.
      heroCue=performance.now()+380;titleScene?.revealHero?.(380);
      play.hidden=false;play.disabled=false;choices.hidden=false;settings.hidden=false;document.getElementById('openingSaved').disabled=!window.maoOpening.hasSaves?.();
      play.focus({preventScroll:true});
  }
};
play.addEventListener('click',()=>{
  if(leaving||play.disabled||!window.maoOpening.onPlay)return;
  leaving=true;
  const go=()=>{stopScene();screen.close();screen.hidden=true;window.maoOpening.onPlay()};
  // The coffee-cup wipe (cup-wipe.js) carries the player from the menu into naming their café.
  if(window.maoCupWipe){window.maoCupWipe(go,{at:'.cafe-naming-sign'});return}
  screen.classList.add('is-leaving');
  setTimeout(go,matchMedia('(prefers-reduced-motion: reduce)').matches?0:350);
});
retry.addEventListener('click',()=>location.reload());

// The garden behind the main menu is decoration: if it can't load, the menu still works.
let titleScene=null,heroCue=null,markSceneDrawn=()=>{};
const sceneDrawn=new Promise(resolve=>markSceneDrawn=resolve);
window.maoOpening.showScene=()=>{
  if(titleScene||leaving)return;
  const host=document.createElement('div');host.className='title-scene';host.setAttribute('aria-hidden','true');screen.prepend(host);
  titleScene={dispose(){host.remove()}};
  import('./title-scene.js?v=hero-pop1').then(({createTitleScene})=>{
    if(leaving||!titleScene)return;
    titleScene=createTitleScene(host,{reducedMotion:matchMedia('(prefers-reduced-motion: reduce)').matches,holdHero:true}).start();
    if(heroCue!==null)titleScene.revealHero(Math.max(0,heroCue-performance.now()));
    const dispose=titleScene.dispose;titleScene.dispose=()=>{dispose();host.remove()};
    // Fade and slide the garden in once its first frames are drawn, so building it never shows as a jump.
    requestAnimationFrame(()=>requestAnimationFrame(()=>{host.classList.add('is-shown');markSceneDrawn()}));
  }).catch(error=>{markSceneDrawn();console.warn('Title garden unavailable',error)});
};
window.maoOpening.stopScene=()=>{titleScene?.dispose();titleScene=null};

// Browser-only from here.
// The scurrying cat is decoration: it must never prevent the actual game from opening.
// It loads first so it is already running while the much bigger game downloads; the game never waits more than 1.5s for it.
const walkReady=import('./loading-walk.js?v=mystery-cup1').then(({createLoadingWalk})=>{
  if(failed||leaving||screen.classList.contains('is-loaded'))return;
  walk=createLoadingWalk(document.getElementById('openingWalk'),{reducedMotion:matchMedia('(prefers-reduced-motion: reduce)').matches});
  walkShownAt=performance.now();
  // Fetch the menu's garden while the cat runs, so the menu doesn't wait on the download.
  import('./title-scene.js?v=hero-pop1').catch(()=>{});
}).catch(error=>console.warn('Loading walk unavailable',error));
Promise.race([walkReady,new Promise(resolve=>setTimeout(resolve,1500))]).then(()=>{
  if(titleMusic&&titleMusic.paused&&titleMusic.readyState===0){titleMusic.preload='auto';titleMusic.load();titleMusic.tryPlay()}
  return import('./game.js?v=tray2').catch(error=>{
  console.error('Unable to open the café',error);
  failed=true;stopWalk();screen.classList.add('has-error');progress.hidden=true;play.hidden=true;retry.hidden=false;
  status.classList.remove('sr-only');
  status.textContent='The kitchen couldn’t open. Please reload, or try a browser with 3D graphics enabled.';
  retry.focus();
});
});
for(const [delay,text] of [[500,'Stocking the fridge room…'],[1000,'Setting the dining tables…'],[1600,'Making room for your imagination…']]){
  setTimeout(()=>{if(!failed&&!leaving&&!screen.classList.contains('is-loaded'))status.textContent=text},delay);
}

// The loading bar is an estimate: it eases toward 90% while the game downloads and fills when the menu opens.
const bar=progress.querySelector('span'),barStart=performance.now();let barValue=0;
(function fillBar(){
  // Stops once loading is done (the bar then runs to the end), and never moves backwards.
  if(failed||leaving||holding||screen.classList.contains('is-loaded'))return;
  const value=Math.max(barValue,90*(1-Math.exp(-(performance.now()-barStart)/2600)));barValue=value;
  if(bar)bar.style.width=value+'%';progress.setAttribute('aria-valuenow',String(Math.round(value)));
  requestAnimationFrame(fillBar);
})();
