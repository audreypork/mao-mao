import {drinkName} from './drinks.js?v=barista-handoff1';
import {shiftProfit} from './progression.js?v=barista-handoff1';
export function recordDrinkSale(customers,drink,amount){
 const sales=customers.drinkSales??={};
 const entry=sales[drink]??={count:0,earned:0};entry.count++;entry.earned+=amount;
}
export function shiftReceipt(round,customers){return{rows:Object.entries(customers.drinkSales??{}).map(([drink,sale])=>({name:drinkName(drink),count:sale.count,earned:sale.earned})),sales:round.earned??0,costs:round.shiftCosts??0,profit:shiftProfit(round)}}
const STAR='<svg viewBox="0 0 200 200" aria-hidden="true"><path d="M100 13 Q105 13 109 23 L130 64 176 71 Q188 73 180 83 L147 117 154 163 Q156 176 144 170 L100 149 56 170 Q44 176 46 163 L53 117 20 83 Q12 73 24 71 L70 64 91 23 Q95 13 100 13Z"/></svg>';
export function createShiftSummary({onOK,createCelebration,getPlayer}={}){
 const dialog=document.createElement('dialog');dialog.className='shift-summary';dialog.setAttribute('aria-labelledby','shift-summary-title');
 dialog.innerHTML=`<div class="shift-stage" aria-hidden="true"></div><h2 id="shift-summary-title"></h2><div class="shift-goal"><div class="shift-goal-numbers"><strong></strong><span></span></div><div class="shift-goal-track" role="progressbar" aria-label="Shift goal"><span></span>${STAR}</div><p class="shift-goal-caption"></p></div><details class="shift-details"><summary>Your earnings</summary><div class="shift-receipt"></div></details><button type="button"></button>`;
 document.body.append(dialog);dialog.addEventListener('cancel',event=>event.preventDefault());
 let celebration=null;const reduced=()=>globalThis.matchMedia?.('(prefers-reduced-motion:reduce)').matches??false;
 const close=()=>{dialog.close();celebration?.stop()};
 dialog.querySelector('button').onclick=()=>{close();onOK()};
 return{close,get active(){return dialog.open},show(round,customers){
  if(dialog.open)return;const receipt=shiftReceipt(round,customers),body=dialog.querySelector('.shift-receipt');body.replaceChildren();
  const row=(name,amount,style='')=>{const p=document.createElement('p');p.className=style;const label=document.createElement('span'),value=document.createElement('strong');label.textContent=name;value.textContent=amount;p.append(label,value);body.append(p)};
  for(const item of receipt.rows)row(item.name+' × '+item.count,'$'+item.earned);
  if(!receipt.rows.length)row('No drinks sold','$0');
  row('Total sales','$'+receipt.sales,'receipt-total');if(receipt.costs)row('Wages','−$'+receipt.costs);row('Profit','$'+receipt.profit,'receipt-profit');
  const passed=round.result==='passed',target=Math.max(0,round.target??0),percent=target>0?Math.max(0,Math.min(100,receipt.profit/target*100)):0;
  dialog.classList.toggle('shift-passed',passed);
  dialog.querySelector('#shift-summary-title').textContent=passed?'Goal reached!':'Not quite today';
  dialog.querySelector('.shift-goal-numbers strong').textContent='$'+receipt.profit;
  dialog.querySelector('.shift-goal-numbers span').textContent='of $'+target;
  const track=dialog.querySelector('.shift-goal-track');track.setAttribute('aria-valuemin','0');track.setAttribute('aria-valuemax','100');track.setAttribute('aria-valuenow',String(Math.round(percent)));track.setAttribute('aria-valuetext','$'+receipt.profit+' of $'+target);
  track.querySelector('span').style.width=percent+'%';
  dialog.querySelector('.shift-goal-caption').textContent=passed?'':'$'+Math.max(0,target-receipt.profit)+' short of the goal';
  dialog.querySelector('.shift-details').open=false;
  dialog.querySelector('button').textContent='Finish shift';
  dialog.showModal();dialog.querySelector('button').focus();
  if(createCelebration&&getPlayer){try{celebration??=createCelebration({parent:dialog.querySelector('.shift-stage')});celebration.play(getPlayer(),{reducedMotion:reduced(),expression:passed?'happy':'sad'})}catch{}}
 }};
}
