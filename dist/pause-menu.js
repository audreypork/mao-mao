// Music and SFX volume sliders, shared by the pause menu and the title screen's settings.
export function createAudioSliders({getVolume=()=>1,setVolume=()=>{},preview=()=>{}}={}){
 const box=document.createElement('div');box.className='audio-sliders';box.inputs=[];
 for(const [kind,label] of [['music','Music'],['sfx','SFX']]){
  const row=document.createElement('label');row.className='audio-slider';
  row.innerHTML='<span class="audio-slider-name"></span><input type="range" min="0" max="100" step="5"><span class="audio-slider-value" aria-hidden="true"></span>';
  row.querySelector('.audio-slider-name').textContent=label;
  const input=row.querySelector('input'),value=row.querySelector('.audio-slider-value');input.dataset.kind=kind;
  const show=()=>{input.style.setProperty('--fill',input.value+'%');value.textContent=input.value+'%';input.setAttribute('aria-valuetext',input.value+'%')};
  input.addEventListener('input',()=>{setVolume(kind,input.value/100);show()});
  input.addEventListener('change',()=>{if(kind==='sfx')preview()});
  input.sync=()=>{input.value=String(Math.round(getVolume(kind)*100));show()};
  input.addEventListener('keydown',event=>event.stopPropagation());
  box.inputs.push(input);box.append(row);
 }
 box.sync=()=>box.inputs.forEach(input=>input.sync());box.sync();
 return box;
}
export function createPauseMenu({canOpen,onPause,onResume,onChange,onSave=()=>{},canSave=()=>true,canRestart=()=>false,onRestart=()=>false,getMode=()=>'setup',isMuted=()=>false,onToggleAudio=()=>{},getVolume=()=>1,setVolume=()=>{},previewSfx=()=>{},multiplayer=true,onMultiplayer=()=>{},onExit=()=>{}}){
 let local=false,remote=false,previousFocus=null,audioOpen=false,exitOpen=false;
 const dialog=document.createElement('dialog');dialog.className='pause-settings';dialog.setAttribute('aria-label','Paused');
 dialog.innerHTML='<div class="pause-board" aria-hidden="true"></div><div class="pause-clip" aria-hidden="true"></div><div class="pause-card"><div class="pause-main"><button type="button" class="pause-resume">Resume</button><button type="button" class="pause-audio">Audio</button><button type="button" class="pause-restart" hidden>Restart shift</button><button type="button" class="pause-multiplayer">Multiplayer</button><button type="button" class="pause-save">Save</button><button type="button" class="pause-exit">Exit to main menu</button></div><div class="pause-exit-confirm" hidden><p class="pause-exit-question">Exit to main menu?</p><p class="pause-exit-note">Unsaved progress will be lost</p><div class="pause-exit-actions"><button type="button" class="pause-exit-no">No</button><button type="button" class="pause-exit-yes">Yes</button></div></div><div class="pause-audio-panel" hidden><button type="button" class="audio-back" aria-label="Back"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M14.7 3.3a1.6 1.6 0 0 1 2.3 2.2L10.6 12l6.4 6.5a1.6 1.6 0 1 1-2.3 2.2l-7.5-7.6a1.6 1.6 0 0 1 0-2.2z"/></svg></button></div></div>';
 document.body.append(dialog);const button=dialog.querySelector('.pause-resume'),saveButton=dialog.querySelector('.pause-save'),main=dialog.querySelector('.pause-main');
 const restartButton=dialog.querySelector('.pause-restart'),multiplayerButton=dialog.querySelector('.pause-multiplayer'),audioPanel=dialog.querySelector('.pause-audio-panel'),exitConfirm=dialog.querySelector('.pause-exit-confirm'),exitButton=dialog.querySelector('.pause-exit');
 const sliders=createAudioSliders({getVolume,setVolume,preview:previewSfx});audioPanel.prepend(sliders);
 function syncAudio(){sliders.sync()}
 dialog.querySelector('.pause-audio').onclick=()=>{audioOpen=true;main.hidden=true;audioPanel.hidden=false;dialog.setAttribute('aria-label','Audio');syncAudio();sliders.inputs[0].focus()};
 dialog.querySelector('.audio-back').onclick=()=>{showMain();dialog.querySelector('.pause-audio').focus()};
 multiplayerButton.onclick=()=>{if(!multiplayer||!local||remote||getMode()!=='setup')return;setLocal(false);onMultiplayer()};
 // Leaving drops anything not saved, so ask first on the same sheet of paper.
 exitButton.onclick=()=>{if(!local)return;exitOpen=true;main.hidden=true;exitConfirm.hidden=false;dialog.setAttribute('aria-label','Exit to main menu?');dialog.querySelector('.pause-exit-no').focus()};
 dialog.querySelector('.pause-exit-no').onclick=()=>{showMain();exitButton.focus()};
 dialog.querySelector('.pause-exit-yes').onclick=()=>{if(!exitOpen)return;onExit()};
 restartButton.onclick=()=>{if(!local||!canRestart())return;if(onRestart()){showMain();setLocal(false)}};
 function showMain(){const playing=getMode()==='playing';restartButton.hidden=!playing;saveButton.hidden=playing;multiplayerButton.hidden=playing||!multiplayer;audioOpen=false;exitOpen=false;audioPanel.hidden=true;exitConfirm.hidden=true;main.hidden=false;dialog.setAttribute('aria-label','Paused')}
 saveButton.onclick=()=>{if(!local||getMode()!=='setup'||!canSave())return;setLocal(false);onSave()};

 function sync(){
  if(local||remote){if(!dialog.open){previousFocus=document.activeElement;showMain();onPause();dialog.showModal();button.focus()}button.disabled=remote&&!local;saveButton.disabled=!local||!canSave();restartButton.disabled=!local||remote||!canRestart();multiplayerButton.disabled=!local||remote;}
  else if(dialog.open){dialog.close();onResume();if(previousFocus?.isConnected)previousFocus.focus({preventScroll:true})}
 }
 function setLocal(value){if(local===value)return;local=value;sync();onChange(local)}
 function open(){if(!canOpen())return;setLocal(true)}
 function resume(){if(audioOpen){showMain();dialog.querySelector('.pause-audio').focus();return}if(exitOpen){showMain();exitButton.focus();return}setLocal(false)}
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
