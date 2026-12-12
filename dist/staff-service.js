import {GRID,occupied,centerOf} from './layout.js?v=reno-rb';
import {ingredients,RECIPES,recipeForCup,missingIngredients,addColdMilk,addIngredient,containsIngredient,isColdMilkCup} from './recipes.js?v=barista-handoff1';
import {machineSlotState} from './machines.js?v=buy-another2';
import {inWorkArea} from './staff-area.js?v=worker-area1';
import {staffRole} from './staff-roles.js';

function stationType(s){return s.type??s.id}
function route(ctx,counter,rotation,anySide=false){
 const piece=ctx.layout.find(p=>p.id===counter&&!p.stored);if(!piece)return null;
 // The open-top bin is usable from every side, unlike a machine's working face.
 // A bare countertop is too: a drink can be set down from whichever side is open.
 const rotations=piece.kind==='bin'||anySide?[0,1,2,3]:[rotation];let best=null;
 for(const side of rotations){const target=ctx.approach(ctx.layout,anySide?{...piece,rotation:side}:piece,side),path=target&&ctx.workerPath(ctx.person,ctx.layout,target);if(path&&(!best||path.length<best.length))best={piece,target,length:path.length}}
 if(best)return best;
 // Reach around an exposed front corner without walking through furniture.
 // A closed corner (both adjoining squares occupied or outside) blocks the reach.
 for(const target of serviceCornerTargets(ctx.layout,piece,rotation)){
  const path=ctx.workerPath(ctx.person,ctx.layout,target);
  if(path&&(!best||path.length<best.length))best={piece,target,length:path.length};
 }
 return best;
}
// For setup checks: can this worker walk up to the piece from where they start?
export function canReachPiece(ctx,id,rotation){return !!route(ctx,id,rotation)}
export function serviceCornerTargets(layout,piece,rotation){
 if(!piece||piece.stored||piece.kind==='fridge')return [];
 const directions=[[0,1],[1,0],[0,-1],[-1,0]],sides=piece.kind==='bin'?[0,1,2,3]:[piece.kind==='counter'?piece.rotation??0:rotation??piece.rotation??0],targets=[];
 const open=(column,row)=>column>=0&&column<GRID.columns&&row>=0&&row<GRID.rows&&!occupied(layout,column,row);
 for(const side of sides){const [dx,dz]=directions[side];for(const sign of [-1,1]){
  const sx=dz*sign,sz=-dx*sign,column=piece.column+dx+sx,row=piece.row+dz+sz;
  if(open(column,row)&&(open(piece.column+dx,piece.row+dz)||open(piece.column+sx,piece.row+sz))&&!targets.some(t=>t.column===column&&t.row===row))targets.push({column,row});
 }}return targets;
}
function go(ctx,counter,rotation,label,anySide=false){
 const {person}=ctx;person.task??={phase:'plan'};person.task.destinationLabel=label;
 const path=route(ctx,counter,rotation,anySide);if(!path){const piece=ctx.layout.find(p=>p.id===counter&&!p.stored),at=ctx.approach(ctx.layout,piece,rotation);person.blocked=at&&!inWorkArea(person.workArea,at)?label+' (outside my work area)':label;return false}
 const spot=standingSpot(ctx,path);if(!ctx.walk(spot))return false;ctx.facePiece(person,path.piece);return true;
}
// Where to stand: right up at the piece, or, when another worker already stands there
// (a barista at its machine), reach in from the free side square beside them.
function standingSpot(ctx,path){
 const others=ctx.others??[],point=serviceSpot(path.piece,path.target),front=point??centerOf(path.target.column,path.target.row);
 const taken=at=>others.some(o=>Math.hypot(o.x-at.x,o.z-at.z)<(o.clear??.5));
 if(!taken(front))return point?{...path.target,point}:path.target;
 for(const side of serviceCornerTargets(ctx.layout,path.piece,path.piece.kind==='counter'?path.piece.rotation:path.target.rotation??path.piece.rotation)){
  const c=centerOf(side.column,side.row);if(!taken(c)&&ctx.workerPath(ctx.person,ctx.layout,side))return side;
 }
 return point?{...path.target,point}:path.target;
}
// Step right up to the piece like the player does, staying inside the approach square.
// Corner reaches keep to the square's centre so nobody cuts across furniture.
export function serviceSpot(piece,target){
 if(!piece||!target)return null;const c=centerOf(piece.column,piece.row),t=centerOf(target.column,target.row),dx=t.x-c.x,dz=t.z-c.z,d=Math.hypot(dx,dz);
 if(d<1e-6||(Math.abs(dx)>1e-6&&Math.abs(dz)>1e-6))return null;
 const gap=GRID.size/2+(piece.kind==='order-counter'?.05:.3);return{x:c.x+dx/d*gap,z:c.z+dz/d*gap};
}
function clearTask(ctx){const ticket=ctx.drinks.find(d=>d.id===ctx.person.task?.drinkId);if(ticket?.owner===ctx.person.id)ticket.owner=null;ctx.person.task=null}
// The nearest empty countertop reachable from any open side.
function freeCounter(ctx){let best=null;for(const p of ctx.layout){if(p.kind!=='counter'||p.stored||ctx.kitchen.loose[p.id]||ctx.kitchen.stations.some(s=>s.counter===p.id))continue;const path=route(ctx,p.id,p.rotation,true);if(path&&(!best||path.length<best.length))best={piece:p,length:path.length}}return best?.piece}
export const NO_FREE_COUNTER='No free counter!';
function recoverDrink(ctx){
 const {person,kitchen}=ctx;if(!person.held){clearTask(ctx);return false}
 // Setting a drink down may step outside the usual work area rather than stand holding it.
 let counter=freeCounter(ctx);if(!counter&&person.workArea){person.workArea=null;counter=freeCounter(ctx)}
 if(!counter){person.blocked=NO_FREE_COUNTER;return false}
 if(!go(ctx,counter.id,counter.rotation,NO_FREE_COUNTER,true))return false;
 if(kitchen.loose[counter.id])return false;kitchen.loose[counter.id]=person.held;const ticket=ctx.drinks.find(d=>d.id===person.task?.drinkId);if(ticket){ticket.location='loose:'+counter.id;ticket.cup=person.held;ticket.machineId=null}person.held=null;clearTask(ctx);return true;
}
function serverCanFinish(cup,recipe){
 const missing=missingIngredients(cup,recipe);if(!missing||!ingredients(cup)?.length)return false;
 if(isColdMilkCup(cup)&&!RECIPES[recipe]?.includes('ice'))return false;
 return missing.length===0||RECIPES[recipe]?.includes('ice')&&missing.every(i=>['milk','ice'].includes(i))&&!(missing.includes('ice')&&containsIngredient(cup,'milk')&&!isColdMilkCup(cup));
}
function drinkSource(ctx,ticket){
 if(ctx.icedOnly&&!RECIPES[ticket.recipe]?.includes('ice'))return null;
 if(!ticket.ready||!serverCanFinish(ticket.cup,ticket.recipe))return null;
 for(const machine of ctx.kitchen.stations){if(!machine.slots||!machine.counter||ctx.lockedIds.includes(machine.id))continue;
  for(let index=0;index<machine.slots.length;index++){const slot=machine.slots[index],cup=machineSlotState(machine,index).output;
   if(ticket.location!==machine.id+':'+index||slot.production?.staffOwner||!cup||!serverCanFinish(cup,ticket.recipe))continue;
   return{kind:'machine',id:machine.id,counter:machine.counter,rotation:machine.rotation,index,cup};
  }
 }
 for(const [counter,cup] of Object.entries(ctx.kitchen.loose))if(!['order-counter','return-counter'].includes(counter)&&ticket.location==='loose:'+counter&&serverCanFinish(cup,ticket.recipe))return{kind:'loose',counter,cup};
 return null;
}
function takeDrink(ctx,source,ticket){
 const {kitchen,person}=ctx;
 if(source.kind==='loose'){if(kitchen.loose[source.counter]!==source.cup)return false;delete kitchen.loose[source.counter]}
 else{const m=kitchen.stations.find(m=>m.id===source.id&&m.counter===source.counter),p=m?.slots[source.index]?.production;
  if(!m||ctx.lockedIds.includes(m.id)||p?.staffOwner||p?.drinkId!==ticket.id||machineSlotState(m,source.index).output!==source.cup)return false;
  m.slots[source.index].production=null;m.slots[source.index].input=null;
 }
 person.held=source.cup;ticket.location='staff:'+person.id;ticket.machineId=null;return true;
}
function canFinishIced(ctx,cup,recipe){const missing=missingIngredients(cup,recipe)??[],need=[missing.includes('milk')&&!ingredientFixture(ctx,'fridge')&&'milk fridge',missing.includes('ice')&&!ingredientFixture(ctx,'ice-dispenser')&&'ice dispenser',!route(ctx,'order-counter',1)&&'serving counter'].filter(Boolean);if(need.length)ctx.icedBlocked='Iced order: cannot reach '+need.join(' or ');return !need.length}
function ingredientFixture(ctx,kind){return ctx.layout.find(p=>p.kind===kind&&!p.stored&&route(ctx,p.id,p.rotation))}

