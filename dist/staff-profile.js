import {staffRole,staffRoleName} from './staff-roles.js';
import {workerAreaSize} from './staff-area.js?v=worker-area1';
import {baristaWage} from './staff.js?v=worker-counter-wages1';
export function staffProfile(person,stations=[]){
 const size=workerAreaSize(person),specialty=staffRole(person)==='barista'?person.specialty:null;
 return [
  ['Role',staffRoleName(person)],
  ['Movement speed',String(person.speed??2.3)],
  ['Work area',size+'×'+size+' tiles'],
  ['Specialty',specialty?specialty[0].toUpperCase()+specialty.slice(1):'None'],
  ['Tip bonus',specialty?'+$1 per matching drink while assigned to '+specialty:'None'],
  ['Assigned station',stations.find(s=>s.id===person.machineId)?.label??'Unassigned'],
  ['Wage','$'+baristaWage(person)+' per day']
 ];
}
export function attachStaffProfile(identity,person,stations,dialog){
 const trigger=document.createElement('button');trigger.type='button';trigger.className='staff-profile-trigger';trigger.setAttribute('aria-label',person.name+' — view staff stats');
 trigger.append(...identity.childNodes);identity.append(trigger);
 const card=document.createElement('div');card.className='staff-profile-card';card.setAttribute('popover','manual');card.id='staff-profile-'+person.id;card.setAttribute('role','tooltip');
 const heading=document.createElement('strong');heading.textContent=person.name;card.append(heading);
 const list=document.createElement('dl');for(const [label,value] of staffProfile(person,stations)){const term=document.createElement('dt'),detail=document.createElement('dd');term.textContent=label;detail.textContent=value;list.append(term,detail)}card.append(list);identity.append(card);trigger.setAttribute('aria-describedby',card.id);
 let timer;
 const hide=()=>{clearTimeout(timer);if(card.isConnected)card.hidePopover()};
 const show=()=>{clearTimeout(timer);for(const other of dialog.querySelectorAll('.staff-profile-card'))if(other!==card)other.hidePopover();card.showPopover();const rect=trigger.getBoundingClientRect(),bounds=card.getBoundingClientRect();card.style.left=Math.max(12,Math.min(rect.left,innerWidth-bounds.width-12))+'px';card.style.top=Math.max(12,Math.min(rect.bottom+8,innerHeight-bounds.height-12))+'px'};
 const leave=()=>{timer=setTimeout(hide,150)};
 trigger.addEventListener('pointerenter',show);trigger.addEventListener('pointerleave',leave);trigger.addEventListener('focus',show);trigger.addEventListener('blur',hide);trigger.addEventListener('click',show);
 card.addEventListener('pointerenter',()=>clearTimeout(timer));card.addEventListener('pointerleave',leave);
 trigger.addEventListener('keydown',event=>{if(event.key==='Escape'&&card.matches(':popover-open')){event.preventDefault();event.stopPropagation();hide()}});
}
