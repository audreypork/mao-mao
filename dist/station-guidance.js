// Tutorial completion belongs to this game, not previous games on this browser.
const learned=new Set();
export const guidanceSnapshot=()=>[...learned];
export function restoreGuidance(values){learned.clear();if(Array.isArray(values))for(const value of values)if(typeof value==='string')learned.add(value)}
export function needsGuidance(kind){return !learned.has(kind)}
export function finishGuidance(kind){learned.add(kind)}

// Contextual guidance is learned on completion, so an interrupted first attempt can resume.
export function createContextGuidance(area){
 if(!document.getElementById('station-guidance-style')){const link=document.createElement('link');link.id='station-guidance-style';link.rel='stylesheet';link.href=new URL('./station-guidance.css',import.meta.url).href;document.head.append(link)}
 const label=document.createElement('div');label.className='station-context-hint';label.setAttribute('role','status');label.hidden=true;area.append(label);let kind='',enabled=false;
 return{
  begin(name){kind='context-v1-'+name;enabled=needsGuidance(kind);label.hidden=true},
  show(text,point){label.hidden=!enabled||!text;if(label.hidden)return;if(label.textContent!==text)label.textContent=text;
   const w=area.clientWidth,h=area.clientHeight,half=label.offsetWidth/2,x=Math.max(half+12,Math.min(w-half-12,point.x));
   const above=point.y-label.offsetHeight-44>72;label.classList.toggle('below',!above);
   label.style.left=x+'px';label.style.top=Math.max(76,Math.min(h-label.offsetHeight-12,above?point.y-label.offsetHeight-34:point.y+42))+'px';
   label.style.setProperty('--hint-pointer',Math.max(18,Math.min(label.offsetWidth-18,point.x-x+half))+'px');
  },
  hide(){label.hidden=true},
  complete(){finishGuidance(kind);enabled=false;label.hidden=true}
 };
}
