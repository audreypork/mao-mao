// Recipe book (auds, Dec 2026): a chunky brown book that shows every drink the café can make.
// Left page: all drinks as tiles (ones you haven't unlocked yet are greyed "???"). Right page: the
// picked drink as the real 3D cup (hot drinks steam), and its steps as pictures of the real stations.
// Open it from the book button next to Upgrades, "Recipes" in the Esc menu, or the B key.
import {availableRecipes} from './recipes.js?v=barista-handoff1';
import {matchaOnMenu} from './matcha-onboarding.js?v=milk-first2';
import {isExitKey} from './closeup-x.js?v=x1';
import {RECIPE_MAX_LEVEL,recipeLevel,levelledPrice,recipeUpgradeCost} from './recipe-levels.js?v=levels1';
// Same rounded star as the Upgrades shop's machine levels.
const STAR='<svg viewBox="0 0 24 24" aria-hidden="true"><polygon points="12.00,4.00 14.88,8.64 20.18,9.94 16.66,14.11 17.05,19.56 12.00,17.50 6.95,19.56 7.34,14.11 3.82,9.94 9.12,8.64"/></svg>';

export const RECIPE_BOOK_ORDER=['coffee','latte','iced-coffee','iced-latte','matcha','matcha-latte','iced-matcha-latte','dirty-matcha-latte','dirty-iced-matcha-latte'];
// The order you actually make each drink in, as stations (see the *-onboarding.js lessons).
export const RECIPE_STEPS={
 coffee:['cups','coffee'],
 latte:['cups','coffee','milk'],
 'iced-coffee':['cups','coffee','ice'],
 'iced-latte':['cups','coffee','milk','ice'],
 matcha:['cups','matcha'],
 'matcha-latte':['cups','matcha','milk'],
 'iced-matcha-latte':['cups','matcha','milk','ice'],
 'dirty-matcha-latte':['cups','matcha','milk','coffee'],
 'dirty-iced-matcha-latte':['cups','matcha','milk','coffee','ice']
};
// Short captions, no full stops (auds's copy rule). Coffee added to a matcha says so.
export function stepCaption(step,index){
 if(step==='coffee')return index>1?'Add coffee at the coffee machine':'Coffee machine';
 return {cups:'Grab a cup',milk:'Add milk from the fridge',matcha:'Matcha station',ice:'Add ice'}[step]??step;
}
// What customers can order right now = what the book shows unlocked.
export function unlockedRecipes(kitchen){
 const ready=new Set(availableRecipes(kitchen).filter(kind=>matchaOnMenu(kitchen,kind)));
 return RECIPE_BOOK_ORDER.filter(kind=>ready.has(kind));
}
export function recipeBookEntries(kitchen){
 const unlocked=new Set(unlockedRecipes(kitchen));
 return RECIPE_BOOK_ORDER.map(kind=>({kind,unlocked:unlocked.has(kind),steps:RECIPE_STEPS[kind].map((station,i)=>({station,caption:stepCaption(station,i)}))}));
}

// Station portraits come with empty space around the model. Trim it once so every step fills its tile.
const trimmed=new Map();
function trimPicture(url){
 if(!url||trimmed.has(url))return trimmed.get(url)??Promise.resolve(url);
 const job=new Promise(resolve=>{const img=new Image();img.onload=()=>{try{
  const c=document.createElement('canvas');c.width=img.width;c.height=img.height;const x=c.getContext('2d');x.drawImage(img,0,0);
  const a=x.getImageData(0,0,c.width,c.height).data;let l=c.width,t=c.height,r=-1,b=-1;
  for(let y=0;y<c.height;y++)for(let X=0;X<c.width;X++)if(a[(y*c.width+X)*4+3]>8){if(X<l)l=X;if(X>r)r=X;if(y<t)t=y;if(y>b)b=y}
  if(r<0)return resolve(url);const o=document.createElement('canvas');o.width=r-l+1;o.height=b-t+1;o.getContext('2d').drawImage(c,l,t,o.width,o.height,0,0,o.width,o.height);resolve(o.toDataURL('image/png'));
 }catch{resolve(url)}};img.onerror=()=>resolve(url);img.src=url});
 trimmed.set(url,job);return job;
}

const arrow='<svg class="recipe-arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h12M12 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>';

