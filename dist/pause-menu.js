export function createPauseMenu({canOpen,onPause,onResume,onChange,onSaves,onMultiplayer,soundButton}){
 let local=false,remote=false,previousFocus=null;
 const dialog=document.createElement('dialog');dialog.className='pause-settings';dialog.setAttribute('aria-labelledby','pauseTitle');
 dialog.innerHTML='<div class="pause-card"><h1 id="pauseTitle">Settings</h1><button type="button">Resume café</button></div>';
 document.body.append(dialog);const button=dialog.querySelector('button');
 if(soundButton){soundButton.classList.add('settings-sound');const label=document.createElement('span');label.textContent='Sound';soundButton.append(label);dialog.querySelector('.pause-card').append(soundButton)}
 if(onMultiplayer){const friends=document.createElement('button');friends.textContent='Play with a friend';friends.onclick=()=>{resume();onMultiplayer()};dialog.querySelector('.pause-card').append(friends)}
 if(onSaves){const saves=document.createElement('button');saves.textContent='Saved games';saves.onclick=onSaves;dialog.querySelector('.pause-card').append(saves)}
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
