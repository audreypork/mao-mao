import {createCoffeeCloseup} from './coffee-closeup.js?v=drag1';
export function createStationCloseups({state,refresh,clearInput,focusGame}){
 const coffeeView=createCoffeeCloseup({state,refresh,clearInput,focusGame});
 const root=document.createElement('div');root.className='station-closeup';root.hidden=true;
 root.innerHTML=`<section class="station-focus" role="dialog" aria-modal="true" aria-labelledby="station-title"><header><div><span class="station-eyebrow">AT YOUR COUNTER</span><h2 id="station-title"></h2></div><button class="station-exit" aria-label="Return to kitchen">× <kbd>Esc</kbd></button></header><div class="station-workbench"></div><footer><p class="station-instruction" role="status"></p><button class="station-action" hidden></button></footer></section>`;
 document.body.append(root);const bench=root.querySelector('.station-workbench'),instruction=root.querySelector('.station-instruction'),action=root.querySelector('.station-action'),exit=root.querySelector('.station-exit');
 let kind=null,drag=null,rinseHeld=false,animation=0,last=0,activePointer=null;
 function fitBench(){root.style.setProperty('--bench-scale',Math.max(.25,Math.min(1,(innerWidth-20)/760,(innerHeight-150)/430)))}fitBench();window.addEventListener('resize',fitBench);
 const stains=[[-36,-28],[20,-32],[40,0],[-28,20],[12,32],[0,0]];
 function prep(){return state.brew?.prep??0}
 function close(){if(coffeeView.active)coffeeView.close();kind=null;root.hidden=true;drag=null;activePointer=null;rinseHeld=false;cancelAnimationFrame(animation);clearInput();focusGame()}
 exit.onclick=close;
 root.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close()}else if(e.key==='Tab'){const controls=[...root.querySelectorAll('button:not([hidden])')],at=controls.indexOf(document.activeElement);e.preventDefault();controls[(at+(e.shiftKey?-1:1)+controls.length)%controls.length].focus()}});
 function cupMarkup(){return '<div class="detail-cup"><div class="detail-handle"></div><div class="cup-inside"></div></div>'}
 function draw(){
  const coffee=kind==='coffee';root.querySelector('h2').textContent=coffee?'A little espresso':'Wash & rinse';
  bench.className='station-workbench '+(coffee?'coffee-close':'sink-close');
  if(coffee){bench.innerHTML=`<div class="detail-machine"><div class="machine-crown"></div><div class="machine-gauge"><i></i></div><div class="machine-switch"></div><div class="group-head"></div><div class="steam-wand"></div><div class="drip-tray"></div><div class="espresso-stream"></div></div><div class="cup-spot">${state.brew?cupMarkup():''}</div><div class="filter-target" aria-hidden="true"></div><button class="detail-filter" aria-label="Portafilter"><span class="filter-basket"></span><span class="filter-handle"></span></button><button class="grounds-tin" aria-label="Dose coffee grounds"><span>COFFEE</span></button><button class="detail-tamper" aria-label="Tamp grounds"><span></span></button>`}
  else{bench.innerHTML=`<div class="detail-basin"><div class="sink-water"></div><div class="wash-cup">${state.sinkCup?cupMarkup():''}<div class="cup-stains"></div><div class="cup-suds"></div></div></div><button class="detail-faucet" aria-label="Hold to rinse cup"><span></span></button><div class="rinse-stream"></div><div class="detail-sponge" aria-hidden="true"></div>`;
   const marks=bench.querySelector('.cup-stains');stains.forEach(([x,y],i)=>{const dot=document.createElement('i');dot.style.left=`calc(50% + ${x}px)`;dot.style.top=`calc(50% + ${y}px)`;dot.dataset.stain=i;marks.append(dot)})
  }
  sync();
 }
 function sync(){if(!kind)return;action.hidden=true;action.onclick=null;
  if(kind==='coffee'){
   const b=state.brew,step=prep();bench.dataset.step=b?String(step):'empty';
   bench.classList.toggle('extracting',!!b&&!b.manual&&b.remaining>0);bench.classList.toggle('coffee-ready',!!b&&b.remaining===0);
   instruction.textContent=!b?'Bring a clean cup to the machine.':b.remaining===0?'Your espresso is ready.':!b.manual?'Pulling your shot… you can head back to the kitchen.':['Drag the coffee tin over the portafilter to dose it.','Drag the tamper down onto the grounds.','Drag the portafilter into the ring on the machine.','Drag the handle to the right to lock it in.','All set. Start your espresso.'][step];
   if(b&&b.remaining===0){action.hidden=false;action.textContent=state.held?'Free your hands to collect':'Pick up coffee';action.disabled=!!state.held;action.onclick=()=>{state.held='coffee';state.brew=null;refresh();close()}}
   else if(b&&b.manual&&step===4){action.hidden=false;action.disabled=false;action.textContent='Start brewing';action.onclick=()=>{b.manual=false;refresh();sync()}}
  }else{
   const dirty=state.sinkCup==='dirty',clean=state.sinkCup==='clean',wash=state.washDetail;
   bench.classList.toggle('has-cup',!!state.sinkCup);bench.classList.toggle('rinsing',rinseHeld||(state.upgrades?.sink>=1&&dirty&&wash?.marks.every(n=>n<=0)));bench.classList.toggle('washed',clean);
   bench.querySelectorAll('[data-stain]').forEach((dot,i)=>dot.style.opacity=dirty?String(wash?.marks[i]??1):'0');
   const scrubbed=dirty&&wash?.marks.every(n=>n<=0);
   bench.classList.toggle('soapy',!!scrubbed);
   instruction.textContent=clean?'Sparkling clean. Pick it up when you’re ready.':!dirty?'Bring a dirty cup to the sink.':scrubbed?(state.upgrades?.sink>=1?'Rinsing automatically…':'Hold the tap to rinse away the soap.'):'Hold and move the sponge across each coffee stain.';
   if(clean){action.hidden=false;action.textContent=state.held?'Free your hands to collect':'Pick up clean cup';action.disabled=!!state.held;action.onclick=()=>{state.held='clean';state.sinkCup=null;state.washDetail=null;refresh();close()}}
  }
 }
 function point(e){const r=bench.getBoundingClientRect();return{x:(e.clientX-r.left)/r.width*100,y:(e.clientY-r.top)/r.height*100}}
 bench.addEventListener('pointerdown',e=>{
  if(e.button!==0||activePointer!==null)return;activePointer=e.pointerId;bench.setPointerCapture(e.pointerId);const p=point(e),target=e.target.closest('button');
  if(kind==='coffee'&&state.brew?.manual){const step=prep();if((step===0&&target?.classList.contains('grounds-tin'))||(step===1&&target?.classList.contains('detail-tamper'))||((step===2||step===3)&&target?.classList.contains('detail-filter'))){drag={step,start:p,element:target};target.classList.add('held');bench.setPointerCapture(e.pointerId);e.preventDefault()}}
  if(kind==='sink'&&state.sinkCup==='dirty'){
   if(target?.classList.contains('detail-faucet')&&state.washDetail.marks.every(n=>n<=0)){rinseHeld=true;bench.setPointerCapture(e.pointerId);sync()}
   else{drag={lastX:e.clientX,lastY:e.clientY};bench.setPointerCapture(e.pointerId);moveSponge(p)}e.preventDefault();
  }
 });
 function moveSponge(p){const sponge=bench.querySelector('.detail-sponge');if(sponge){sponge.style.left=p.x+'%';sponge.style.top=p.y+'%'}}
 bench.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==activePointer)return;const p=point(e);
  if(kind==='coffee'){const {step,element,start}=drag;if(step===3){element.style.transform=`rotate(${Math.min(0,-55+(p.x-start.x)*3)}deg)`;if(p.x-start.x>18){state.brew.prep=4;drag=null;draw()}}
   else{element.style.left=p.x+'%';element.style.top=p.y+'%';element.style.transform='translate(-50%,-50%)'}
  }else if(kind==='sink'){
   moveSponge(p);const distance=Math.min(24,Math.hypot(e.clientX-drag.lastX,e.clientY-drag.lastY));drag.lastX=e.clientX;drag.lastY=e.clientY;
   bench.querySelectorAll('[data-stain]').forEach((dot,i)=>{const r=dot.getBoundingClientRect();if(Math.hypot(e.clientX-(r.left+r.width/2),e.clientY-(r.top+r.height/2))<32)state.washDetail.marks[i]=Math.max(0,state.washDetail.marks[i]-distance/145)});
   state.washRemaining=.4+state.washDetail.marks.reduce((a,b)=>a+b,0)/6*1.6;sync();
  }
 });
 function release(e){if(e.pointerId!==activePointer)return;activePointer=null;if(drag&&kind==='coffee'){const p=point(e),step=drag.step;if((step<2&&Math.hypot(p.x-25,p.y-72)<14)||(step===2&&Math.hypot(p.x-58,p.y-43)<14))state.brew.prep=step+1;drag=null;draw()}else drag=null;rinseHeld=false;sync()}
 bench.addEventListener('pointerup',release);bench.addEventListener('lostpointercapture',()=>{activePointer=null;drag=null;rinseHeld=false;if(kind)draw()});bench.addEventListener('pointercancel',()=>{activePointer=null;drag=null;rinseHeld=false;if(kind)draw()});window.addEventListener('blur',()=>{activePointer=null;drag=null;rinseHeld=false;if(kind)draw()});
 function frame(now){const dt=Math.min(.05,(now-last)/1000);last=now;if(rinseHeld&&!(state.upgrades?.sink>=1)&&kind==='sink'&&!document.hidden){state.washDetail.rinse=Math.min(1,state.washDetail.rinse+dt);state.washRemaining=.4*(1-state.washDetail.rinse);if(state.washDetail.rinse===1){state.sinkCup='clean';state.washRemaining=2;rinseHeld=false;refresh()}}sync();animation=requestAnimationFrame(frame)}
 return {get active(){return !!kind||coffeeView.active},get washing(){return kind==='sink'&&(!!drag||rinseHeld)},open(type){if(type==='coffee'){coffeeView.open();return}kind=type;clearInput();if(type==='coffee'&&state.brew&&state.brew.prep===undefined){state.brew.prep=0;state.brew.manual=true}if(type==='sink'&&state.sinkCup==='dirty'&&(!state.washDetail||state.washDetail.rinse===1))state.washDetail={marks:stains.map(()=>1),rinse:0};root.hidden=false;draw();exit.focus();last=performance.now();cancelAnimationFrame(animation);animation=requestAnimationFrame(frame)},close};
}
