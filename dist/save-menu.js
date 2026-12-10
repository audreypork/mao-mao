import {completedShifts} from './shifts.js?v=barista-handoff1';
export function createSaveMenu({store,getGame,canSave,canLoad=()=>true,onLaunch,onOpen=()=>{},onClose=()=>{}}){
 const dialog=document.createElement('dialog');dialog.className='save-menu';dialog.setAttribute('aria-labelledby','save-menu-title');
 dialog.innerHTML='<header><h2 id="save-menu-title">Saved games</h2><p class="save-status" role="status"></p><button class="save-close" aria-label="Close saved games">×</button></header><div class="save-slots"></div><div class="save-confirm" hidden><p></p><div class="save-confirm-actions"><button class="save-confirm-no">Nevermind</button><button class="save-confirm-yes">Confirm</button></div></div>';
 document.body.append(dialog);const slots=dialog.querySelector('.save-slots'),status=dialog.querySelector('.save-status'),confirmation=dialog.querySelector('.save-confirm');
 let startup=false,pending=null,previousFocus=null;
 function confirm(text,action,label='Confirm'){pending=action;confirmation.querySelector('p').textContent=text;dialog.querySelector('.save-confirm-yes').textContent=label;confirmation.hidden=false;dialog.querySelector('.save-confirm-no').focus()}
 function run(action){try{action()}catch(error){status.textContent=(error.message||'Could not save. Check that browser storage is available').replace(/\.$/,'')}}
 function save(id,occupied){const action=()=>{if(!canSave())throw Error('Save your game during kitchen preparation, between shifts.');store.save(id,getGame(),{overwrite:occupied});render();status.textContent='Game '+(id+1)+' saved'};if(occupied)confirm('Overwrite Game '+(id+1)+' with your current café?',action,'Overwrite');else run(action)}
 function launch(type,id,occupied){
  const action=()=>{if(!canLoad())throw Error('Load your game during kitchen preparation, between shifts.');onLaunch(type,id)};
  if(type==='new'&&occupied)confirm('Replace Game '+(id+1)+' with a new café? The previous save will be overwritten.',action,'Replace');
  else if(!startup)confirm('Leave your current café and '+(type==='load'?'load Game '+(id+1):'start a new game')+'? Save first if you want to keep your latest changes.',action,type==='load'?'Load':'Leave');
  else run(action);
 }
 function render(){
  slots.replaceChildren();
  for(const {id,entry,error} of store.list()){
   const card=document.createElement('section');card.className='save-slot'+(entry||error?'':' is-empty');
   const title=document.createElement('h3');const named=typeof entry?.game?.cafeName==='string'&&entry.game.cafeName.trim();title.textContent=named||(entry||error?'Game '+(id+1):'Empty');
   const detail=document.createElement('p');if(error)detail.textContent='Save unavailable';else if(entry){const count=completedShifts(entry.game.round);const shifts=document.createElement('span');shifts.textContent=count+' '+(count===1?'shift':'shifts');const money=document.createElement('span');money.className='save-money';money.setAttribute('aria-label','$'+entry.game.customers.money.toLocaleString('en-AU'));const coin=document.createElement('span');coin.className='coin-icon';coin.setAttribute('aria-hidden','true');coin.textContent='$';const amount=document.createElement('span');amount.setAttribute('aria-hidden','true');amount.textContent='$'+entry.game.customers.money.toLocaleString('en-AU');money.append(coin,amount);detail.className='save-slot-detail';detail.append(shifts,money)}
   const info=document.createElement('div');info.className='save-slot-info';info.append(title,detail);card.append(info);const actions=document.createElement('div');actions.className='save-actions';
   const add=(label,fn,disabled=false,kind='load')=>{const button=document.createElement('button');button.className='save-'+kind;button.textContent=label;button.disabled=disabled;button.onclick=fn;actions.append(button)};
   // From the title it's a load menu; in a game it only saves (Overwrite a used slot, Save an empty one).
   if(startup){if(entry)add('Load',()=>launch('load',id,true),!canLoad())}
   else add(entry||error?'Overwrite':'Save',()=>save(id,!!entry||!!error),!canSave(),entry||error?'save':'save save-fresh');

   card.append(actions);slots.append(card);
  }
 }
 dialog.querySelector('.save-confirm-yes').onclick=()=>{const action=pending;pending=null;confirmation.hidden=true;if(action)run(action)};
 dialog.querySelector('.save-confirm-no').onclick=()=>{pending=null;confirmation.hidden=true};
 function close(){dialog.close();onClose();previousFocus?.focus?.()}
 dialog.querySelector('.save-close').onclick=close;
 dialog.addEventListener('cancel',e=>{e.preventDefault();if(pending){pending=null;confirmation.hidden=true}else close()});
 return{get active(){return dialog.open},open({initial=false}={}){startup=initial;previousFocus=document.activeElement;confirmation.hidden=true;pending=null;status.textContent='';dialog.querySelector('.save-close').hidden=false;onOpen();render();dialog.showModal();slots.querySelector('button')?.focus()}};
}
