const screen=document.getElementById('loading');
const play=document.getElementById('openingPlay');
const status=document.getElementById('openingStatus');
const progress=document.getElementById('openingProgress');
const retry=document.getElementById('openingRetry');
const started=performance.now();
let failed=false,leaving=false;
screen.showModal();
screen.addEventListener('cancel',event=>event.preventDefault());
screen.addEventListener('keydown',event=>event.stopPropagation());
window.maoOpening={
  onPlay:null,
  ready(){
    setTimeout(()=>{
      if(failed)return;
      screen.classList.add('is-loaded');
      progress.setAttribute('aria-valuenow','100');
      status.textContent='Your little café is ready.';
      play.disabled=false;
      play.focus({preventScroll:true});
      if(window.maoOpening.resume)play.click();
    },Math.max(0,1200-(performance.now()-started)));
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
import('./game.js?v=settings1').catch(error=>{
  console.error('Unable to open the café',error);
  failed=true;progress.hidden=true;play.hidden=true;retry.hidden=false;
  status.classList.remove('sr-only');
  status.textContent='The kitchen couldn’t open. Please reload, or try a browser with 3D graphics enabled.';
  retry.focus();
});