// A half-made drink (a coffee shot for a dirty matcha) that the next barista can't reach:
// the server carries it to a free counter that barista can reach, so the order isn't stuck.
function ferryPlan(ctx){
 const {person,kitchen,drinks,team=[]}=ctx;
 for(const d of drinks){
  const [id,i]=(d.location??'').split(':');if(!d.ready||id==='loose'||id==='staff'||i===undefined)continue;
  const m=kitchen.stations.find(x=>x.id===id),index=Number(i),p=m?.slots?.[index]?.production,cup=m&&machineSlotState(m,index).output;
  if(!m?.counter||!cup||p?.staffOwner||p?.drinkId!==d.id||ctx.lockedIds.includes(m.id))continue;
  const job=['coffee','matcha'].find(j=>RECIPES[d.recipe]?.includes(j)&&!ingredients(cup)?.includes(j));if(!job)continue;
  const next=team.filter(b=>b.onDuty&&b.motion&&staffRole(b)==='barista'&&(kitchen.stations.find(x=>x.id===b.machineId)?.type??b.machineId)===job);
  if(!next.length)continue;const helped=b=>({...ctx,person:b});
  if(next.some(b=>route(helped(b),m.counter,m.rotation)))continue;
  if(!route(ctx,m.counter,m.rotation))continue;
  for(const counter of ctx.layout){if(counter.kind!=='counter'||counter.stored||kitchen.loose[counter.id]||kitchen.stations.some(x=>x.counter===counter.id))continue;
   if(!route(ctx,counter.id,counter.rotation,true)||!next.some(b=>route(helped(b),counter.id,counter.rotation,true)))continue;
   d.owner=person.id;person.task={phase:'ferry',drinkId:d.id,recipe:d.recipe,source:{kind:'machine',id:m.id,counter:m.counter,rotation:m.rotation,index,cup},to:counter.id};return true;
  }
 }
 return false;
}
function ferry(ctx,ticket){
 const {person,kitchen}=ctx,task=person.task;
 if(!person.held){if(!go(ctx,task.source.counter,task.source.rotation,'Cannot reach the coffee shot'))return false;if(!takeDrink(ctx,task.source,ticket)){ticket.owner=null;clearTask(ctx);return false}return true}
 const counter=ctx.layout.find(p=>p.id===task.to&&!p.stored);if(!counter||kitchen.loose[counter.id])return recoverDrink(ctx);
 if(!go(ctx,counter.id,counter.rotation,NO_FREE_COUNTER,true))return false;
 kitchen.loose[counter.id]=person.held;ticket.location='loose:'+counter.id;ticket.cup=person.held;ticket.machineId=null;ticket.owner=null;person.held=null;person.task=null;return true;
}
export function tickServer(ctx){
 const {person,kitchen,customers,drinks}=ctx;
 let ticket=drinks.find(d=>d.id===person.task?.drinkId);
 if(person.task&&!ticket)return recoverDrink(ctx);
 // The second cup on the serving tray becomes the next delivery once the first is served.
 if(!person.task&&!person.held&&person.spare){const spare=person.spare;person.spare=null;person.held=spare.cup;ticket=drinks.find(d=>d.id===spare.drinkId);if(!ticket)return recoverDrink(ctx);ticket.owner=person.id;person.task={phase:'finish',drinkId:ticket.id,recipe:ticket.recipe,service:true}}
 if(!person.task){
  if(person.held)return recoverDrink(ctx);
  let found=false,earlier=false;
  for(const d of [...drinks].sort((a,b)=>Number(customers.people[b.customerIndex]?.phase==='waiting')-Number(customers.people[a.customerIndex]?.phase==='waiting'))){if(d.owner&&d.owner!==person.id||d.location==='loose:order-counter')continue;
   // auds (Dec 11): the server always serves the earliest order first. While that drink is not ready, later
   // drinks for waiting customers wait too; a future order's cup may still be cleared off a machine onto a bench.
   const waiting=customers.people[d.customerIndex]?.phase==='waiting';if(waiting&&earlier)continue;
   const source=drinkSource(ctx,d);if(!source){earlier=true;continue}if(!waiting&&source.kind==='loose'&&missingIngredients(source.cup,d.recipe)?.length===0)continue;found=true;
   if(!route(ctx,source.counter,source.rotation)){earlier=true;continue}
   // A barista covering for a missing server only starts a cup it can finish and serve.
   if(ctx.icedOnly&&!canFinishIced(ctx,source.cup,d.recipe))continue;
   // Reserve the ticket, not a copy of its cup. Revalidate after walking.
   ticket=d;d.owner=person.id;person.task={phase:'fetch',drinkId:d.id,recipe:d.recipe,source,service:true};break;
  }
  if(!person.task&&!ctx.icedOnly&&ferryPlan(ctx))ticket=drinks.find(d=>d.id===person.task.drinkId);
  if(!person.task){if(found)person.blocked='Cannot reach finished drink';return false}
 }
 const task=person.task;
 if(task.phase==='ferry')return ferry(ctx,ticket);
 if(task.phase==='fetch2')return fetchSecond(ctx,task);
 if(task.phase==='fetch'){
  const source=drinkSource(ctx,ticket);if(!source){clearTask(ctx);return false}task.source=source;
  if(!go(ctx,source.counter,source.rotation,'Cannot reach finished drink'))return false;
  if(!takeDrink(ctx,source,ticket)){clearTask(ctx);return false}task.phase='finish';
  // auds (Dec 12): a server given the serving tray picks up a second ready drink on the same trip.
  const second=hasTray(ctx)&&!person.spare&&secondDrink(ctx,ticket);if(second){second.drink.owner=person.id;task.second={drinkId:second.drink.id};task.phase='fetch2'}
  return true;
 }
 if(!person.held){clearTask(ctx);return false}
 if(!serverCanFinish(person.held,ticket.recipe)){person.blocked='Drink still needs a barista';return false}
 const missing=missingIngredients(person.held,ticket.recipe);
 if(missing.includes('milk')){
  const fridge=ingredientFixture(ctx,'fridge');if(!fridge){person.blocked='Cannot reach milk fridge';return false}
  if(ctx.lockedIds.includes('fridge')){person.blocked='Milk fridge busy';return false}
  if(!go(ctx,fridge.id,fridge.rotation,'Cannot reach milk fridge'))return false;
  const drink=addColdMilk(person.held);if(!drink)return false;person.held=drink;return true;
 }
 if(missing.includes('ice')){
  const ice=ingredientFixture(ctx,'ice-dispenser');if(!ice){person.blocked='Cannot reach ice dispenser';return false}
  if(!go(ctx,ice.id,ice.rotation,'Cannot reach ice dispenser'))return false;
  const drink=addIngredient(person.held,'ice');if(!drink)return false;person.held=drink;return true;
 }
 const customer=customers.people[ticket.customerIndex];
 if(!customer||customer.phase!=='waiting')return recoverDrink(ctx);
 if(!(customer.items??[customer.order]).includes(recipeForCup(person.held))){return recoverDrink(ctx)}
 if(kitchen.loose['order-counter']){person.blocked='Serving counter occupied';return false}
 if(!go(ctx,'order-counter',1,'Cannot reach serving counter'))return false;
 if(kitchen.servingBusy)return false;
 kitchen.loose['order-counter']=person.held;ticket.location='loose:order-counter';ticket.cup=person.held;person.held=null;clearTask(ctx);return true;
}

