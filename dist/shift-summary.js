import {drinkName} from './drinks.js?v=barista-handoff1';
import {shiftProfit} from './progression.js?v=barista-handoff1';
export function recordDrinkSale(customers,drink,amount){
 const sales=customers.drinkSales??={};
 const entry=sales[drink]??={count:0,earned:0};entry.count++;entry.earned+=amount;
}
export function shiftReceipt(round,customers){return{rows:Object.entries(customers.drinkSales??{}).map(([drink,sale])=>({name:drinkName(drink),count:sale.count,earned:sale.earned})),sales:round.earned??0,costs:round.shiftCosts??0,profit:shiftProfit(round)}}
export function createShiftSummary({onOK}){
 const dialog=document.createElement('dialog');dialog.className='shift-summary';dialog.setAttribute('aria-labelledby','shift-summary-title');
 dialog.innerHTML='<h2 id="shift-summary-title">Your shift ended</h2><div class="shift-receipt"></div><button type="button">OK</button>';
 document.body.append(dialog);dialog.addEventListener('cancel',event=>event.preventDefault());
 dialog.querySelector('button').onclick=()=>{dialog.close();onOK()};
 return{close(){dialog.close()},get active(){return dialog.open},show(round,customers){
  if(dialog.open)return;const receipt=shiftReceipt(round,customers),body=dialog.querySelector('.shift-receipt');body.replaceChildren();
  const row=(name,amount,style='')=>{const p=document.createElement('p');p.className=style;const label=document.createElement('span'),value=document.createElement('strong');label.textContent=name;value.textContent=amount;p.append(label,value);body.append(p)};
  for(const item of receipt.rows)row(item.name+' × '+item.count,'$'+item.earned);
  if(!receipt.rows.length)row('No drinks sold','$0');
  row('Total sales','$'+receipt.sales,'receipt-total');if(receipt.costs)row('Wages','−$'+receipt.costs);row('Profit','$'+receipt.profit,'receipt-profit');
  row('Profit target','$'+round.target);row(round.result==='passed'?'Target met':'Target missed',round.result==='passed'?'Next target unlocked':'Retry this target');
  dialog.showModal();dialog.querySelector('button').focus();
 }};
}
