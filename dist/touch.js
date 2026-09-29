export function createTouchControls({onAction,onDash}){
 const root=document.createElement('div');root.className='touch-controls';root.hidden=true;
 root.innerHTML='<div class="thumb-pad" aria-label="Drag to move"><span class="thumb-knob"></span></div><button class="touch-action" aria-label="Interact with nearby counter">Use</button>';
 document.body.append(root);
 const dash=document.createElement('button');dash.className='touch-dash';dash.textContent='Dash';dash.hidden=true;dash.onclick=()=>onDash?.();root.append(dash);
 const pad=root.querySelector('.thumb-pad'),knob=root.querySelector('.thumb-knob'),button=root.querySelector('button');
 const coarse=matchMedia('(any-pointer:coarse)');
 let touchSeen=false,pointerId=null,gesture=0,x=0,y=0;
 window.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')touchSeen=true},{passive:true});
 window.addEventListener('blur',reset);document.addEventListener('visibilitychange',()=>{if(document.hidden)reset()});
 function reset(){const id=pointerId;pointerId=null;if(id!==null&&pad.hasPointerCapture(id))pad.releasePointerCapture(id);x=y=0;knob.style.transform='translate(0,0)'}
 function move(e){const r=pad.getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2,radius=r.width*.32,length=Math.hypot(dx,dy),clamp=Math.min(1,radius/Math.max(length,1));x=dx/radius*clamp;y=dy/radius*clamp;if(length<radius*.15)x=y=0;knob.style.transform='translate('+dx*clamp+'px,'+dy*clamp+'px)'}
 pad.addEventListener('pointerdown',e=>{if(pointerId!==null||e.button!==0)return;e.preventDefault();pointerId=e.pointerId;gesture++;pad.setPointerCapture(pointerId);move(e)});
 pad.addEventListener('pointermove',e=>{if(e.pointerId===pointerId){e.preventDefault();move(e)}});
 for(const event of ['pointerup','pointercancel','lostpointercapture'])pad.addEventListener(event,e=>{if(e.pointerId===pointerId)reset()});
 button.addEventListener('click',e=>{e.preventDefault();onAction()});
 root.addEventListener('contextmenu',e=>e.preventDefault());
 return{get gesture(){return gesture},get x(){return x},get y(){return y},reset,setDash(owned,cooldown){dash.hidden=!owned;dash.disabled=cooldown>0;dash.textContent=cooldown>0?Math.ceil(cooldown)+'s':'Dash'},update(visible){visible=visible&&(touchSeen||coarse.matches||navigator.maxTouchPoints>0);if(root.hidden===visible){root.hidden=!visible;if(!visible)reset()}}};
}
