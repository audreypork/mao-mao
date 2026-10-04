export function createPauseMenu({canOpen,onPause,onResume,onChange}){
 let local=false,remote=false,previousFocus=null;
 const dialog=document.createElement('dialog');dialog.className='pause-settings';dialog.setAttribute('aria-labelledby','pauseTitle');
 dialog.innerHTML='<div class="pause-card"><p class="pause-eyebrow">PAUSED</p><h1 id="pauseTitle">Settings</h1><p class="pause-placeholder">More settings coming soon.</p><p class="pause-note" role="status"></p><button type="button">Resume café</button><span class="pause-shortcut">esc to return</span></div>';
 document.body.append(dialog);const button=dialog.querySelector('button'),note=dialog.querySelector('.pause-note');
 function sync(){
  if(local||remote){if(!dialog.open){previousFocus=document.activeElement;onPause();dialog.showModal();button.focus()}note.textContent=remote?'Your friend has paused the café.':'';button.disabled=remote&&!local;dialog.querySelector('.pause-shortcut').hidden=remote&&!local;}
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
 return{open,get active(){return local||remote},setRemote(value){remote=value===true;sync()}};
}
