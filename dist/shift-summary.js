import {drinkName} from './drinks.js?v=matcha-heart2';
import {shiftProfit} from './progression.js?v=goals200';
// Tips (perfect shots, specialty bonuses) are kept apart from drink prices so the receipt can list them on their own line.
export function recordDrinkSale(customers,drink,amount,tip=0){
 if(tip>0)customers.shiftTips=(customers.shiftTips??0)+tip;
 const sales=customers.drinkSales??={};
 const entry=sales[drink]??={count:0,earned:0};entry.count++;entry.earned+=amount;
}
export function shiftReceipt(round,customers){return{rows:Object.entries(customers.drinkSales??{}).map(([drink,sale])=>({name:drinkName(drink),count:sale.count,earned:sale.earned})),tips:customers.shiftTips??0,sales:round.earned??0,costs:round.shiftCosts??0,profit:shiftProfit(round)}}
const STAR='<svg viewBox="0 0 200 200" aria-hidden="true"><path d="M100 13 Q105 13 109 23 L130 64 176 71 Q188 73 180 83 L147 117 154 163 Q156 176 144 170 L100 149 56 170 Q44 176 46 163 L53 117 20 83 Q12 73 24 71 L70 64 91 23 Q95 13 100 13Z"/></svg>';
export const money=value=>(value<0?'−$':'$')+Math.abs(Math.round(value));
// The tally walks the receipt one line at a time: each drink adds to the running total, wages take away from it.
export function tallySteps(receipt){
 const steps=[];let total=0;
 for(const item of receipt.rows){total+=item.earned;steps.push({name:item.name,count:item.count,amount:money(item.earned),total})}
 if(receipt.tips>0){total+=receipt.tips;steps.push({name:'Tips',amount:money(receipt.tips),total})}
 const other=(receipt.sales??total)-total;if(other>0){total+=other;steps.push({name:'Other sales',amount:money(other),total})}
 if(!steps.length)steps.push({name:'No drinks sold',amount:'$0',total});
 if(receipt.costs){total-=receipt.costs;steps.push({name:'Wages',amount:'−$'+receipt.costs,total,cost:true})}
 return steps;
}
const TALLY_DELAY=220,TALLY_TWEEN=160;
// The rubber stamp (receipt-stamp in shift-summary.css) shrinks onto the paper and touches it about 90ms after it starts.
// onStamp is told that far ahead so the sound can start early and land its hit exactly on the touch.
const STAMP_AT=TALLY_TWEEN+120,STAMP_HIT=90,STAMP_CUE=250;
// Lines land in a fast fast fast slow rhythm, and the wages line always waits for a slow beat.
export function tallyTimes(steps){
 const times=[];let at=TALLY_DELAY;
 steps.forEach((step,index)=>{if(index){const slow=step.cost||index%4===0;at+=slow?250:85}times.push(at)});
 return times;
}
// Stamped letters bob up, down, up, down, each tipped the other way from its neighbour, so the total looks hand-stamped.
const JITTER=[[-3,-2.5],[3,2],[-2,-2],[4,2.5],[-3,-1.5],[2,2.5],[-4,-2],[3,1.5]];
function stampLetters(target,text){target.replaceChildren();[...text].forEach((ch,i)=>{const letter=document.createElement('i');letter.textContent=ch;const [turn,lift]=JITTER[i%JITTER.length];letter.style.transform=`translateY(${lift}px) rotate(${turn}deg)`;target.append(letter)})}
const easeOut=t=>1-Math.pow(1-t,3);
export function createShiftSummary({onOK,createCelebration,getPlayer,onTally,onStamp,onGoal,transition}={}){
 const dialog=document.createElement('dialog');dialog.className='shift-summary';dialog.setAttribute('aria-labelledby','shift-summary-title');
 dialog.innerHTML=`<div class="shift-hero"><div class="shift-stage" aria-hidden="true"></div><h2 id="shift-summary-title"></h2><div class="shift-goal"><div class="shift-goal-numbers"><strong></strong><span></span></div><div class="shift-goal-track" role="progressbar" aria-label="Shift goal"><span></span><i class="shift-goal-star">${STAR}</i></div></div></div><div class="shift-receipt-paper"><div class="shift-receipt"></div><p class="shift-receipt-total"><span class="stamp-word"></span><strong class="stamp-word"></strong></p></div><button type="button"></button>`;
 document.body.append(dialog);dialog.addEventListener('cancel',event=>event.preventDefault());
 let celebration=null,timers=[],frame=0;const reduced=()=>globalThis.matchMedia?.('(prefers-reduced-motion:reduce)').matches??false;
 const stopTally=()=>{for(const id of timers)clearTimeout(id);timers=[];if(frame)globalThis.cancelAnimationFrame?.(frame);frame=0};
 const close=()=>{stopTally();dialog.close();celebration?.stop()};
 // transition: the clipboard wipe from Finish shift back to the café (auds, Dec 13).
 let leaving=false;dialog.querySelector('button').onclick=()=>{if(leaving)return;const go=()=>{leaving=false;close();onOK()};if(transition){leaving=true;transition(go)}else go()};
 return{close,get active(){return dialog.open},show(round,customers){
  if(dialog.open)return;stopTally();
  const receipt=shiftReceipt(round,customers),body=dialog.querySelector('.shift-receipt'),steps=tallySteps(receipt);body.replaceChildren();
  const passed=round.result==='passed',target=Math.max(0,round.target??0);
  const percentOf=value=>target>0?Math.max(0,Math.min(100,value/target*100)):0;
  const amount=dialog.querySelector('.shift-goal-numbers strong'),track=dialog.querySelector('.shift-goal-track'),fill=track.querySelector('span'),star=track.querySelector('.shift-goal-star');
  const rows=steps.map(step=>{const p=document.createElement('p');p.className='tally-row'+(step.cost?' tally-cost':'');const label=document.createElement('span'),value=document.createElement('strong');label.textContent=step.name;if(step.count){const qty=document.createElement('em');qty.textContent='×'+step.count;label.append(qty)}value.textContent=step.amount;p.append(label,value);body.append(p);return p});
  const totalRow=dialog.querySelector('.shift-receipt-total');totalRow.classList.remove('is-in');totalRow.parentElement?.classList.remove('is-stamped');stampLetters(totalRow.querySelector('span'),'Total');stampLetters(totalRow.querySelector('strong'),money(receipt.profit)+'!');totalRow.setAttribute('aria-label','Total '+money(receipt.profit));
  let lit=false,displayed=0;
  const paint=value=>{displayed=value;const percent=percentOf(value);amount.textContent=money(value);fill.style.width=percent+'%';star.style.left=percent+'%';
   const reached=passed&&target>0&&value>=target;if(reached!==lit){lit=reached;star.classList.toggle('is-lit',reached);if(reached)onGoal?.()}};
  dialog.classList.toggle('shift-passed',passed);
  dialog.querySelector('#shift-summary-title').textContent=passed?'Goal reached!':'Not quite today';
  dialog.querySelector('.shift-goal-numbers span').textContent='of $'+target;
  track.setAttribute('aria-valuemin','0');track.setAttribute('aria-valuemax','100');track.setAttribute('aria-valuenow',String(Math.round(percentOf(receipt.profit))));track.setAttribute('aria-valuetext',money(receipt.profit)+' of $'+target);
  dialog.querySelector('button').textContent='Finish shift';
  dialog.showModal();dialog.querySelector('button').focus();
  if(createCelebration&&getPlayer){try{celebration??=createCelebration({parent:dialog.querySelector('.shift-stage')});celebration.play(getPlayer(),{reducedMotion:reduced(),expression:passed?'happy':'sad'})}catch{}}
  const instant=reduced();
  if(instant){for(const row of rows)row.classList.add('is-in');totalRow.classList.add('is-in');paint(receipt.profit);return}
  dialog.classList.add('is-tallying');paint(0);
  const times=tallyTimes(steps);
  const tween=(from,to)=>{
   if(frame)globalThis.cancelAnimationFrame?.(frame);frame=0;
   if(!globalThis.requestAnimationFrame){paint(to);return}
   const begin=performance.now();
   const tick=now=>{const t=Math.min(1,(now-begin)/TALLY_TWEEN);paint(from+(to-from)*easeOut(t));frame=t<1?requestAnimationFrame(tick):0};frame=requestAnimationFrame(tick);
  };
  steps.forEach((step,index)=>timers.push(setTimeout(()=>{
   const row=rows[index];row.classList.add('is-in');row.scrollIntoView?.({block:'nearest',behavior:'smooth'});
   onTally?.(index,step.cost?'cost':'sale');tween(displayed,step.total);
   amount.animate?.([{transform:'scale(1)'},{transform:'scale(1.14)'},{transform:'scale(1)'}],{duration:200,easing:'cubic-bezier(.34,1.56,.64,1)'});
   if(index===steps.length-1){timers.push(setTimeout(()=>onStamp?.(receipt.profit,STAMP_CUE/1000),STAMP_AT+STAMP_HIT-STAMP_CUE));timers.push(setTimeout(()=>{dialog.classList.remove('is-tallying');totalRow.classList.add('is-in');totalRow.parentElement?.classList.add('is-stamped');onTally?.(steps.length,'stamp')},STAMP_AT))}
  },times[index])));
 }};
}
