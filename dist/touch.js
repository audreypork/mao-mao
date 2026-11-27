import {isPhoneBrowser} from './phone-controls.js?v=barista-handoff1';
export function createTouchControls({onAction,onDash}){
 const root=document.createElement('div');root.className='touch-controls';root.hidden=true;
 root.innerHTML='<div class="thumb-pad" aria-label="Move forward/back; left/right to turn"><span class="thumb-knob"></span></div><button class="touch-action" aria-label="Interact with nearby counter">Use</button>';
 document.body.append(root);
 const dash=document.createElement('button');dash.className='touch-dash';dash.textContent='Dash';dash.hidden=true;dash.onclick=()=>onDash?.();root.append(dash);
 const pad=root.querySelector('.thumb-pad'),knob=root.querySelector('.thumb-knob'),button=root.querySelector('button');
 const phone=isPhoneBrowser(navigator);
 let pointerId=null,x=0,y=0;
 window.addEventListener('blur',reset);document.addEventListener('visibilitychange',()=>{if(document.hidden)reset()});
 function reset(){const id=pointerId;pointerId=null;if(id!==null&&pad.hasPointerCapture(id))pad.releasePointerCapture(id);x=y=0;knob.style.transform='translate(0,0)'}
 function move(e){const r=pad.getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2,radius=r.width*.32,length=Math.hypot(dx,dy),clamp=Math.min(1,radius/Math.max(length,1));x=dx/radius*clamp;y=dy/radius*clamp;if(length<radius*.15)x=y=0;knob.style.transform='translate('+dx*clamp+'px,'+dy*clamp+'px)'}
 pad.addEventListener('pointerdown',e=>{if(pointerId!==null||e.button!==0)return;e.preventDefault();pointerId=e.pointerId;pad.setPointerCapture(pointerId);move(e)});
 pad.addEventListener('pointermove',e=>{if(e.pointerId===pointerId){e.preventDefault();move(e)}});
 for(const event of ['pointerup','pointercancel','lostpointercapture'])pad.addEventListener(event,e=>{if(e.pointerId===pointerId)reset()});
 button.addEventListener('click',e=>{e.preventDefault();onAction()});
 root.addEventListener('contextmenu',e=>e.preventDefault());
 return{get x(){return root.hidden?0:x},get y(){return root.hidden?0:y},reset,setDash(owned,cooldown){dash.hidden=!owned;dash.disabled=cooldown>0;dash.textContent=cooldown>0?Math.ceil(cooldown)+'s':'Dash'},update(visible){visible=visible&&phone;if(root.hidden===visible){root.hidden=!visible;if(!visible)reset()}}};
}
