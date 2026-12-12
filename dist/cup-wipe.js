// Screen-change transition (auds, Dec 12): like a star wipe, but the shape is the game's own coffee cup
// (the order-bubble cup, steam and all). The screen dips to night, then a cup-shaped hole pops open in
// the middle showing the next screen in colour, and zooms out until it fills the screen.
// Usage: await cupWipe(()=>{ close the old screen; open the new one });
const CUP=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-4 1 37 37"><g fill="none" stroke="#000" stroke-linecap="round"><path d="M11 7c-3-3 3-3 0-6M18 7c-3-3 3-3 0-6" stroke-width="1.8"/><path d="M23 12h3a4 4 0 0 1 0 8h-3" stroke-width="3"/></g><path d="M5 11h19v10a7 7 0 0 1-7 7h-5a7 7 0 0 1-7-7z"/></svg>`;
const CUP_URL=`url("data:image/svg+xml,${encodeURIComponent(CUP)}")`;
export const CUP_WIPE_TIMING=Object.freeze({dim:300,pop:240,hold:140,zoom:440});
export const NIGHT='#161c36';

const easeOutBack=t=>{const c=1.7;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2)};
const easeInCubic=t=>t*t*t;
const easeInOut=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;

let running=null;
// at: where the cup opens (a selector, an element, {x,y} or a function returning one), looked up after the swap, e.g. the new screen's cat.
export function cupWipe(swap,{color=NIGHT,timing=CUP_WIPE_TIMING,reducedMotion,at}={}){
 if(running)return running.then(()=>cupWipe(swap,{color,timing,reducedMotion,at}));
 const reduce=reducedMotion??matchMedia('(prefers-reduced-motion: reduce)').matches;
 // A modal <dialog> of its own: it sits in the top layer above other open dialogs, blocks clicks while the
 // screen is dark, and (unlike a popover) isn't shut when the next screen opens its own dialog.
 const el=document.createElement('dialog');el.className='cup-wipe';el.setAttribute('aria-hidden','true');
 Object.assign(el.style,{position:'fixed',inset:'0',width:'100vw',height:'100vh',maxWidth:'none',maxHeight:'none',margin:'0',padding:'0',border:'0',outline:'none',background:color,opacity:'0',pointerEvents:'auto',overflow:'hidden'});
 el.addEventListener('cancel',e=>e.preventDefault());el.addEventListener('keydown',e=>{e.preventDefault();e.stopPropagation()});
 const style=document.createElement('style');style.textContent='.cup-wipe::backdrop{background:transparent}';el.append(style);
 document.body.append(el);
 const modal=typeof el.showModal==='function';
 // Re-shown after the swap so it sits above the new screen; closing hands focus back to that screen.
 const raise=()=>{if(!modal){el.style.zIndex='2147483647';return}if(el.open)el.close();el.showModal()};raise();
 let cx=innerWidth/2,cy=innerHeight/2;
 const setHole=size=>{
  // Never 0px: a zero-size mask layer makes Chrome drop the whole mask for a frame.
  const s=Math.max(1,size).toFixed(1)+'px';
  for(const p of ['mask','webkitMask']){el.style[p+'Image']=`${CUP_URL},linear-gradient(#000,#000)`;el.style[p+'Repeat']='no-repeat';el.style[p+'Position']=`${(cx-size/2).toFixed(1)}px ${(cy-size/2).toFixed(1)}px,0 0`;el.style[p+'Size']=`${s} ${s},100% 100%`}
  el.style.maskComposite='exclude';el.style.webkitMaskComposite='xor';
 };
 const tween=(ms,step)=>new Promise(resolve=>{const t0=performance.now();const tick=now=>{const t=Math.min(1,(now-t0)/ms);step(t);if(t<1)requestAnimationFrame(tick);else resolve()};requestAnimationFrame(tick)});
 const wait=ms=>new Promise(r=>setTimeout(r,ms));
 running=(async()=>{
  try{
   if(reduce){await tween(150,t=>el.style.opacity=t);await swap?.();raise();await tween(150,t=>el.style.opacity=1-t);return}
   await tween(timing.dim,t=>el.style.opacity=easeInOut(t));
   await swap?.();
   // Give the new screen a frame to draw before it shows through the cup.
   await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));raise();
   const target=typeof at==='function'?at():typeof at==='string'?document.querySelector(at):at;const box=target?.getBoundingClientRect?.();
   if(box&&box.width)({x:cx,y:cy}={x:box.left+box.width/2,y:box.top+box.height/2});else if(target&&Number.isFinite(target.x))({x:cx,y:cy}=target);
   // The cup's body must outgrow the farthest corner of the screen.
   const far=Math.max(...[[0,0],[innerWidth,0],[0,innerHeight],[innerWidth,innerHeight]].map(([x,y])=>Math.hypot(x-cx,y-cy)));
   const small=Math.min(innerWidth,innerHeight)*.3,big=far*5.4;
   await tween(timing.pop,t=>setHole(small*easeOutBack(t)));
   await wait(timing.hold);el.style.pointerEvents='none';
   await tween(timing.zoom,t=>setHole(small+(big-small)*easeInCubic(t)));
  }finally{if(el.open)el.close();el.remove();running=null}
 })();
 return running;
}
if(typeof window!=='undefined')window.maoCupWipe=cupWipe;
