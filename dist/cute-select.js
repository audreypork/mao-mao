// A soft, on-brand dropdown drawn over a real <select>. The <select> stays in the
// page (hidden) and keeps the value, so forms, saves and tests read it as before.
export function bindCuteSelect(select,host,{label=''}={}){
 const options=[...(select.options??select.children??[])].map(o=>({value:o.value,label:o.textContent}));
 const current=()=>options.find(o=>o.value===select.value)??options[0];
 select.classList.add('cute-select-native');select.tabIndex=-1;select.setAttribute('aria-hidden','true');
 host.classList.add('cute-select');host.replaceChildren();
 const trigger=document.createElement('button'),value=document.createElement('span'),chevron=document.createElement('span'),list=document.createElement('div');
 trigger.type='button';trigger.className='cute-select-trigger';trigger.disabled=!!select.disabled;
 trigger.setAttribute('aria-haspopup','listbox');trigger.setAttribute('aria-expanded','false');trigger.setAttribute('aria-label',label||select.getAttribute?.('aria-label')||'Choose');
 value.className='cute-select-value';value.textContent=current()?.label??'';chevron.className='cute-select-chevron';chevron.setAttribute('aria-hidden','true');
 trigger.append(value,chevron);
 list.className='cute-select-list';list.setAttribute('role','listbox');list.popover='auto';
 const items=options.map(o=>{const item=document.createElement('button');item.type='button';item.className='cute-select-option';item.setAttribute('role','option');item.dataset&&(item.dataset.value=o.value);
  const selected=o.value===select.value;item.setAttribute('aria-selected',String(selected));item.classList.toggle('is-selected',selected);
  const text=document.createElement('span');text.textContent=o.label;const tick=document.createElement('span');tick.className='cute-select-tick';tick.setAttribute('aria-hidden','true');tick.textContent=selected?'✓':'';
  item.append(text,tick);item.onclick=()=>choose(o.value);return item});
 list.append(...items);host.append(trigger,list);
 function place(){const r=trigger.getBoundingClientRect();list.style.left=r.left+'px';list.style.top=(r.bottom+6)+'px';list.style.minWidth=r.width+'px'}
 function open(){if(trigger.disabled)return;place();list.showPopover?.();trigger.setAttribute('aria-expanded','true');host.classList.add('open');(items[options.indexOf(current())]??items[0])?.focus?.()}
 function shut(){list.hidePopover?.();trigger.setAttribute('aria-expanded','false');host.classList.remove('open')}
 function choose(next){shut();trigger.focus?.();if(next===select.value)return;select.value=next;value.textContent=current()?.label??'';
  for(const [i,item] of items.entries()){const on=options[i].value===next;item.setAttribute('aria-selected',String(on));item.classList.toggle('is-selected',on);item.lastChild&&(item.lastChild.textContent=on?'✓':'')}
  if(typeof select.onchange==='function')select.onchange();else select.dispatchEvent?.(new Event('change',{bubbles:true}))}
 trigger.onclick=()=>host.classList.contains?.('open')?shut():open();
 list.addEventListener('toggle',e=>{if(e.newState==='closed'){trigger.setAttribute('aria-expanded','false');host.classList.remove('open')}});
 list.addEventListener('keydown',e=>{const i=items.indexOf(document.activeElement);
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();items[(i+(e.key==='ArrowDown'?1:-1)+items.length)%items.length]?.focus()}
  else if(e.key==='Escape'){e.preventDefault();e.stopPropagation();shut();trigger.focus()}
  else if(e.key==='Tab')shut()});
 trigger.addEventListener('keydown',e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();open()}});
 return {trigger,list,open,close:shut};
}
