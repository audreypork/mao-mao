export function createPauseMenu({canOpen,onPause,onResume,onChange,onSave=()=>{},canSave=()=>true,canRestart=()=>false,onRestart=()=>false,getMode=()=>'setup',isMuted=()=>false,onToggleAudio=()=>{},multiplayer=true,onMultiplayer=()=>{},onExit=()=>{}}){
 let local=false,remote=false,previousFocus=null,audioOpen=false;
 const dialog=document.createElement('dialog');dialog.className='pause-settings';dialog.setAttribute('aria-label','Paused');
 dialog.innerHTML='<div class="pause-board" aria-hidden="true"></div><div class="pause-clip" aria-hidden="true"></div><div class="pause-card"><div class="pause-main"><button type="button" class="pause-resume">Resume</button><button type="button" class="pause-audio">Audio</button><button type="button" class="pause-restart" hidden>Restart shift</button><button type="button" class="pause-multiplayer">Multiplayer</button><button type="button" class="pause-save">Save Game</button><button type="button" class="pause-exit">Exit to main menu</button></div><div class="pause-audio-panel" hidden><button type="button" class="audio-toggle"></button><button type="button" class="audio-back">Back</button></div></div>';
 document.body.append(dialog);const button=dialog.querySelector('.pause-resume'),saveButton=dialog.querySelector('.pause-save'),main=dialog.querySelector('.pause-main');
 const restartButton=dialog.querySelector('.pause-restart'),multiplayerButton=dialog.querySelector('.pause-multiplayer'),audioPanel=dialog.querySelector('.pause-audio-panel'),audioToggle=dialog.querySelector('.audio-toggle');
 function syncAudio(){audioToggle.textContent='Sound: '+(isMuted()?'Off':'On');audioToggle.setAttribute('aria-pressed',String(!isMuted()))}
 dialog.querySelector('.pause-audio').onclick=()=>{audioOpen=true;main.hidden=true;audioPanel.hidden=false;dialog.setAttribute('aria-label','Audio');syncAudio();audioToggle.focus()};
 audioToggle.onclick=()=>{onToggleAudio();syncAudio()};
 dialog.querySelector('.audio-back').onclick=()=>{showMain();dialog.querySelector('.pause-audio').focus()};
 multiplayerButton.onclick=()=>{if(!multiplayer||!local||remote||getMode()!=='setup')return;setLocal(false);onMultiplayer()};
 dialog.querySelector('.pause-exit').onclick=()=>onExit();
 restartButton.onclick=()=>{if(!local||!canRestart())return;if(onRestart()){showMain();setLocal(false)}};
 function showMain(){const playing=getMode()==='playing';restartButton.hidden=!playing;saveButton.hidden=playing;multiplayerButton.hidden=playing||!multiplayer;audioOpen=false;audioPanel.hidden=true;main.hidden=false;dialog.setAttribute('aria-label','Paused')}
 saveButton.onclick=()=>{if(!local||getMode()!=='setup'||!canSave())return;setLocal(false);onSave()};

 function sync(){
  if(local||remote){if(!dialog.open){previousFocus=document.activeElement;showMain();onPause();dialog.showModal();button.focus()}button.disabled=remote&&!local;saveButton.disabled=!local||!canSave();restartButton.disabled=!local||remote||!canRestart();multiplayerButton.disabled=!local||remote;}
  else if(dialog.open){dialog.close();onResume();if(previousFocus?.isConnected)previousFocus.focus({preventScroll:true})}
 }
 function setLocal(value){if(local===value)return;local=value;sync();onChange(local)}
 function open(){if(!canOpen())return;setLocal(true)}
 function resume(){if(audioOpen){showMain();dialog.querySelector('.pause-audio').focus();return}setLocal(false)}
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
