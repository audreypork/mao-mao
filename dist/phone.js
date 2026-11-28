import {workerAreaSize} from './staff-area.js?v=worker-area1';
import {cloverDogArt} from './clover-story.js?v=barista-handoff1';
import {HIRING_TARGET,baristaWage,totalStaffWages,bestShiftEarnings} from './staff.js?v=worker-counter-wages1';
export const HIRING_LINE="Hey, hey! Clover here. I can see you're getting busy. I have a few friends that could help.";
export function createPhone({savedState,getState,portrait=()=>'',onPause=()=>{},onRing=()=>{},onStopRing=()=>{},onSpeak=()=>{},onStopSpeaking=()=>{},onHire,onJob,onRemove,onSkip=()=>({ok:true}),onDone=()=>({ok:true}),onStartShift=()=>{}}){
 const button=document.getElementById('openPhone'),dialog=document.createElement('dialog');dialog.className='cafe-phone-dialog phone-conversation';dialog.setAttribute('aria-label','Clover');
 dialog.innerHTML=`<div class="cafe-phone staffing-phone"><div class="phone-status"><span>☎</span><span class="phone-island"></span><span>▰</span></div><button class="phone-close" aria-label="Close">×</button><section class="phone-call" hidden><div class="friend-avatar call-avatar">${cloverDogArt}</div><h2>Clover</h2><button class="phone-answer">Pick up</button></section><section class="phone-intro" hidden><div class="friend-avatar">${cloverDogArt}</div><h2 class="friend-label">Clover</h2><p class="friend-message" aria-hidden="true"></p><p class="friend-announcement sr-only" role="status"></p><button class="phone-next">Start</button></section><section class="recruit-page" hidden><div class="friend-avatar">${cloverDogArt}</div><h2>Choose one cat</h2><div class="recruit-list" aria-label="Clover’s candidates"></div><button class="recruit-skip">Skip</button></section><section class="staff-sheet" hidden><h2>This shift</h2><table><thead><tr><th>Staff</th><th>Station</th><th>Per day</th><th aria-label="Remove"></th></tr></thead><tbody></tbody><tfoot><tr><th colspan="2" scope="row">Total wages</th><td class="staff-total"></td><td></td></tr></tfoot></table><p class="staff-error" role="alert" hidden></p><button class="staff-done">Done</button></section><div class="phone-home"></div></div>`;
 document.body.append(dialog);const find=s=>dialog.querySelector(s);let introduced=!!savedState?.staffCallComplete,screen='sheet',typing=false,timer=null,index=0,focus=null,preparing=false,renderKey='';
 const reduced=()=>globalThis.matchMedia?.('(prefers-reduced-motion:reduce)').matches??false;
 function stopSpeech(){clearTimeout(timer);typing=false;find('.phone-intro').classList.remove('speaking');onStopSpeaking()}
 function showScreen(value){screen=value;for(const [key,name] of [['.phone-call','call'],['.phone-intro','intro'],['.staff-sheet','sheet'],['.recruit-page','recruit']])find(key).hidden=name!==value;find('.phone-close').hidden=!['sheet','recruit'].includes(value)}
 function finishLine(){stopSpeech();find('.friend-message').textContent=HIRING_LINE;find('.friend-announcement').textContent=HIRING_LINE}
 function speak(){stopSpeech();index=0;find('.friend-message').textContent='';find('.friend-announcement').textContent='';if(reduced()){finishLine();return}typing=true;find('.phone-intro').classList.add('speaking');
  const type=()=>{if(!dialog.open||document.hidden){stopSpeech();return}const letter=HIRING_LINE[index++];find('.friend-message').textContent=HIRING_LINE.slice(0,index);if(/[a-z]/i.test(letter)&&index%2===0)onSpeak(index);if(index===HIRING_LINE.length){finishLine();return}timer=setTimeout(type,/[.!?]/.test(letter)?160:26)};type();
 }
 function close(){preparing=false;stopSpeech();onStopRing();button.classList.remove('ringing');dialog.close();onPause(false);focus?.focus()}
 function selectionScreen(){const state=getState();return state.round.phase!=='playing'&&state.candidates&&!state.recruitmentDone&&!state.hiredThisShift?'recruit':'sheet'}
 function open(call=false){focus=document.activeElement;onPause(true);showScreen(call?'call':selectionScreen());dialog.showModal();if(call){button.classList.add('ringing');onRing();find('.phone-answer').focus()}else{renderKey='';update();find(screen==='recruit'?'.recruit-skip':'.staff-done').focus()}}
 function result(value){find('.staff-error').hidden=value?.ok!==false;find('.staff-error').textContent=value?.ok===false?(value.message??'Please try again.') : '';renderKey='';update()}
 function update(){const state=getState(),unlocked=bestShiftEarnings(state.round)>=HIRING_TARGET,team=state.members??[],stations=state.stations??[],blocked=!!state.busy,playing=state.round.phase==='playing';
  button.disabled=!unlocked||blocked;button.title='Clover';button.setAttribute('aria-label','Clover');button.classList.toggle('phone-locked',!unlocked);
  const total=totalStaffWages(team);find('.staff-total').textContent='$'+total;
  const cannotHire=playing||!!state.hiredThisShift||!!state.recruitmentDone||blocked||!unlocked||stations.length<=team.length;find('.recruit-skip').disabled=blocked;
  if(screen==='recruit'&&(state.recruitmentDone||state.hiredThisShift))showScreen('sheet');
  find('.staff-done').disabled=blocked||(!playing&&state.money<total)||team.some(p=>!stations.some(m=>m.id===p.machineId));
  const key=JSON.stringify([team.map(p=>[p.id,p.name,p.face,p.machineId,p.workAreaSize]),state.candidates,state.hiredThisShift,state.recruitmentDone,stations,blocked,playing,state.money]);
  const changed=key!==renderKey;if(changed){renderKey=key;const body=find('tbody');body.replaceChildren();for(const person of team){
   const row=document.createElement('tr'),identity=document.createElement('td'),face=document.createElement('img'),name=document.createElement('span');face.src=portrait(person);face.alt='';name.textContent=person.name+' · '+workerAreaSize(person)+'×'+workerAreaSize(person)+' area';identity.className='staff-identity';identity.append(face,name);
   const assignment=document.createElement('td'),select=document.createElement('select');select.setAttribute('aria-label',person.name+' station');select.disabled=blocked;
   if(!stations.some(m=>m.id===person.machineId)){const option=document.createElement('option');option.value='';option.textContent='—';select.append(option)}
   for(const machine of stations){const option=document.createElement('option');option.value=machine.id;option.textContent=machine.label;select.append(option)}select.value=person.machineId??'';select.onchange=()=>result(onJob(person.id,select.value));assignment.append(select);
   const cost=document.createElement('td');cost.textContent='$'+baristaWage(person);const removeCell=document.createElement('td'),remove=document.createElement('button');remove.textContent='×';remove.className='staff-remove';remove.setAttribute('aria-label','Remove '+person.name);remove.disabled=blocked||playing;remove.onclick=()=>result(onRemove(person.id));removeCell.append(remove);row.append(identity,assignment,cost,removeCell);body.append(row);
  }}
  if(changed){const list=find('.recruit-list');list.replaceChildren();for(const candidate of state.candidates??[]){const card=document.createElement('article'),face=document.createElement('img'),details=document.createElement('div'),hire=document.createElement('button');face.src=portrait(candidate);face.alt='';details.textContent=candidate.name+' · '+candidate.specialty+' +$1 tip · '+candidate.speed+' speed · '+workerAreaSize(candidate)+'×'+workerAreaSize(candidate)+' area · $'+baristaWage(candidate)+'/day';hire.textContent=team.some(p=>p.candidateId===candidate.candidateId)?'Hired':'Hire';hire.setAttribute('aria-label','Hire '+candidate.name);hire.disabled=hire.textContent==='Hired'||cannotHire||state.money<total+baristaWage(candidate);hire.onclick=()=>{const r=onHire(candidate.candidateId);if(r?.ok)showScreen('sheet');result(r)};card.append(face,details,hire);list.append(card)}}
  if(dialog.open&&!unlocked)close();
  if(unlocked&&!introduced&&!dialog.open&&!blocked)open(true);
 }
 button.onclick=()=>{update();if(!button.disabled&&!dialog.open)open()};
 find('.phone-close').onclick=()=>{if(['sheet','recruit'].includes(screen))close()};dialog.addEventListener('cancel',e=>{e.preventDefault();if(['sheet','recruit'].includes(screen))close()});
 find('.phone-answer').onclick=()=>{onStopRing();button.classList.remove('ringing');showScreen('intro');speak();find('.phone-next').focus()};
 find('.phone-next').onclick=()=>{if(typing){finishLine();return}introduced=true;showScreen(selectionScreen());update()};
 find('.recruit-skip').onclick=()=>{if(screen!=='recruit')return;const r=onSkip();if(r?.ok)showScreen('sheet');result(r)};
 find('.staff-done').onclick=()=>{update();if(screen!=='sheet'||find('.staff-done').disabled)return;const r=onDone();if(!r?.ok){result(r);return}const start=preparing;close();if(start)onStartShift()};
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stopSpeech();else if(dialog.open&&screen==='intro')finishLine()});window.addEventListener('pagehide',()=>{stopSpeech();onStopRing()});
 update();return{update,close,prepareShift(){update();if(button.disabled||!['sheet','recruit'].includes(screen))return false;preparing=true;if(!dialog.open)open();return true},get snapshot(){return{kind:'staff',staffCallComplete:introduced}},get awaitingPlacement(){return false},get active(){return dialog.open}};
}
