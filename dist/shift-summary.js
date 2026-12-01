import {drinkName} from './drinks.js?v=barista-handoff1';
import {shiftProfit} from './progression.js?v=barista-handoff1';
export function recordDrinkSale(customers,drink,amount){
 const sales=customers.drinkSales??={};
 const entry=sales[drink]??={count:0,earned:0};entry.count++;entry.earned+=amount;
}
export function shiftReceipt(round,customers){return{rows:Object.entries(customers.drinkSales??{}).map(([drink,sale])=>({name:drinkName(drink),count:sale.count,earned:sale.earned})),sales:round.earned??0,costs:round.shiftCosts??0,profit:shiftProfit(round)}}
export function createShiftSummary({onOK}){
 const dialog=document.createElement('dialog');dialog.className='shift-summary';dialog.setAttribute('aria-labelledby','shift-summary-title');
 dialog.innerHTML=`<div class="shift-art" aria-hidden="true"><svg viewBox="0 0 360 180" fill="none"><ellipse cx="180" cy="159" rx="132" ry="12" fill="currentColor" opacity=".09"/><path d="M72 145V80a108 108 0 0 1 216 0v65" fill="var(--shift-sky)"/><circle cx="244" cy="65" r="26" fill="var(--shift-sun)"/><path d="M60 146h240" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><path d="M105 143c-21-3-26-24-13-34 9-7 18-3 21 4" stroke="#bc8965" stroke-width="13" stroke-linecap="round"/><path d="M118 142c-11-25-1-44 21-48l-4-35 31 16c12-3 25-3 38 0l28-16-2 36c19 8 27 25 18 47" fill="#d8a778" stroke="#825e46" stroke-width="3" stroke-linejoin="round"/><path d="m143 71 3 16 12-6m65-10-3 16-11-6" fill="#c98573"/><path class="cat-rest" d="M151 105q8 8 16 0m31 0q8 8 16 0" stroke="#654b3d" stroke-width="3" stroke-linecap="round"/><path class="cat-cheer" d="m151 109 8-7 8 7m31 0 8-7 8 7" stroke="#654b3d" stroke-width="3" stroke-linecap="round"/><path d="m178 113 5 4 5-4m-5 4v5m0 0q-6 5-10 0m10 0q6 5 10 0" stroke="#825e46" stroke-width="2.5" stroke-linecap="round"/><ellipse cx="145" cy="117" rx="8" ry="4" fill="#cb8c79"/><ellipse cx="221" cy="117" rx="8" ry="4" fill="#cb8c79"/><path d="M136 142q-4-14 7-14h13q11 0 7 14m38 0q-4-14 7-14h13q11 0 7 14" fill="#edcaa4" stroke="#825e46" stroke-width="2.5"/><path d="M263 116h13a8 8 0 0 1 0 16h-10" stroke="#825e46" stroke-width="4"/><path d="M246 111h23v23a9 9 0 0 1-9 9h-5a9 9 0 0 1-9-9z" fill="#fff5df" stroke="#825e46" stroke-width="3"/><path d="M253 102q-5-6 0-12m9 12q-5-6 0-12" stroke="#825e46" stroke-width="2" stroke-linecap="round" opacity=".5"/><g class="shift-sparkles" fill="var(--shift-sun)"><path d="m91 43 4 10 10 4-10 4-4 10-4-10-10-4 10-4zm179 40 3 7 7 3-7 3-3 7-3-7-7-3 7-3z"/><circle cx="122" cy="35" r="4"/><circle cx="285" cy="58" r="3"/></g></svg></div><p class="shift-eyebrow">Aprons off. Kettle on.</p><h2 id="shift-summary-title"></h2><p class="shift-message"></p><div class="shift-goal"><div class="shift-goal-numbers"><strong></strong><span></span></div><div class="shift-goal-track" role="progressbar" aria-label="Shift goal"><span></span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z"/></svg></div><p class="shift-goal-caption"></p></div><details class="shift-details"><summary>The day's takings</summary><div class="shift-receipt"></div></details><button type="button"></button>`;
 document.body.append(dialog);dialog.addEventListener('cancel',event=>event.preventDefault());
 dialog.querySelector('button').onclick=()=>{dialog.close();onOK()};
 return{close(){dialog.close()},get active(){return dialog.open},show(round,customers){
  if(dialog.open)return;const receipt=shiftReceipt(round,customers),body=dialog.querySelector('.shift-receipt');body.replaceChildren();
  const row=(name,amount,style='')=>{const p=document.createElement('p');p.className=style;const label=document.createElement('span'),value=document.createElement('strong');label.textContent=name;value.textContent=amount;p.append(label,value);body.append(p)};
  for(const item of receipt.rows)row(item.name+' × '+item.count,'$'+item.earned);
  if(!receipt.rows.length)row('No drinks sold','$0');
  row('Total sales','$'+receipt.sales,'receipt-total');if(receipt.costs)row('Wages','−$'+receipt.costs);row('Profit','$'+receipt.profit,'receipt-profit');
  const passed=round.result==='passed',target=Math.max(0,round.target??0),percent=target>0?Math.max(0,Math.min(100,receipt.profit/target*100)):0;
  dialog.classList.toggle('shift-passed',passed);
  dialog.querySelector('#shift-summary-title').textContent=passed?'Look at you grow.':"There’s always tomorrow.";
  dialog.querySelector('.shift-message').textContent=passed?'A little café. A lovely day.':'Rest those paws. A fresh shift awaits.';
  dialog.querySelector('.shift-goal-numbers strong').textContent='$'+receipt.profit;
  dialog.querySelector('.shift-goal-numbers span').textContent='of $'+target;
  const track=dialog.querySelector('.shift-goal-track');track.setAttribute('aria-valuemin','0');track.setAttribute('aria-valuemax','100');track.setAttribute('aria-valuenow',String(Math.round(percent)));track.setAttribute('aria-valuetext','$'+receipt.profit+' of $'+target);
  track.querySelector('span').style.width=percent+'%';
  dialog.querySelector('.shift-goal-caption').textContent=passed?'Today’s goal, beautifully done.':'$'+Math.max(0,target-receipt.profit)+' short of today’s goal';
  dialog.querySelector('.shift-details').open=false;
  dialog.querySelector('button').textContent=passed?'On to tomorrow':'Try another shift';
  dialog.showModal();dialog.querySelector('button').focus();
 }};
}
