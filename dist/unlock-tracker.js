import {PROFIT_UNLOCKS} from './progression.js?v=goals200';
// Top-centre "level" bar between shifts (auds, Dec 11): small circles for unlocks (a "?" until reached, a check once done),
// tiny dots for goal-only shifts, a thin green bar for your best profit in one shift. Never shown during a shift.
export const TRACKER_STOPS=[
 {at:PROFIT_UNLOCKS.fridge,unlock:'fridge'},{at:30},{at:PROFIT_UNLOCKS.matcha,unlock:'matcha'},{at:75},
 {at:PROFIT_UNLOCKS.hiring,unlock:'hiring'},{at:PROFIT_UNLOCKS.ice,unlock:'ice'},{at:150,unlock:'mystery'},{at:200,unlock:'mystery'}
].sort((a,b)=>a.at-b.at);
// Fill position in "stops" (0 = first circle, 1 = second circle...), so the bar runs evenly between circles.
export function trackerFill(value,stops=TRACKER_STOPS){
 if(value<=stops[0].at)return 0;
 for(let i=0;i<stops.length-1;i++)if(value<stops[i+1].at)return i+(value-stops[i].at)/(stops[i+1].at-stops[i].at);
 return stops.length-1;
}
export function trackerStates(value,stops=TRACKER_STOPS){
 const next=stops.findIndex(s=>s.unlock&&value<s.at);
 return stops.map((s,i)=>value>=s.at?'done':i===next?'next':'locked');
}
const CHECK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12.5l4 4 8-9"/></svg>';
export function createUnlockTracker({stops=TRACKER_STOPS,doc=globalThis.document}={}){
 const root=doc.createElement('div');root.className='unlock-tracker';root.setAttribute('role','img');root.setAttribute('popover','manual');
 const row=doc.createElement('div');row.className='unlock-row';root.append(row);
 const track=doc.createElement('div');track.className='unlock-track';const fill=doc.createElement('span');track.append(fill);row.append(track);
 const nodes=stops.map(s=>{const node=doc.createElement('div');node.className='unlock-stop'+(s.unlock?'':' is-post');const dot=doc.createElement('i');const label=doc.createElement('small');label.textContent='$'+s.at;node.append(dot,label);row.append(node);return{node,dot}});
 let shown=null,frame=0;
 const paint=value=>{
  shown=value;fill.style.width=(trackerFill(value,stops)/(stops.length-1)*100)+'%';
  const states=trackerStates(value,stops);
  nodes.forEach(({node,dot},i)=>{const state=states[i];if(node.dataset.state===state)return;const popped=node.dataset.state&&state==='done';node.dataset.state=state;
   dot.innerHTML=state==='done'&&stops[i].unlock?CHECK:stops[i].unlock?'?':'';
   if(popped)node.animate?.([{transform:'scale(1)'},{transform:'scale(1.6)'},{transform:'scale(1)'}],{duration:420,easing:'cubic-bezier(.34,1.56,.64,1)'})});
  const next=stops.find(s=>s.unlock&&value<s.at);root.setAttribute('aria-label',next?'Best shift $'+Math.round(value)+'. Next unlock at $'+next.at:'Every unlock reached');
 };
 const stop=()=>{if(frame)globalThis.cancelAnimationFrame?.(frame);frame=0};
 return{element:root,get value(){return shown},
  show(value){stop();paint(value)},
  // Run the bar from one best profit to the next; circles pop to a check as the fill passes them.
  animate(from,to,{duration=1100,onDone}={}){
   stop();paint(from);if(!(to>from)||!globalThis.requestAnimationFrame){paint(to);onDone?.();return}
   const begin=performance.now(),ease=t=>1-Math.pow(1-t,3);
   const tick=now=>{const t=Math.min(1,(now-begin)/duration);paint(from+(to-from)*ease(t));if(t<1)frame=requestAnimationFrame(tick);else{frame=0;onDone?.()}};
   frame=requestAnimationFrame(tick);
  },stop};
}
