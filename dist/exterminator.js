import * as THREE from 'three';
import {createExterminatorCat} from './exterminator-art.js?v=ext1';
import {cash} from './money-format.js?v=ext1';

// auds (Dec 11): when a day ends below $0 the exterminator cat pops its head in from the side of the screen.
// First visit is on the house (cash back to $0). Later visits: sell machines or fixtures until you're out of the red.
import {EXTERMINATOR_LINE} from './exterminator-rules.js?v=ext1';
export {exterminatorDue,forgiveDebt,settleDebt,debtSellables} from './exterminator-rules.js?v=ext1';

const CART='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M1.5 6.5h1.8c.4 0 .8.3.9.7l1.5 7.3c.1.5.5.8 1 .8h7.1c.5 0 .9-.3 1-.8l1.1-4.3"/><path d="M4.6 9.4h7.4"/><circle cx="7.4" cy="19.3" r="1.5"/><circle cx="13.3" cy="19.3" r="1.5"/></svg>';

export function createExterminatorVisit({camera,canvas,getMoney,getSellables,getAnchor,onSell,onForgive,onSettled}){
 const href=new URL('./exterminator.css?v=ext1',import.meta.url).href;
 if(![...document.querySelectorAll('link[rel="stylesheet"]')].some(l=>l.href===href)){const link=document.createElement('link');link.rel='stylesheet';link.href=href;document.head.append(link)}
 const shield=document.createElement('div');shield.className='ext-shield';shield.hidden=true;
 const peek=document.createElement('div');peek.className='ext-peek';peek.hidden=true;
 peek.innerHTML='<div class="ext-cat"><canvas aria-hidden="true"></canvas></div><div class="ext-say" role="status"><p class="ext-line"></p><div class="ext-body"></div></div>';
 const tags=document.createElement('div');tags.className='ext-tags';tags.hidden=true;
 document.body.append(shield,tags,peek);
 const line=peek.querySelector('.ext-line'),body=peek.querySelector('.ext-body');let cvs=peek.querySelector('canvas');
 let active=false,visit=null,done=null,renderer=null,scene=null,cam=null,rig=null,raf=0,t0=0,armed=null,leaving=0;
 const point=new THREE.Vector3();

 function startRender(){
  const fresh=cvs.cloneNode();cvs.replaceWith(fresh);cvs=fresh;
  try{renderer=new THREE.WebGLRenderer({canvas:cvs,alpha:true,antialias:true})}catch{renderer=null;return}
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.1;
  scene=new THREE.Scene();scene.add(new THREE.HemisphereLight('#fff4df','#a9a0a4',2.3));
  const key=new THREE.DirectionalLight('#fff4e6',3);key.position.set(-3,5,6);scene.add(key);
  const fill=new THREE.DirectionalLight('#dbe8ff',.8);fill.position.set(4,3,-2);scene.add(fill);
  cam=new THREE.PerspectiveCamera(30,1,.1,20);cam.position.set(0,.95,3.6);cam.lookAt(0,.85,0);
  rig=createExterminatorCat();rig.setExpression?.('happy');scene.add(rig.model);rig.accessory?.update?.(0);
  // Leaning in from the right edge, one paw up.
  rig.model.rotation.set(0,-.45,.7);rig.model.position.set(1.0,-.1,0);
  rig.limbs.leftArm.rotation.set(-.2,0,-2.3);
  const size=()=>{const r=cvs.getBoundingClientRect();renderer.setSize(r.width||320,r.height||360,false);cam.aspect=(r.width||320)/(r.height||360);cam.updateProjectionMatrix()};size();
  const loop=now=>{if(!renderer)return;const t=(now-t0)/1000;rig.head.rotation.z=-.06+Math.sin(t*2.2)*.05;rig.limbs.leftArm.rotation.z=-2.3+Math.sin(t*6)*.18*Math.max(0,1-t/1.6);rig.update?.(1/60);renderer.render(scene,cam);raf=requestAnimationFrame(loop)};t0=performance.now();raf=requestAnimationFrame(loop);
 }
 function stopRender(){cancelAnimationFrame(raf);raf=0;renderer?.renderLists.dispose();renderer?.dispose();renderer?.forceContextLoss();renderer=null;scene=null;rig=null}

 function coins(owed){return `<div class="ext-coins"><span class="ext-coin was">${cash(-owed)}</span><span class="ext-coin">${cash(0)}</span></div>`}
 function button(text,fn){const b=document.createElement('button');b.type='button';b.className='btn btn-primary ext-ok';b.textContent=text;b.onclick=fn;return b}

 function showFirst(){line.textContent=EXTERMINATOR_LINE;body.innerHTML=`<p class="ext-sub">First time? This one's on me</p>${coins(visit.owed)}`;body.append(button('Thanks',()=>{onForgive?.();finish()}));}
 function showBroke(){line.textContent=EXTERMINATOR_LINE;body.innerHTML=`<p class="ext-sub">Nothing to sell? We're square this time</p>${coins(-getMoney())}`;body.append(button('Thanks',()=>{onForgive?.();finish()}));}
 function showDebt(){
  const money=getMoney();
  if(money>=0){line.textContent="We're square, see ya";body.innerHTML='';tags.replaceChildren();tags.hidden=true;onSettled?.();leaving=setTimeout(finish,1700);return}
  if(!getSellables().length){showBroke();tags.hidden=true;return}
  line.textContent=EXTERMINATOR_LINE;
  const paid=Math.max(0,Math.min(1,1-(-money)/visit.owed));
  body.innerHTML=`<div class="ext-debt"><div class="ext-debt-top"><strong>${cash(money)}</strong><span>of ${cash(visit.owed)}</span></div><div class="ext-track"><i style="width:${(paid*100).toFixed(1)}%"></i></div></div>`;
  renderTags();
 }
 function renderTags(){
  tags.replaceChildren();armed=null;tags.hidden=false;
  for(const item of getSellables()){
   const tag=document.createElement('div');tag.className='ext-tag';tag.dataset.id=item.id;
   tag.innerHTML=`<button type="button" class="ext-sell" aria-label="Sell ${item.title.toLowerCase()} for $${item.price}">${CART}<span>$${item.price}</span></button><div class="ext-confirm" hidden><p>Sell this ${item.title.toLowerCase()}?</p><div><button type="button" class="btn btn-primary ext-keep">Keep</button><button type="button" class="btn btn-secondary ext-yes">Sell $${item.price}</button></div></div>`;
   tag.querySelector('.ext-sell').onclick=()=>arm(tag);
   tag.querySelector('.ext-keep').onclick=()=>arm(null);
   tag.querySelector('.ext-yes').onclick=()=>{const r=onSell?.(item.id);if(r&&r.ok===false){tag.querySelector('.ext-confirm p').textContent=r.message;return}showDebt()};
   tags.append(tag);
  }
  update();
 }
 function arm(tag){armed=tag;for(const t of tags.children){const on=t===tag;t.classList.toggle('is-armed',on);t.querySelector('.ext-confirm').hidden=!on;t.querySelector('.ext-sell').hidden=on}}

 function update(){
  if(!active||tags.hidden)return;
  const rect=canvas.getBoundingClientRect();
  for(const tag of tags.children){
   const anchor=getAnchor(tag.dataset.id);if(!anchor){tag.hidden=true;continue}
   point.copy(anchor).project(camera);tag.hidden=point.z>1;
   tag.style.left=(rect.left+(point.x+1)/2*rect.width).toFixed(1)+'px';tag.style.top=(rect.top+(1-point.y)/2*rect.height).toFixed(1)+'px';
  }
 }
 function start(next,onDone){
  if(active)return true;
  visit=next;done=onDone??null;if(!visit)return false;
  active=true;shield.hidden=false;peek.hidden=false;document.body.classList.add('exterminator-visit');
  peek.classList.remove('is-in','is-out');void peek.offsetWidth;requestAnimationFrame(()=>peek.classList.add('is-in'));
  startRender();
  if(visit.first)showFirst();else showDebt();
  return true;
 }
 function finish(){
  if(!active)return;clearTimeout(leaving);tags.hidden=true;tags.replaceChildren();peek.classList.remove('is-in');peek.classList.add('is-out');
  setTimeout(()=>{stopRender();peek.hidden=true;shield.hidden=true;peek.classList.remove('is-out')},380);
  active=false;document.body.classList.remove('exterminator-visit');const next=done;done=null;visit=null;next?.();
 }
 return{start,update,finish,refresh:()=>{if(active&&!visit?.first&&tags.hidden===false)showDebt()},get active(){return active}};
}
