// One-time tip pinned under the first waiting rat's order card, pointing at its patience bar.
// It appears once the patience clock is actually running (after the coffee lesson), stays while that
// rat waits, and is learned for this saved game when the rat is served, leaves, or after a while.
export const PATIENCE_TIP_KIND='patience-tip-v1';
export const PATIENCE_TIP_SECONDS=9;

export function patienceTipState(state,{eligible,personKey,dt=0}){
 if(state.done)return{...state,visible:false};
 if(state.key==null){
  if(!eligible||personKey==null)return{...state,visible:false};
  return{...state,key:personKey,shown:0,visible:true};
 }
 // The rat we pointed at was served or gave up: the lesson has landed.
 if(personKey!==state.key)return{...state,done:true,visible:false};
 if(!eligible)return{...state,visible:false};
 const shown=state.shown+Math.max(0,dt);
 if(shown>=PATIENCE_TIP_SECONDS)return{...state,shown,done:true,visible:false};
 return{...state,shown,visible:true};
}

export function createPatienceTip({isSeen,markSeen}){
 const tip=document.createElement('div');tip.className='patience-tip';tip.setAttribute('role','status');tip.hidden=true;
 tip.innerHTML='<strong>Uh oh!</strong><span>Rats get pissy when you’re slow, serve while their bar is green for tips!</span>';
 document.body.append(tip);
 let state={key:null,shown:0,done:false,visible:false};
 return{
  reset(){state={key:null,shown:0,done:false,visible:false};tip.hidden=true},
  update({eligible,personKey,anchor,dt}){
   if(isSeen()&&!state.done){state={...state,done:true}}
   const wasDone=state.done;
   state=patienceTipState(state,{eligible:eligible&&!!anchor,personKey,dt});
   if(state.done&&!wasDone)markSeen();
   tip.hidden=!state.visible;if(tip.hidden)return;
   tip.style.left=(anchor.left+anchor.width/2)+'px';tip.style.top=(anchor.bottom+18)+'px';
  }
 };
}
