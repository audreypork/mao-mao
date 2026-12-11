// Recipe book (auds, Dec 2026): a chunky brown book that shows every drink the café can make.
// Left page: all drinks as tiles (ones you haven't unlocked yet are greyed "???"). Right page: the
// picked drink as the real 3D cup (hot drinks steam), and its steps as pictures of the real stations.
// Open it from the book button next to Upgrades, "Recipes" in the Esc menu, or the B key.
import {availableRecipes} from './recipes.js?v=barista-handoff1';
import {matchaOnMenu} from './matcha-onboarding.js?v=milk-first2';
import {isExitKey} from './closeup-x.js?v=x1';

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

const chevron=dir=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="${dir<0?'M14.7 3.3a1.6 1.6 0 0 1 2.3 2.2L10.6 12l6.4 6.5a1.6 1.6 0 1 1-2.3 2.2l-7.5-7.6a1.6 1.6 0 0 1 0-2.2z':'M9.3 3.3a1.6 1.6 0 0 0-2.3 2.2l6.4 6.5-6.4 6.5a1.6 1.6 0 1 0 2.3 2.2l7.5-7.6a1.6 1.6 0 0 0 0-2.2z'}"/></svg>`;
const arrow='<svg class="recipe-arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h12M12 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>';

export function createRecipeBook({getKitchen,drinkPicture,stationPicture,drinkName,isHot,THREE=null,steam=null,onOpen=()=>{},onClose=()=>{}}){
 const dialog=document.createElement('dialog');dialog.className='recipe-book';dialog.setAttribute('aria-label','Recipes');
 dialog.innerHTML=`<div class="recipe-book-body"><div class="recipe-cover" aria-hidden="true"></div><div class="recipe-pages">
  <section class="recipe-page recipe-left"><h1>Recipes</h1><div class="recipe-grid" role="list"></div><button type="button" class="recipe-turn recipe-prev" aria-label="Previous recipe">${chevron(-1)}</button></section>
  <section class="recipe-page recipe-right" aria-live="polite"><span class="recipe-ribbon" aria-hidden="true"></span><div class="recipe-hero"><span class="recipe-cup"><canvas class="recipe-steam" aria-hidden="true"></canvas><img alt=""></span><h2></h2></div><div class="recipe-steps"></div><button type="button" class="recipe-turn recipe-next" aria-label="Next recipe">${chevron(1)}</button></section>
 </div></div><button type="button" class="closeup-x recipe-close" aria-label="Close (X)" title="Close (X)"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg></button>`;
 document.body.append(dialog);
 const grid=dialog.querySelector('.recipe-grid'),title=dialog.querySelector('.recipe-right h2'),cupImg=dialog.querySelector('.recipe-cup img'),steps=dialog.querySelector('.recipe-steps'),canvas=dialog.querySelector('.recipe-steam');
 let entries=[],current=null,finish=null;
 const picture=(fn,arg)=>{try{return fn(arg)||''}catch{return ''}};
 function render(){
  grid.replaceChildren(...entries.map(entry=>{
   const tile=document.createElement('button');tile.type='button';tile.className='recipe-tile';tile.setAttribute('role','listitem');tile.dataset.kind=entry.kind;
   tile.classList.toggle('locked',!entry.unlocked);tile.classList.toggle('on',entry.kind===current);tile.disabled=!entry.unlocked;
   const img=document.createElement('img');img.alt='';img.src=picture(drinkPicture,entry.kind);
   const name=document.createElement('span');name.textContent=entry.unlocked?drinkName(entry.kind):'???';
   if(!entry.unlocked)tile.setAttribute('aria-label','Not unlocked yet');
   tile.append(img,name);tile.onclick=()=>show(entry.kind);return tile;
  }));
  const entry=entries.find(e=>e.kind===current);if(!entry)return;
  title.textContent=drinkName(entry.kind);title.classList.toggle('long',title.textContent.length>14);cupImg.src=picture(drinkPicture,entry.kind);
  dialog.querySelector('.recipe-cup').classList.toggle('hot',!!isHot(entry.kind));
  steps.classList.toggle('many',entry.steps.length>4);
  steps.innerHTML=entry.steps.map((step,i)=>`${i?arrow:''}<div class="recipe-step"><span class="recipe-num"><span>${i+1}</span></span><span class="recipe-pic"><img alt="" src="${picture(stationPicture,step.station)}"></span><span class="recipe-caption">${step.caption}</span></div>`).join('');
  for(const img of steps.querySelectorAll('.recipe-pic img')){const raw=img.getAttribute('src');trimPicture(raw).then(url=>{if(img.isConnected&&img.getAttribute('src')===raw)img.src=url})}
  const open=entries.filter(e=>e.unlocked),index=open.findIndex(e=>e.kind===current);
  dialog.querySelector('.recipe-prev').disabled=index<=0;dialog.querySelector('.recipe-next').disabled=index<0||index>=open.length-1;
 }
 function show(kind){current=kind;render()}
 function flip(dir){const open=entries.filter(e=>e.unlocked),index=open.findIndex(e=>e.kind===current),next=open[index+dir];if(next){show(next.kind);dialog.querySelector('.recipe-grid .on')?.focus({preventScroll:true})}}
 dialog.querySelector('.recipe-prev').onclick=()=>flip(-1);
 dialog.querySelector('.recipe-next').onclick=()=>flip(1);
 dialog.querySelector('.recipe-close').onclick=()=>close();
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

 function open({onDone=null}={}){
  if(dialog.open)return;
  entries=recipeBookEntries(getKitchen());
  if(!entries.some(e=>e.kind===current&&e.unlocked))current=entries.find(e=>e.unlocked)?.kind??null;
  finish=onDone;render();onOpen();dialog.showModal();startSteam();
  dialog.querySelector('.recipe-grid .on')?.focus({preventScroll:true});
 }
 function close(){if(!dialog.open)return;dialog.close();stopSteam();onClose();const done=finish;finish=null;done?.()}
 return{open,close,toggle(){dialog.open?close():open()},get active(){return dialog.open},element:dialog};
}