export function createRecipeBook({getMoney=()=>0,canUpgrade=()=>false,onUpgrade=null,getKitchen,drinkPicture,stationPicture,drinkName,isHot,THREE=null,steam=null,onOpen=()=>{},onClose=()=>{}}){
 const dialog=document.createElement('dialog');dialog.className='recipe-book';dialog.setAttribute('aria-label','Recipes');
 dialog.innerHTML=`<div class="recipe-book-body"><div class="recipe-cover" aria-hidden="true"></div><div class="recipe-pages">
  <section class="recipe-page recipe-left"><h1>Recipes</h1><div class="recipe-grid" role="list"></div></section>
  <section class="recipe-page recipe-right" aria-live="polite"><span class="recipe-ribbon" aria-hidden="true"></span><div class="recipe-hero"><span class="recipe-cup"><canvas class="recipe-steam" aria-hidden="true"></canvas><img alt=""></span><div class="recipe-title"><h2></h2><p class="recipe-stars"></p><p class="recipe-price"></p></div></div><div class="recipe-steps"></div><button type="button" class="btn btn-primary recipe-upgrade"></button></section>
 </div></div><button type="button" class="closeup-x recipe-close" aria-label="Close (X)" title="Close (X)"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg></button>`;
 document.body.append(dialog);
 const stars=dialog.querySelector('.recipe-stars'),price=dialog.querySelector('.recipe-price'),upgrade=dialog.querySelector('.recipe-upgrade'),grid=dialog.querySelector('.recipe-grid'),title=dialog.querySelector('.recipe-right h2'),cupImg=dialog.querySelector('.recipe-cup img'),steps=dialog.querySelector('.recipe-steps'),canvas=dialog.querySelector('.recipe-steam');
 let entries=[],current=null,finish=null,fresh=new Set(),pop=false,order=0;
 const picture=(fn,arg)=>{try{return fn(arg)||''}catch{return ''}};
 function render(){
  grid.replaceChildren(...entries.map(entry=>{
   const tile=document.createElement('button');tile.type='button';tile.className='recipe-tile';tile.setAttribute('role','listitem');tile.dataset.kind=entry.kind;
   tile.classList.toggle('locked',!entry.unlocked);tile.classList.toggle('fresh',fresh.has(entry.kind));tile.classList.toggle('pop',pop&&fresh.has(entry.kind));tile.classList.toggle('on',entry.kind===current);tile.disabled=!entry.unlocked;
   const img=document.createElement('img');img.alt='';img.src=picture(drinkPicture,entry.kind);
   const name=document.createElement('span');name.className='recipe-name';name.textContent=entry.unlocked?drinkName(entry.kind):'';
   // auds: a locked drink gives nothing away, just one big question mark.
   const mystery=document.createElement('span');mystery.className='recipe-mystery';mystery.textContent='?';mystery.setAttribute('aria-hidden','true');
   if(!entry.unlocked){tile.setAttribute('aria-label','Not unlocked yet');img.removeAttribute('src')}
   tile.classList.toggle('mystery',!entry.unlocked||(pop&&fresh.has(entry.kind)));
   tile.append(img,name,mystery);
   // A just-unlocked drink: flips from the big ? to the real cup, one after another, with a confetti pop (auds: no +, it reads like an add button).
   if(fresh.has(entry.kind)){if(pop){const burst=document.createElement('b');burst.className='recipe-confetti';burst.setAttribute('aria-hidden','true');burst.innerHTML=Array.from({length:14},(_,i)=>`<i style="--a:${i*360/14}deg;--d:${48+(i*29)%34}px;--c:${['#e6b557','#d7806d','#85a76f','#89b8c0','#be94bd'][i%5]};--delay:${order*.9+.95}s"></i>`).join('');tile.style.setProperty('--delay',(order*.9+.6)+'s');{const wait=(order*.9+1.25)*1000;setTimeout(()=>tile.classList.remove('mystery'),matchMedia('(prefers-reduced-motion: reduce)').matches?0:wait)}order++;tile.append(burst)}}
   tile.onclick=()=>show(entry.kind);return tile;
  }));
  const entry=entries.find(e=>e.kind===current);if(!entry)return;
  title.textContent=drinkName(entry.kind);title.classList.toggle('long',title.textContent.length>14);cupImg.src=picture(drinkPicture,entry.kind);
  dialog.querySelector('.recipe-cup').classList.toggle('hot',!!isHot(entry.kind));
  steps.classList.toggle('many',entry.steps.length>4);
  steps.innerHTML=entry.steps.map((step,i)=>`${i?arrow:''}<div class="recipe-step"><span class="recipe-pic"><img alt="" src="${picture(stationPicture,step.station)}"></span><span class="recipe-caption">${step.caption}</span></div>`).join('');
  // Level: five stars (filled = bought), the price now and, if it can still go up, the next price.
  const kitchen=getKitchen(),level=recipeLevel(kitchen,entry.kind),cost=recipeUpgradeCost(entry.kind,level);
  stars.setAttribute('aria-label','Level '+level+' of '+RECIPE_MAX_LEVEL);
  stars.innerHTML=Array.from({length:RECIPE_MAX_LEVEL},(_,i)=>`<span class="${i<level?'earned':i===level?'next':''}">${STAR}</span>`).join('');
  price.innerHTML=cost==null?`<b>$${levelledPrice(entry.kind,level)}</b>`:`<s>$${levelledPrice(entry.kind,level)}</s>${arrow}<b>$${levelledPrice(entry.kind,level+1)}</b>`;
  price.setAttribute('aria-label',cost==null?'Sells for $'+levelledPrice(entry.kind,level):'Sells for $'+levelledPrice(entry.kind,level)+', next level $'+levelledPrice(entry.kind,level+1));
  upgrade.hidden=!onUpgrade||cost==null||!canUpgrade();
  upgrade.textContent=cost==null?'':'Upgrade $'+cost;upgrade.disabled=cost==null||getMoney()<cost;upgrade.dataset.kind=entry.kind;
  for(const tile of grid.children){const lvl=recipeLevel(kitchen,tile.dataset.kind);if(!tile.disabled){const dots=document.createElement('span');dots.className='recipe-tile-level';dots.setAttribute('aria-hidden','true');dots.innerHTML=Array.from({length:RECIPE_MAX_LEVEL},(_,i)=>`<i class="${i<lvl?'on':''}">${STAR}</i>`).join('');tile.append(dots)}}
  for(const img of steps.querySelectorAll('.recipe-pic img')){const raw=img.getAttribute('src');trimPicture(raw).then(url=>{if(img.isConnected&&img.getAttribute('src')===raw)img.src=url})}
 }
 function show(kind){current=kind;render()}
 function flip(dir){const open=entries.filter(e=>e.unlocked),index=open.findIndex(e=>e.kind===current),next=open[index+dir];if(next){show(next.kind);dialog.querySelector('.recipe-grid .on')?.focus({preventScroll:true})}}
 dialog.querySelector('.recipe-close').onclick=()=>close();
 upgrade.onclick=()=>{const kind=upgrade.dataset.kind;if(!kind||!onUpgrade)return;const result=onUpgrade(kind);if(!result?.ok)return;render();stars.classList.remove('just-upgraded');void stars.offsetWidth;stars.classList.add('just-upgraded');upgrade.focus({preventScroll:true})};
 dialog.addEventListener('cancel',e=>{e.preventDefault();close()});
 dialog.addEventListener('keydown',e=>{
  if(isExitKey(e)||((e.key==='b'||e.key==='B')&&!e.repeat)){e.preventDefault();e.stopPropagation();close();return}
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();flip(e.key==='ArrowLeft'?-1:1)}
 });

 // Steam: the same rising wisps as a hot drink in the café (drink-steam.js), drawn above the cup.
 let steamRenderer=null,scene=null,camera=null,raf=0;
 function startSteam(){
  if(!THREE||!steam||raf)return;
  if(!steamRenderer){
   try{steamRenderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true})}catch{return}
   const w=180,h=230;steamRenderer.setPixelRatio(Math.min(devicePixelRatio,2));steamRenderer.setSize(w,h,false);
   scene=new THREE.Scene();const scale=.72/(h*.9);camera=new THREE.OrthographicCamera(-w/2*scale,w/2*scale,h*scale,0,-1,1);
   // Taller and finer than the café's wisps so they read at this size, and a touch darker than the paper behind.
   const wisps=steam.createSteam(THREE,{height:.72,width:.2,count:9}),round=new THREE.SphereGeometry(.025,18,12);
   for(const puff of wisps.children){puff.geometry=round;puff.material.color.set('#e2d8c8')}
   wisps.position.y=.02;scene.add(wisps);
  }
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const frame=now=>{raf=requestAnimationFrame(frame);steam.animateSteam(scene,reduced.matches?1.2:now/1000);steamRenderer.render(scene,camera)};
  raf=requestAnimationFrame(frame);
 }
 function stopSteam(){cancelAnimationFrame(raf);raf=0}

 // newRecipes: drinks an unlock just added. They count as unlocked even before the machine is placed.
 function open({onDone=null,newRecipes=[]}={}){
  if(dialog.open)return;
  fresh=new Set(newRecipes);
  entries=recipeBookEntries(getKitchen()).map(e=>fresh.has(e.kind)?{...e,unlocked:true}:e);
  if(fresh.size)current=RECIPE_BOOK_ORDER.find(k=>fresh.has(k));
  if(!entries.some(e=>e.kind===current&&e.unlocked))current=entries.find(e=>e.unlocked)?.kind??null;
  dialog.classList.toggle('celebrate',fresh.size>0);
  finish=onDone;pop=true;order=0;render();pop=false;onOpen();dialog.showModal();startSteam();
  dialog.querySelector('.recipe-grid .on')?.focus({preventScroll:true});
 }
 function close(){if(!dialog.open)return;dialog.close();stopSteam();onClose();const done=finish;finish=null;done?.()}
 return{open,close,toggle(){dialog.open?close():open()},get active(){return dialog.open},element:dialog};
}
