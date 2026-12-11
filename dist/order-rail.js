// In-shift order rail (bottom right): the order to make now on a big paper ticket, the next order on a small one.
// When an order is done its ticket flies off with a whoosh, the next ticket slides over, and a new one clicks onto the rail.
const NOW_TILT='rotate(1.5deg)',NEXT_TILT='rotate(-4deg)';
export function createOrderRail({drinkArt,sound=()=>{},parent=document.body}){
 const el=document.createElement('div');el.className='order-rail';el.id='orderRail';el.setAttribute('role','status');el.hidden=true;parent.append(el);
 let now=null,next=null,shown=false;
 const signature=order=>(order?.items??[]).join(',');
 function ticket(order,kind){
  const t=document.createElement('div');t.className='order-ticket '+kind;
  t.innerHTML='<span class="ticket-peg"></span><div class="ticket-drinks"></div><span class="ticket-meter"><i></i></span>';
  const entry={person:order.person,el:t,items:''};fill(entry,order);return entry;
 }
 function fill(entry,order){
  const sig=signature(order);if(entry.items!==sig){entry.items=sig;entry.el.querySelector('.ticket-drinks').innerHTML=order.items.map(drink=>'<span>'+drinkArt(drink)+'</span>').join('')}
  if(order.fill!=null){const width=Math.round(Math.max(0,Math.min(1,order.fill))*1000)/10+'%',bar=entry.el.querySelector('.ticket-meter i');if(bar.style.width!==width)bar.style.width=width}
  if(order.mood)entry.el.dataset.mood=order.mood;
 }
 const settle=(t,tilt,delay=0)=>t.animate([{transform:tilt},{transform:'rotate(-1deg)'},{transform:'rotate(2.4deg)'},{transform:tilt}].map((k,i)=>i===0||i===3?k:{transform:tilt+' '+k.transform}),{delay,duration:500,easing:'ease-out'});
 function flyOff(entry,animate){
  if(!animate){entry.el.remove();return}
  const r=entry.el.getBoundingClientRect();entry.el.classList.add('leaving');Object.assign(entry.el.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px'});
  entry.el.animate([{transform:NOW_TILT},{transform:'translate(-6px,-10px) rotate(-2deg)',offset:.2},{transform:'translate('+(innerWidth-r.left+40)+'px,30px) rotate(16deg)'}],{duration:620,easing:'cubic-bezier(.5,0,.75,0)',fill:'forwards'}).finished.then(()=>entry.el.remove(),()=>entry.el.remove());
 }
 function promote(entry,order,animate,before){entry.el.classList.replace('next','now');fill(entry,order);
  if(!animate)return;const after=entry.el.getBoundingClientRect();
  const scale=before.height/Math.max(1,after.height),dx=before.left-after.left,dy=before.top-after.top;
  entry.el.style.transformOrigin='0 0';
  const slide=entry.el.animate([{transform:'translate('+dx+'px,'+dy+'px) scale('+scale+') '+NEXT_TILT},{transform:'translate(0,0) scale(1) rotate(4deg)',offset:.7},{transform:NOW_TILT}],{delay:380,duration:620,easing:'cubic-bezier(.3,.7,.3,1)',fill:'backwards'});
  slide.finished.then(()=>{entry.el.style.transformOrigin='';settle(entry.el,NOW_TILT)},()=>{entry.el.style.transformOrigin=''});
  entry.el.querySelector('.ticket-meter').animate([{opacity:0,transform:'scaleX(.4)'},{opacity:1,transform:'none'}],{delay:850,duration:300,easing:'ease-out',fill:'backwards'});
 }
 function swingIn(entry,tilt,delay,animate){
  if(!animate)return;
  entry.el.animate([{transform:'translateX(-170px) rotate(-14deg)',opacity:0},{transform:'translateX(8px) rotate(3deg)',opacity:1,offset:.6},{transform:'rotate(-6deg)',offset:.82},{transform:tilt}],{delay,duration:720,easing:'cubic-bezier(.3,.7,.3,1)',fill:'backwards'});
  setTimeout(()=>sound('new'),delay+430);
 }
 // nowOrder/nextOrder: {person, items:[drink...], fill:0-1 (now only), mood} or null.
 function update(nowOrder,nextOrder,{hidden=false}={}){
  const visible=!hidden&&!!(nowOrder||nextOrder);
  // Changes made while the rail is hidden (or as it appears) snap into place without sound.
  const animate=visible&&!document.hidden&&(shown||(!now&&!next));shown=visible;el.hidden=!visible;
  let promoted=false,swingDelay=0;
  if((now?.person??null)!==(nowOrder?.person??null)){
   const nextRect=next?.el.getBoundingClientRect();
   if(now){flyOff(now,animate);if(animate)setTimeout(()=>sound('done'),330);now=null;swingDelay=780}
   if(nowOrder){
    if(next&&next.person===nowOrder.person){now=next;next=null;el.append(now.el);promote(now,nowOrder,animate,nextRect);promoted=true}
    else{now=ticket(nowOrder,'now');el.append(now.el);swingIn(now,NOW_TILT,swingDelay,animate);swingDelay+=200}
   }
  }else if(now)fill(now,nowOrder);
  if((next?.person??null)!==(nextOrder?.person??null)){
   if(next){next.el.remove();next=null}
   if(nextOrder){next=ticket(nextOrder,'next');el.prepend(next.el);swingIn(next,NEXT_TILT,promoted?780:swingDelay,animate)}
  }else if(next)fill(next,nextOrder);
 }
 function clear(){now?.el.remove();next?.el.remove();now=next=null;shown=false;el.hidden=true}
 return{el,update,clear};
}
