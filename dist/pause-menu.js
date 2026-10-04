import {listSaveSlots,saveGame} from './save-games.js?v=save-slots1';
export function createPauseMenu({canOpen,onPause,onResume,onChange,getSaveData,canSave=()=>true,canRestart=()=>false,onRestart=()=>false,getMode=()=>'setup',isMuted=()=>false,onToggleAudio=()=>{},onMultiplayer=()=>{},onExit=()=>{}}){
 let local=false,remote=false,previousFocus=null,slotsOpen=false,audioOpen=false,overwrite=null;
 const dialog=document.createElement('dialog');dialog.className='pause-settings';dialog.setAttribute('aria-labelledby','pauseTitle');
 dialog.innerHTML='<div class="pause-card"><h1 id="pauseTitle">Settings</h1><div class="pause-main"><button type="button" class="pause-resume">Resume</button><button type="button" class="pause-audio">Audio</button><button type="button" class="pause-restart" hidden>Restart round</button><button type="button" class="pause-multiplayer">Multiplayer</button><button type="button" class="pause-save">Save Game</button><button type="button" class="pause-exit">Exit to main menu</button></div><div class="pause-audio-panel" hidden><button type="button" class="audio-toggle"></button><button type="button" class="audio-back">Back</button></div><div class="pause-saves" hidden><p>Choose one of three slots. Saves stay in this browser.</p><div class="save-slots"></div><button type="button" class="save-confirm" hidden>Overwrite save</button><button type="button" class="save-back">Back</button></div><p class="save-status" role="status"></p></div>';
 document.body.append(dialog);const button=dialog.querySelector('.pause-resume'),saveButton=dialog.querySelector('.pause-save'),main=dialog.querySelector('.pause-main'),saves=dialog.querySelector('.pause-saves'),slots=dialog.querySelector('.save-slots'),confirm=dialog.querySelector('.save-confirm'),message=dialog.querySelector('.save-status');
 const restartButton=dialog.querySelector('.pause-restart'),multiplayerButton=dialog.querySelector('.pause-multiplayer'),audioPanel=dialog.querySelector('.pause-audio-panel'),audioToggle=dialog.querySelector('.audio-toggle');
 function syncAudio(){audioToggle.textContent='Sound: '+(isMuted()?'Off':'On');audioToggle.setAttribute('aria-pressed',String(!isMuted()))}
 dialog.querySelector('.pause-audio').onclick=()=>{audioOpen=true;main.hidden=true;audioPanel.hidden=false;dialog.querySelector('h1').textContent='Audio';syncAudio();audioToggle.focus()};
 audioToggle.onclick=()=>{onToggleAudio();syncAudio()};
 dialog.querySelector('.audio-back').onclick=()=>{showMain();dialog.querySelector('.pause-audio').focus()};
 multiplayerButton.onclick=()=>{if(!local||remote||getMode()!=='setup')return;setLocal(false);onMultiplayer()};
 dialog.querySelector('.pause-exit').onclick=()=>onExit();
 restartButton.onclick=()=>{if(!local||!canRestart())return;if(onRestart()){showMain();setLocal(false)}};
 function showMain(){const playing=getMode()==='playing';restartButton.hidden=!playing;saveButton.hidden=playing;multiplayerButton.hidden=playing;audioOpen=false;audioPanel.hidden=true;slotsOpen=false;overwrite=null;main.hidden=false;saves.hidden=true;confirm.hidden=true;message.textContent='';dialog.querySelector('h1').textContent='Settings'}
 function writeSlot(slot){try{if(!local||getMode()!=='setup'||!canSave()||!getSaveData)throw new Error('Only the host can save this café.');saveGame(slot,getSaveData());renderSlots();message.textContent='Saved to slot '+slot+'.'}catch(error){message.textContent='Could not save: '+error.message}}
 function renderSlots(){
  slotsOpen=true;overwrite=null;main.hidden=true;saves.hidden=false;confirm.hidden=true;message.textContent='';dialog.querySelector('h1').textContent='Save Game';slots.replaceChildren();
  try{for(const entry of listSaveSlots()){const choice=document.createElement('button');choice.type='button';choice.className='save-slot';choice.textContent='Slot '+entry.slot+' · '+(entry.empty?'Empty':entry.unreadable?'Unreadable save':'Round '+entry.round+' · $'+entry.money+' · '+new Date(entry.savedAt).toLocaleString());choice.onclick=()=>{if(!local||!canSave())return;if(entry.empty){writeSlot(entry.slot);return}overwrite=entry.slot;confirm.hidden=false;message.textContent='Replace the save in slot '+entry.slot+'?';confirm.focus()};slots.append(choice)}}catch(error){message.textContent='Save slots are unavailable: '+error.message}
 }
 saveButton.onclick=()=>{if(!local||getMode()!=='setup'||!canSave())return;renderSlots();slots.querySelector('button')?.focus()};
 dialog.querySelector('.save-back').onclick=()=>{showMain();saveButton.focus()};
 confirm.onclick=()=>{if(overwrite!==null)writeSlot(overwrite)};
 function sync(){
  if(local||remote){if(!dialog.open){previousFocus=document.activeElement;showMain();onPause();dialog.showModal();button.focus()}button.disabled=remote&&!local;saveButton.disabled=!local||!canSave();restartButton.disabled=!local||remote||!canRestart();multiplayerButton.disabled=!local||remote;}
  else if(dialog.open){dialog.close();onResume();if(previousFocus?.isConnected)previousFocus.focus({preventScroll:true})}
 }
 function setLocal(value){if(local===value)return;local=value;sync();onChange(local)}
 function open(){if(!canOpen())return;setLocal(true)}
 function resume(){if(audioOpen){showMain();dialog.querySelector('.pause-audio').focus();return}if(slotsOpen){showMain();saveButton.focus();return}setLocal(false)}
 button.onclick=resume;
 dialog.addEventListener('cancel',event=>{event.preventDefault();resume()});
 window.addEventListener('keydown',event=>{
  if(event.key==='Escape'){
   if(!dialog.open&&!canOpen())return;
   event.preventDefault();event.stopImmediatePropagation();if(event.repeat)return;
   if(dialog.open)resume();else open();
  }else if(dialog.open){event.stopImmediatePropagation()}
 },true);
 return{open,get active(){return local||remote},setRemote(value){remote=value===true;sync()}};
}
