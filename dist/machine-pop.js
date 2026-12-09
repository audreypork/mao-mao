// Click a machine once between shifts: a small card floats above it to upgrade or sell it.
// Dragging the machine never opens it.
const STAR_SVG='<svg viewBox="0 0 24 24" aria-hidden="true"><polygon points="12.00,4.00 14.88,8.64 20.18,9.94 16.66,14.11 17.05,19.56 12.00,17.50 6.95,19.56 7.34,14.11 3.82,9.94 9.12,8.64"/></svg>';
export function createMachinePopover({THREE,camera,canvas,getItem,getAnchor,onBuy}){
 const root=document.createElement('div');root.className='machine-pop';root.hidden=true;root.setAttribute('role','dialog');
 root.innerHTML='<div class="machine-pop-heading"><h3></h3><span class="machine-pop-stars"></span></div><p class="machine-pop-description"></p><div class="machine-pop-actions"><button class="btn btn-secondary machine-pop-sell"></button><button class="btn btn-primary machine-pop-upgrade"></button></div><p class="machine-pop-message" role="status"></p>';
 document.body.append(root);
 const $=s=>root.querySelector(s),title=$('h3'),stars=$('.machine-pop-stars'),description=$('.machine-pop-description'),sell=$('.machine-pop-sell'),upgrade=$('.machine-pop-upgrade'),message=$('.machine-pop-message');
 const now=document.createElement('span'),then=document.createElement('span');now.className='machine-pop-now';then.className='machine-pop-then';then.setAttribute('aria-live','polite');description.append(now,then);
 const point=new THREE.Vector3();let stationId=null,item=null,previewing=false;
 root.addEventListener('pointerdown',e=>e.stopPropagation());
 function render(){
  item=getItem(stationId);if(!item){close();return}
  root.setAttribute('aria-label',item.title);title.textContent=item.title;
  const max=item.maxLevel??5;stars.innerHTML='';stars.setAttribute('aria-label','Level '+item.currentLevel+' of '+max);
  for(let i=1;i<=max;i++){const star=document.createElement('span');star.innerHTML=STAR_SVG;star.className=i<=item.currentLevel?'earned':i===item.currentLevel+1?'next':'';stars.append(star)}
  showDescription();
  const canSell=item.sellPrice>0;sell.textContent=canSell?'Sell $'+item.sellPrice:'Sell';sell.disabled=!canSell;sell.title=canSell?'':'Your first one stays';
  upgrade.textContent=item.maxed?'Fully upgraded':'Upgrade $'+item.price;upgrade.disabled=!!item.maxed;upgrade.classList.toggle('is-maxed',!!item.maxed);
 }
 // Current text and next-level text sit in the same spot; hovering Upgrade slides one out and the other in.
 function showDescription(){
  const next=previewing&&item?.nextDescription&&!item.maxed;root.classList.toggle('is-previewing',!!next);
  now.textContent=item?.description??'';if(item?.nextDescription){then.innerHTML='<b class="machine-pop-next">Next</b> ';then.append(item.nextDescription)}else then.textContent='';
 }
 const preview=on=>{previewing=on;showDescription()};
 upgrade.addEventListener('pointerenter',()=>preview(true));upgrade.addEventListener('pointerleave',()=>preview(false));
 upgrade.addEventListener('focus',()=>preview(true));upgrade.addEventListener('blur',()=>preview(false));
 upgrade.onclick=e=>{if(!item||item.maxed)return;const result=onBuy(item.id,e);message.textContent=result?.ok?'':result?.message??'';render()};
 sell.onclick=e=>{if(!item)return;const result=onBuy('machine:sell:'+item.sellId,e);if(result?.ok)close();else message.textContent=result?.message??''};
 function place(){
  const anchor=stationId&&getAnchor(stationId);if(!anchor){close();return}
  point.copy(anchor).project(camera);const r=canvas.getBoundingClientRect();
  root.style.left=((point.x+1)/2*r.width+r.left)+'px';root.style.top=((1-point.y)/2*r.height+r.top)+'px';
 }
 function open(id){stationId=id;previewing=false;message.textContent='';render();if(!item)return false;root.hidden=false;place();root.classList.remove('is-entering');void root.offsetWidth;root.classList.add('is-entering');return true}
 function close(){if(root.hidden&&!stationId)return;stationId=null;item=null;root.hidden=true}
 window.addEventListener('keydown',e=>{if(e.key==='Escape'&&!root.hidden)close()});
 return{get active(){return!root.hidden},get stationId(){return stationId},open,close,update(){if(!root.hidden)place()},refresh(){if(!root.hidden)render()}};
}
