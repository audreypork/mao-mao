import {PROFIT_UNLOCKS} from './progression.js?v=goals200';
// Top-centre "level" bar between shifts (auds, Dec 11): small circles for unlocks (a "?" until reached, a check once done),
// tiny dots for goal-only shifts until reached (then a tick like every finished step), a thin green bar for your best profit in one shift. Never shown during a shift.
export const TRACKER_STOPS=[
 {at:PROFIT_UNLOCKS.fridge,unlock:'fridge'},{at:30},{at:PROFIT_UNLOCKS.matcha,unlock:'matcha'},{at:75},
 {at:PROFIT_UNLOCKS.hiring,unlock:'hiring'},{at:PROFIT_UNLOCKS.ice,unlock:'ice'},{at:150,unlock:'mystery'},{at:200,unlock:'mystery'}
].sort((a,b)=>a.at-b.at);
// Fill position in "stops" (0 = first circle, 1 = second...). auds: the bar never stops partway; it sits on the last target reached.
export function trackerFill(value,stops=TRACKER_STOPS){let reached=0;stops.forEach((s,i)=>{if(value>=s.at)reached=i});return reached}
export function trackerStates(value,stops=TRACKER_STOPS){return statesAt(value>=stops[0].at?trackerFill(value,stops):-1,stops)}
function statesAt(position,stops){const next=stops.findIndex((s,i)=>s.unlock&&i>position+1e-6);return stops.map((s,i)=>i<=position+1e-6?'done':i===next?'next':'locked')}
const CHECK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12.5l4 4 8-9"/></svg>';
export function createUnlockTracker({stops=TRACKER_STOPS,doc=globalThis.document}={}){
 const root=doc.createElement('div');root.className='unlock-tracker';root.setAttribute('role','img');root.setAttribute('popover','manual');
 const row=doc.createElement('div');row.className='unlock-row';root.append(row);
 const track=doc.createElement('div');track.className='unlock-track';const fill=doc.createElement('span');track.append(fill);row.append(track);
 const nodes=stops.map(s=>{const node=doc.createElement('div');node.className='unlock-stop'+(s.unlock?'':' is-post');const dot=doc.createElement('i');const label=doc.createElement('small');label.textContent='$'+s.at;node.append(dot,label);row.append(node);return{node,dot}});
 let shown=null,frame=0;
 const position=value=>value>=stops[0].at?trackerFill(value,stops):-1;
 const paint=pos=>{
  fill.style.width=(Math.max(0,pos)/(stops.length-1)*100)+'%';
  const states=statesAt(pos,stops);
  nodes.forEach(({node,dot},i)=>{const state=states[i];if(node.dataset.state===state)return;const popped=node.dataset.state&&state==='done';node.dataset.state=state;
   dot.innerHTML=state==='done'?CHECK:stops[i].unlock?'?':'';
   if(popped)node.animate?.([{transform:'scale(1)'},{transform:'scale(1.6)'},{transform:'scale(1)'}],{duration:420,easing:'cubic-bezier(.34,1.56,.64,1)'})});
  const next=stops.find((s,i)=>s.unlock&&i>pos+1e-6);root.setAttribute('aria-label',next?'Next unlock at $'+next.at:'Every unlock reached');
 };
 const stop=()=>{if(frame)globalThis.cancelAnimationFrame?.(frame);frame=0};
 return{element:root,get value(){return shown},
  show(value){stop();shown=value;paint(position(value))},
  // Run the bar from the last target reached to the new one; each circle pops to a check as the fill lands on it.
  animate(from,to,{duration=900,onDone}={}){
   stop();shown=to;const a=position(from),b=position(to);paint(a);if(!(b>a)||!globalThis.requestAnimationFrame){paint(b);onDone?.();return}
   const start=Math.max(0,a),span=b-start,begin=performance.now(),ms=duration*Math.max(1,span),ease=t=>1-Math.pow(1-t,3);
   if(a<0)paint(0);
   const tick=now=>{const t=Math.min(1,(now-begin)/ms);paint(start+span*ease(t));if(t<1)frame=requestAnimationFrame(tick);else{frame=0;onDone?.()}};
   frame=requestAnimationFrame(tick);
  },stop};
}
