import {bestShiftEarnings,HIRING_TARGET,WAITRESS_WAGE} from './staff.js';
export function createPhone({savedState,getState,onPause=()=>{},onHire}){
 const button=document.getElementById('openPhone'),dialog=document.createElement('dialog');dialog.className='cafe-phone-dialog phone-conversation';dialog.setAttribute('aria-label','Hire waitresses');
 dialog.innerHTML='<div class="cafe-phone hiring-phone"><div class="phone-status"><span>Staff</span><span class="phone-island"></span><span>☎</span></div><button class="phone-close" aria-label="Close phone">×</button><section class="phone-intro"><h2>Hire waitresses</h2><div class="hiring-portrait" aria-hidden="true">☕</div><h3>Café waitress</h3><p>Serves finished drinks and takes returned cups to an available sink.</p><p class="hiring-price"></p><p class="hiring-status" role="status"></p><button class="phone-next">Hire waitress</button><p class="hiring-note">One waitress for now. No drink preparation.</p></section><div class="phone-home"></div></div>';
 document.body.append(dialog);const find=s=>dialog.querySelector(s);let focus=null;
 function close(){dialog.close();onPause(false);focus?.focus()}
 function update(){const state=getState(),unlocked=bestShiftEarnings(state.round)>=HIRING_TARGET;
  button.disabled=!!state.busy||state.round.phase==='playing'||!unlocked;
  button.title=unlocked?'Hire waitresses':'Hire waitresses · make $100 profit in one shift';button.setAttribute('aria-label',button.title);button.classList.toggle('phone-locked',!unlocked);
  find('.hiring-price').textContent='$'+WAITRESS_WAGE+' per shift · paid when the shift starts';
  find('.hiring-status').textContent=state.staff?.hired?(state.money<WAITRESS_WAGE?'Hired · needs $20 to work the next shift':'Hired · ready for the next shift'):'Help for your growing café';
  find('.phone-next').disabled=!!state.staff?.hired||!unlocked||state.round.phase==='playing'||!!state.busy;
  find('.phone-next').textContent=state.staff?.hired?'Hired':'Hire waitress';
  if(dialog.open&&(!unlocked||state.round.phase==='playing'))close();
 }
 button.onclick=()=>{update();if(button.disabled)return;focus=document.activeElement;onPause(true);dialog.showModal();find('.phone-next').focus()};
 find('.phone-close').onclick=close;dialog.addEventListener('cancel',e=>{e.preventDefault();close()});
 find('.phone-next').onclick=()=>{update();if(find('.phone-next').disabled)return;const result=onHire();update();if(!result?.ok)find('.hiring-status').textContent=result?.message??'Could not hire. Try again.'};
 update();return{update,close,get snapshot(){return{...savedState,kind:'hiring'}},get awaitingPlacement(){return false},get active(){return dialog.open}};
}
