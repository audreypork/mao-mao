import {staffRole,staffRoleName,staffRoleDescription} from './staff-roles.js';
import {workerAreaSize} from './staff-area.js?v=worker-area1';
const paths={coffee:'<path d="M5 9h12v7a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4zm12 1h2a3 3 0 0 1 0 6h-2M8 3v3m5-3v3"/>',matcha:'<path d="M4 13c0 10 16 10 16 0zM12 12C5 8 9 3 18 3c0 7-3 9-6 9Zm0 0 4-5"/>',barista:'<path d="M9 7V4a3 3 0 0 1 6 0v3m-7 0h8l1 6 3 8H4l3-8zm1 7h6v4H9z"/>',server:'<path d="M3 15h18M5 15a7 7 0 0 1 14 0M12 6V4m-2 0h4M7 20h10"/>',washer:'<path d="M4 12h16l-2 8H6zM8 8V4a2 2 0 0 1 4 0v2m4 1v2m3-5v2"/>'};
export function hiringIcon(kind,{size=3,count=1}={}){
 let content=paths[kind]??paths.barista,width=24;
 if(kind==='area'){
  const cell=18/size;content='<rect x="3" y="3" width="18" height="18"/>'+Array.from({length:size-1},(_,i)=>`<path d="M${3+(i+1)*cell} 3v18"/><path d="M3 ${3+(i+1)*cell}h18"/>`).join('');
 }
 if(kind==='speed'){width=count*14;content=Array.from({length:count},(_,i)=>`<path transform="translate(${i*14} 0)" d="m8 2-7 12h5l-1 8 8-13H8z"/>`).join('')}
 content=content.replace(/<(path|rect) /g,'<$1 vector-effect="non-scaling-stroke" ');
 return `<svg class="perk-icon perk-${kind}" viewBox="0 0 ${width} 24" style="--icon-width:${width}px" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">${content}</svg>`;
}
export function hiringPerks(person){
 const size=workerAreaSize(person),role=staffRole(person),count=person.speed>2.5?3:person.speed<2?1:2,speed=['Normal','Medium','Fast'][count-1];
 return [
  {icon:'area',size,label:`${size}×${size} work area`,short:`${size}×${size}`,tip:`Works within ${size}×${size} tiles`},
  {icon:'speed',count,label:`${speed} speed`,short:speed,tip:['Walks at a steady pace','Walks quickly','Zooms around the café'][count-1]},
  ...(role==='barista'&&['coffee','matcha'].includes(person.specialty)?[{icon:person.specialty,label:`${person.specialty==='coffee'?'Coffee':'Matcha'} specialty +$1`,short:'',tip:`+$1 on every ${person.specialty} drink`}]:role==='barista'?[]:[{icon:role,label:staffRoleDescription(person),short:staffRoleName(person),tip:staffRoleDescription(person)}])
 ];
}
