const screen=document.getElementById('loading');
const play=document.getElementById('openingPlay');
play.hidden=true;play.disabled=true;play.textContent='New';
const status=document.getElementById('openingStatus');
const progress=document.getElementById('openingProgress');
const retry=document.getElementById('openingRetry');
const choices=document.createElement('div');choices.className='opening-menu';choices.hidden=true;
for(const [label,handler] of [['Load game','onSaved'],['Multiplayer','onMultiplayer'],['Settings','onAudio']]){const button=document.createElement('button');button.textContent=label;button.onclick=()=>window.maoOpening[handler]?.();if(handler==='onSaved')button.id='openingSaved';if(handler==='onMultiplayer')button.id='openingMultiplayer';choices.append(button)}
play.after(choices);
const started=performance.now();
let failed=false,leaving=false,village=null;
const stopVillage=()=>{village?.dispose();village=null};
screen.showModal();
screen.addEventListener('cancel',event=>event.preventDefault());
screen.addEventListener('keydown',event=>event.stopPropagation());
window.maoOpening={
  onPlay:null,
  dismiss(){stopVillage();screen.close();screen.hidden=true},
  ready(){
    setTimeout(()=>{
      if(failed||leaving)return;
      if(window.maoOpening.resume&&window.maoOpening.onPlay){
        leaving=true;
        window.maoOpening.dismiss();
        window.maoOpening.onPlay();
        return;
      }
      stopVillage();
      screen.classList.add('is-loaded');
      progress.setAttribute('aria-valuenow','100');
      status.textContent='Your little café is ready.';
      play.hidden=false;play.disabled=false;choices.hidden=false;document.getElementById('openingSaved').disabled=!window.maoOpening.hasSaves?.();
      play.focus({preventScroll:true});
    },Math.max(0,4000-(performance.now()-started)));
  }
};
play.addEventListener('click',()=>{
  if(leaving||play.disabled||!window.maoOpening.onPlay)return;
  leaving=true;
  screen.classList.add('is-leaving');
  setTimeout(()=>{
    screen.close();screen.hidden=true;
    window.maoOpening.onPlay();
  },matchMedia('(prefers-reduced-motion: reduce)').matches?0:350);
});
retry.addEventListener('click',()=>location.reload());
import('./game.js?v=cold-milk-audio3').catch(error=>{
  console.error('Unable to open the café',error);
  failed=true;stopVillage();progress.hidden=true;play.hidden=true;retry.hidden=false;
  status.classList.remove('sr-only');
  status.textContent='The kitchen couldn’t open. Please reload, or try a browser with 3D graphics enabled.';
  retry.focus();
});

// The decorative scene must never prevent the actual game from opening.
import('./opening-village.js?v=barista-handoff1').then(({createOpeningVillage})=>{
  if(failed||leaving||screen.classList.contains('is-loaded'))return;
  village=createOpeningVillage(document.getElementById('openingVillage'));
}).catch(error=>console.warn('Loading miniature unavailable',error));
for(const [delay,text] of [[500,'Stocking the fridge room…'],[1000,'Setting the dining tables…'],[1600,'Making room for your imagination…']]){
  setTimeout(()=>{if(!failed&&!leaving&&!screen.classList.contains('is-loaded'))status.textContent=text},delay);
}