export const hasTray=ctx=>ctx.kitchen.upgrades?.trayOwner===ctx.person.id;
// The next waiting order whose drink is ready to hand over as it is (no fridge or ice stop).
function secondDrink(ctx,first){
 const {customers,drinks}=ctx;if(ctx.icedOnly)return null;
 for(const d of drinks){if(d===first||d.owner||d.location==='loose:order-counter'||customers.people[d.customerIndex]?.phase!=='waiting')continue;
  const source=drinkSource(ctx,d);if(!source||missingIngredients(source.cup,d.recipe)?.length!==0||!route(ctx,source.counter,source.rotation))continue;
  return{drink:d,source};
 }
 return null;
}
function fetchSecond(ctx,task){
 const {person,drinks}=ctx,drink=drinks.find(d=>d.id===task.second?.drinkId),source=drink&&drink.owner===person.id&&drinkSource(ctx,drink);
 const done=()=>{task.second=null;task.phase='finish';return true};
 if(!source||!route(ctx,source.counter,source.rotation)){if(drink?.owner===person.id)drink.owner=null;return done()}
 if(!go(ctx,source.counter,source.rotation,'Cannot reach finished drink'))return false;
 const first=person.held;person.held=null;
 if(!takeDrink(ctx,source,drink)){person.held=first;drink.owner=null;return done()}
 person.spare={cup:person.held,drinkId:drink.id};person.held=first;return done();
}

