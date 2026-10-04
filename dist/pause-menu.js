export function createPauseMenu({canOpen,onPause,onResume,onChange,onExit,onKitchen,soundButton}){
 let local=false,remote=false,previousFocus=null;
 const dialog=document.createElement('dialog');dialog.className='pause-settings';dialog.setAttribute('aria-labelledby','pauseTitle');
 dialog.innerHTML='<div class="pause-card"><h1 id="pauseTitle">Settings</h1><button type="button" class="settings-resume">Resume</button></div>';
 document.body.append(dialog);const button=dialog.querySelector('button');
 if(soundButton){soundButton.classList.add('settings-sound');const label=document.createElement('span');label.textContent='Sound';soundButton.append(label);dialog.querySelector('.pause-card').append(soundButton)}
 if(onKitchen){const kitchen=document.createElement('button');kitchen.textContent='Return to kitchen';kitchen.onclick=()=>{onKitchen();resume()};dialog.querySelector('.pause-card').append(kitchen)}
 if(onExit){const exit=document.createElement('button');exit.textContent='Exit to main menu';exit.onclick=onExit;dialog.querySelector('.pause-card').append(exit)}
 function sync(){
  if(local||remote){if(!dialog.open){previousFocus=document.activeElement;onPause();dialog.showModal();button.focus()}button.disabled=remote&&!local;}
  else if(dialog.open){dialog.close();onResume();if(previousFocus?.isConnected)previousFocus.focus({preventScroll:true})}
 }
 function setLocal(value){if(local===value)return;local=value;sync();onChange(local)}
 function open(){if(!canOpen())return;setLocal(true)}
 function resume(){setLocal(false)}
 button.onclick=resume;
 dialog.addEventListener('cancel',event=>{event.preventDefault();resume()});
 window.addEventListener('keydown',event=>{
  if(event.key==='Escape'){
   if(!dialog.open&&!canOpen())return;
   event.preventDefault();event.stopImmediatePropagation();if(event.repeat)return;
   if(dialog.open)resume();else open();
  }else if(dialog.open){event.stopImmediatePropagation()}
 },true);
 return{open,resume,get active(){return local||remote},setRemote(value){remote=value===true;sync()}};
}