// auds (Dec 11): keep every reachable cup holder topped up evenly: always restock the emptiest one,
// one cup per trip. Ties stay on the holder already being walked to so the washer doesn't zig-zag.
function cupTray(ctx){
 const cap=ctx.kitchen.upgrades?.cups??3,prev=ctx.person.cupTrayId;
 const open=ctx.kitchen.stations.filter(s=>stationType(s)==='cups'&&s.counter&&s.cups<cap&&!ctx.lockedIds.includes(s.id)&&route(ctx,s.counter,s.rotation));
 const tray=open.reduce((best,s)=>!best||s.cups<best.cups||(s.cups===best.cups&&s.id===prev)?s:best,null);
 ctx.person.cupTrayId=tray?.id;return tray;
}
function sinkSource(ctx,kind){return ctx.kitchen.stations.flatMap(m=>stationType(m)==='sink'&&m.counter&&!ctx.lockedIds.includes(m.id)&&route(ctx,m.counter,m.rotation)?(m.slots??[]).map((slot,index)=>({m,slot,index})):[]).find(({slot})=>slot.production===kind)}
function washAtSink(ctx,m,index){
 const {person}=ctx,slot=m.slots[index];if(ctx.lockedIds.includes(m.id)){person.blocked='Sink busy';return false}
 if(!go(ctx,m.counter,m.rotation,'Cannot reach sink'))return false;
 if(slot.production==='dirty'){
  // Automatic sinks already advance in the world tick. Manual washing needs the cat here.
  if(m.level===1){slot.remaining=Math.max(0,slot.remaining-ctx.dt);if(slot.remaining<=1e-9){slot.production='clean';slot.remaining=2;return true}}
  return false;
 }
 if(slot.production==='clean'&&!person.held){person.held='clean';slot.production=null;slot.input=null;clearTask(ctx);return true}
 clearTask(ctx);return false;
}
export function tickWasher(ctx){
 const {person,kitchen}=ctx;
 if(person.held==='clean'){
  const tray=cupTray(ctx);if(!tray){person.blocked='Cup tray full or outside my work area';return false}
  if(!go(ctx,tray.counter,tray.rotation,'Cannot reach cup tray'))return false;
  if(tray.cups>=(kitchen.upgrades?.cups??3))return false;tray.cups++;person.held=null;clearTask(ctx);return true;
 }
 if(person.held&&person.held!=='dirty'){
  const bin=ingredientFixture(ctx,'bin');if(!bin){person.blocked='Cannot reach bin';return false}
  if(!go(ctx,bin.id,bin.rotation,'Cannot reach bin'))return false;
  person.held='dirty';return true;
 }
 if(person.held==='dirty'){
  const empty=sinkSource(ctx,null);if(!empty){person.blocked='No reachable empty sink';return false}
  if(!go(ctx,empty.m.counter,empty.m.rotation,'Cannot reach sink'))return false;
  if(empty.slot.production)return false;empty.slot.production='dirty';empty.slot.input='dirty';empty.slot.remaining=2;person.held=null;person.task={phase:'wash',sinkId:empty.m.id,index:empty.index};return true;
 }
 if(person.task?.phase==='wash'){
  const m=kitchen.stations.find(m=>m.id===person.task.sinkId&&m.counter);if(!m){clearTask(ctx);return false}
  return washAtSink(ctx,m,person.task.index);
 }
 const ready=sinkSource(ctx,'clean')??sinkSource(ctx,'dirty');
 if(ready){person.task={phase:'wash',sinkId:ready.m.id,index:ready.index};return washAtSink(ctx,ready.m,ready.index)}
 if(kitchen.returns.length){
  if(!go(ctx,'return-counter',1,'Cannot reach used cups'))return false;
  person.held=kitchen.returns.pop();clearTask(ctx);return true;
 }
 const loose=Object.entries(kitchen.loose).find(([id,cup])=>['dirty','clean'].includes(cup)&&route(ctx,id));
 if(loose){if(!go(ctx,loose[0],undefined,'Cannot reach used cups'))return false;
  if(kitchen.loose[loose[0]]!==loose[1])return false;person.held=loose[1];delete kitchen.loose[loose[0]];clearTask(ctx);return true}
 clearTask(ctx);return false;
}
