import {createRouteCache} from './performance-budget.js?v=performance1';
import {staffRole} from './staff-roles.js';
import {tickServer,tickWasher,canReachPiece} from './staff-service.js?v=fridge-side1';
import {preparationCustomers} from './order-queue.js?v=lesson-staff2';
import {workerAreaSize,rollWorkerArea,squareWorkArea,inWorkArea} from './staff-area.js?v=recruit-rarity1';
import {rollSpeed,rollSpecialty} from './recruit-rarity.js';
import {canPassActors,CAT_CLEARANCE} from './player-movement.js?v=worker-counter-wages1';
import {syncStaffOrders,canWorkDrink} from './staff-orders.js?v=lesson-staff2';
import {startAutoMilk} from './milk.js?v=ready-milk1';
import {addMatchaMilk} from './matcha.js?v=milk-first1';
import {GRID,centerOf,occupied,tileAt} from './layout.js?v=reno-rb';
import {bestShiftProfit} from './progression.js?v=goals200';
import {ingredients,RECIPES,addIngredient,isColdMilkCup} from './recipes.js?v=barista-handoff1';
import {machineSlotState,machineView} from './machines.js?v=buy-another2';
export const BARISTA_WAGE=15;
export function baristaWage(person){const size=workerAreaSize(person),role=staffRole(person);return role==='washer'?5+(size-3)*2:role==='server'?10+(size-5)*5:size*5}
// Staff sitting out the next shift stay on the team but cost nothing that shift.
export function totalStaffWages(team){return team.filter(person=>!person.sittingOut).reduce((total,person)=>total+baristaWage(person),0)}
export const HIRING_TARGET=100;
export function bestShiftEarnings(round){return bestShiftProfit(round)}
const NAMES=['Mochi','Miso','Maple','Bean','Coco','Peach','Sesame','Olive'];
// The saved shortlist belongs to a completed-shift count, including retries.
export function recruitCandidates(kitchen,round,random=Math.random){
 const key=Math.max(0,round.shiftsCompleted??round.number??0),staff=kitchen.staff??={};
 if(staff.shortlistRound!==key||!Array.isArray(staff.shortlist)){
  const pool=Array.from({length:3},(_,i)=>({candidateId:'candidate-'+key+'-'+i,name:NAMES[(key*3+i)%NAMES.length],face:(key*3+i)%NAMES.length,workAreaSize:rollWorkerArea(random,key)}));
  for(const [i,role] of ['server','washer'].entries())pool.push({candidateId:'candidate-'+key+'-'+role,name:NAMES[(key*3+3+i)%NAMES.length],face:(key*3+3+i)%NAMES.length,role,workAreaSize:workerAreaSize(pool[i])+(role==='server'?2:0)});
  const remaining=[0,1,2,3,4],chosen=[];
  for(let i=0;i<3;i++){const roll=random(),at=Math.floor(Math.max(0,Math.min(.999999,Number.isFinite(roll)?roll:0))*remaining.length);chosen.push(remaining.splice(at,1)[0])}
  staff.shortlistRound=key;staff.shortlist=chosen.sort((a,b)=>a-b).map(i=>pool[i]);
  // Speed and the +$1 drink bonus are rolled after the pick, so slow and plain recruits are the norm.
  for(const person of staff.shortlist){person.speed=rollSpeed(key,random);if(staffRole(person)==='barista')person.specialty=rollSpecialty(key,random)}
 }
 // Older saves offered five friends. Keep their rolled traits and any already hired friend
 // while reducing that saved offer to three. Never reroll by reopening the phone.
 if(staff.shortlist.length>3){
  const hired=new Set((staff.members??[]).map(p=>p.candidateId));
  const ranked=staff.shortlist.map((person,i)=>({person,i,rank:(i+key)%staff.shortlist.length})).sort((a,b)=>Number(hired.has(b.person.candidateId))-Number(hired.has(a.person.candidateId))||a.rank-b.rank).slice(0,3).sort((a,b)=>a.i-b.i);
  staff.shortlist=ranked.map(x=>x.person);
 }
 for(const candidate of staff.shortlist)candidate.workAreaSize=workerAreaSize(candidate);return staff.shortlist;
}
export function closeRecruitment(kitchen,round){if(round.phase==='playing')return{ok:false};recruitCandidates(kitchen,round);kitchen.staff.selectionRound=kitchen.staff.shortlistRound;return{ok:true}}
// One specialty tip per served drink; multiple matching hires do not stack.
export function specialtyTip(kitchen,drink){return staffMembers(kitchen).some(p=>p.onDuty&&p.specialty===p.job&&ingredients(drink)?.includes(p.specialty)&&kitchen.stations.some(m=>m.id===p.machineId&&m.counter))?1:0}
export function staffStations(kitchen,role='barista'){
 if(role==='server')return[{id:'order-counter',type:'server',role,counter:'order-counter',rotation:1,placed:true,label:'Serving counter'}];
 const types=role==='washer'?['sink']:['coffee','matcha'],counts={coffee:0,matcha:0,sink:0};
 return kitchen.stations.filter(m=>types.includes(m.type??m.id)).map(m=>({...m,type:m.type??m.id,role,placed:!!m.counter,label:({coffee:'Coffee',matcha:'Matcha',sink:'Sink'})[m.type??m.id]+' '+(++counts[m.type??m.id])})).filter(m=>m.placed);
}
export function staffMembers(kitchen){
 const team=kitchen.staff?.members??(kitchen.staff?.hired?[kitchen.staff]:[]);
 for(const [i,person] of team.entries()){person.id??='staff-'+(i+1);person.name??=NAMES[i%NAMES.length];person.face??=i%NAMES.length;if(person.hired)person.present=true;else person.present??=true;person.speed??=2.3;person.role=staffRole(person);person.workAreaSize=workerAreaSize(person);
  if(person.machineId===undefined)person.machineId=staffStations(kitchen,staffRole(person)).find(m=>m.type===(person.job??(staffRole(person)==='washer'?'sink':staffRole(person)==='server'?'server':'coffee')))?.id??null;
 }
 return team;
}
export function hireBarista(kitchen,round,money=Infinity,candidateId=null,machineId=null){
 if(round.phase==='playing')return{ok:false,message:'Hire between shifts.'};
 if(bestShiftEarnings(round)<HIRING_TARGET)return{ok:false,message:'Hiring unlocks at $100 profit.'};
 const members=staffMembers(kitchen);
 const candidates=recruitCandidates(kitchen,round);if((kitchen.staff.hiredRound===kitchen.staff.shortlistRound))return{ok:false,message:'One new hire per shift.'};const candidate=candidates.find(c=>candidateId?c.candidateId===candidateId:!members.some(p=>p.candidateId===c.candidateId));
 if(!candidate||members.some(p=>p.candidateId===candidate.candidateId))return{ok:false,message:'Choose an available candidate.'};
 const role=staffRole(candidate),stations=staffStations(kitchen,role),machine=stations.find(m=>(!machineId||m.id===machineId)&&(role==='server'||!stationHolder(members,m.id)));
 if(!machine)return{ok:false,message:role==='washer'?'Place an unstaffed sink first.':'All stations are staffed.'};
 // auds (Dec 11): you can hire while short on cash; wages come out at shift end and you'll earn it back.
 const serial=kitchen.staff?.nextId??members.length+1;
 const person={id:'staff-'+serial,name:NAMES[(serial-1)%NAMES.length],face:(serial-1)%NAMES.length,...candidate,hired:true,role,machineId:machine.id,job:machine.type,onDuty:false,present:true};
 kitchen.staff={...kitchen.staff,hiredRound:kitchen.staff.shortlistRound,members:[...members,person],nextId:serial+1};return{ok:true};
}
export function confirmStaff(kitchen,round,money){
 if(round.phase==='playing')return{ok:true};
 const members=staffMembers(kitchen);if(members.some(p=>!p.sittingOut&&!staffStations(kitchen,staffRole(p)).some(m=>m.id===p.machineId)))return{ok:false};
 for(const person of members){person.present=true;person.displayMachineId=person.machineId;person.scheduled=true;delete person.motion;delete person.task;person.held=null}return{ok:true};
}
export function removeStaff(kitchen,round,id){
 if(round.phase==='playing')return{ok:false};
 const members=staffMembers(kitchen);if(!members.some(p=>p.id===id))return{ok:false};
 kitchen.staff={...kitchen.staff,members:members.filter(p=>p.id!==id),nextId:kitchen.staff?.nextId??members.length+1};return{ok:true};
}
// auds (Dec 11): a dog switched off for the shift isn't drawn in the kitchen at all.
export function staffInKitchen(person){return !!person?.present&&!person.sittingOut}
// auds (Dec 11): a dog sitting out frees their station, so a new hire (or a teammate) can take it.
// The working dog at a station; sitting-out dogs don't count.
export function stationHolder(members,machineId,exceptId=null){return members.find(p=>p.id!==exceptId&&!p.sittingOut&&p.machineId===machineId)??null}
// Bring a sitting-out dog back. If someone took their station meanwhile, move them to a free
// station for their role; if there is none, they keep sitting out and we say who has it.
function returnFromSittingOut(kitchen,person){
 const role=staffRole(person),members=staffMembers(kitchen);
 if(role==='server'||!stationHolder(members,person.machineId,person.id)){delete person.sittingOut;return{ok:true}}
 const free=staffStations(kitchen,role).find(m=>!stationHolder(members,m.id,person.id));
 if(free){person.machineId=free.id;person.job=free.type;delete person.sittingOut;return{ok:true,moved:true}}
 return{ok:false,message:`${stationHolder(members,person.machineId,person.id).name} is at that station now. Place another one first.`};
}
export function sitOutStaff(kitchen,round,id,sittingOut=true){
 if(round.phase==='playing')return{ok:false};
 const person=staffMembers(kitchen).find(p=>p.id===id);if(!person)return{ok:false};
 if(sittingOut){person.sittingOut=true;return{ok:true}}return returnFromSittingOut(kitchen,person);
}
export function assignStaff(kitchen,round,id,machineId){
 const members=staffMembers(kitchen),person=members.find(p=>p.id===id),machine=staffStations(kitchen,staffRole(person)).find(m=>m.id===machineId);
 if(!person||!machine)return{ok:false};
 const other=staffRole(person)==='server'?null:stationHolder(members,machineId,id)??members.find(p=>p.id!==id&&p.machineId===machineId);
 if(other){releaseAssignment(kitchen,other);other.machineId=person.machineId;other.job=staffStations(kitchen,staffRole(other)).find(m=>m.id===other.machineId)?.type??other.job}
 releaseAssignment(kitchen,person);person.machineId=machine.id;person.job=machine.type;person.scheduled=true;
 for(const p of [person,other].filter(Boolean))if(p.task&&p.held&&!RECIPES[p.task.recipe]?.includes(p.job))p.task.phase='return';return{ok:true};
}
function releaseAssignment(k,p){for(const m of k.stations)for(const slot of m.slots??[]){if(slot.production?.staffOwner===p.id){delete slot.production.staffOwner;delete slot.production.staffToken}}if(p.held&&p.task){p.task.phase=p.held==='milk'?'return':'deliver';delete p.task.slot;delete p.task.token}else p.task=null;p.blocked=null}
// Choose clear floor inside the kitchen, even after stations are rearranged.
export function staffPosition(kitchen,layout,person=staffMembers(kitchen)[0],used=[]){
 const machine=staffStations(kitchen,staffRole(person)).find(m=>m.id===person?.machineId&&m.counter);
 const counter=layout.find(p=>p.id===machine?.counter&&!p.stored),tiles=[];
 for(let row=0;row<GRID.rows;row++)for(let column=0;column<GRID.columns;column++)if(!occupied(layout,column,row)&&!used.some(p=>p.column===column&&p.row===row))tiles.push({column,row});
 const front=counter?[[0,1],[1,0],[0,-1],[-1,0]][counter.rotation??machine?.rotation??0]:[0,0];
 tiles.sort((a,b)=>Math.hypot(a.column-((counter?.column??2)+front[0]),a.row-((counter?.row??2)+front[1]))-Math.hypot(b.column-((counter?.column??2)+front[0]),b.row-((counter?.row??2)+front[1])));
 if(!tiles.length)return null;const at=centerOf(tiles[0].column,tiles[0].row),target=counter?centerOf(counter.column,counter.row):at;
 return{...at,column:tiles[0].column,row:tiles[0].row,angle:Math.atan2(target.x-at.x,target.z-at.z)};
}
export function staffWorkArea(kitchen,layout,person){
 const machine=staffStations(kitchen,staffRole(person)).find(m=>m.id===person.machineId&&m.counter),piece=layout.find(p=>p.id===machine?.counter&&!p.stored);
 if(!piece)return null;const [dx,dz]=directions[piece.kind==='counter'?piece.rotation??0:machine.rotation??0];
 return squareWorkArea({column:piece.column+dx,row:piece.row+dz},workerAreaSize(person));
}
export function staffMachineFront(kitchen,layout,person,at){
 if(!person.onDuty||person.moving||staffRole(person)!=='barista')return [];
 const machine=kitchen.stations.find(m=>m.id===person.machineId),piece=layout.find(p=>!p.stored&&p.id===machine?.counter);
 if(!piece)return [];
 const c=centerOf(piece.column,piece.row),dx=c.x-at.x,dz=c.z-at.z,d=Math.hypot(dx,dz);
 if(d<.75||d>1.65||(dx*Math.sin(at.angle??0)+dz*Math.cos(at.angle??0))/d<.8)return [];
 const front=[];for(let reach=.15;reach<d-.70;reach+=.15)front.push({x:at.x+dx/d*reach,z:at.z+dz/d*reach,id:person.id+'-machine-front'});
 return front;
}
export function staffWorldPositions(kitchen,layout,playing){
 const positions=[],used=[];
 for(const person of staffMembers(kitchen)){if(!staffInKitchen(person))continue;const at=playing&&person.motion?person.motion:staffPosition(kitchen,layout,{...person,machineId:person.displayMachineId??person.machineId},used);if(at){positions.push({...at,id:person.id});used.push(at)}}return positions;
}
export function staffCollisionPositions(kitchen,layout,playing){const positions=staffWorldPositions(kitchen,layout,playing);return positions.flatMap(at=>[at,...(playing?staffMachineFront(kitchen,layout,staffMembers(kitchen).find(p=>p.id===at.id),at):[])])}
// Before a shift: each working dog must be able to stand at its station and walk to everything its job needs,
// so the player finds out while setting up, not mid-shift. One problem per dog, as short bubble text.
const MACHINE_NAMES={coffee:'the coffee machine',matcha:'the matcha station',sink:'the sink',cups:'the cups'};
export function staffAccessProblems(kitchen,layout){
 const used=[],problems=[];
 for(const person of staffMembers(kitchen)){
  const role=staffRole(person);if(!person.present||person.scheduled===false||person.sittingOut||!staffStations(kitchen,role).some(m=>m.id===person.machineId))continue;
  const at=staffPosition(kitchen,layout,person,used);if(!at){problems.push({id:person.id,name:person.name,message:'No room to stand at my station!'});continue}used.push(at);
  const ctx={layout,approach,workerPath,person:{...person,motion:at,workArea:staffWorkArea(kitchen,layout,person)}};
  const reach=(id,rotation)=>canReachPiece(ctx,id,rotation),machine=m=>[MACHINE_NAMES[m?.type??m?.id]??'my station',()=>!m?.counter||reach(m.counter,m.rotation)];
  const of=type=>kitchen.stations.filter(m=>(m.type??m.id)===type&&m.counter),fixture=kind=>{const all=layout.filter(p=>p.kind===kind&&!p.stored);return all.length?[[kind==='fridge'?'the milk fridge':kind==='ice-dispenser'?'the ice':'the bin',()=>all.some(p=>reach(p.id,p.rotation))]]:[]};
  const cups=of('cups').length?[['the cups',()=>of('cups').some(m=>reach(m.counter,m.rotation))]]:[];
  const own=kitchen.stations.find(m=>m.id===person.machineId);
  const needs=role==='server'?[['the serving counter',()=>reach('order-counter',1)],...of('coffee').concat(of('matcha')).map(machine),...fixture('fridge'),...fixture('ice-dispenser')]
   :role==='washer'?[['the used cups',()=>reach('return-counter',1)],...of('sink').map(machine),...cups,...fixture('bin')]
   :[machine(own),...cups,...(own?.type==='coffee'?fixture('fridge'):[])];
  const missing=needs.find(([,ok])=>!ok());if(missing)problems.push({id:person.id,name:person.name,message:`Can't reach ${missing[0]}!`});
 }
 return problems;
}
export function startStaffShift(kitchen,wallet,layout=[]){
 let wages=0;const used=[];
 if(kitchen.staff)kitchen.staff.drinks=[];
 for(const person of staffMembers(kitchen)){
  person.task=null;person.blocked=null;person.held=null;person.moving=false;person.motion=layout.length?staffPosition(kitchen,layout,person,used):null;if(person.motion)used.push(person.motion);
  const placed=staffStations(kitchen,staffRole(person)).some(m=>m.id===person.machineId);
  // auds (Dec 11): wages come out at shift end, so a shift can start in the red; everyone scheduled works.
  person.onDuty=placed&&person.scheduled!==false&&!person.sittingOut;
  if(person.onDuty)wages+=baristaWage(person);
 }
 if(kitchen.staff)kitchen.staff.wagesDue=wages;
 return wages;
}
export function endStaffShift(kitchen,wallet=null){const due=kitchen.staff?.wagesDue??0;if(wallet)wallet.money-=due;if(kitchen.staff)kitchen.staff.wagesDue=0;for(const person of staffMembers(kitchen))if(person.sittingOut)returnFromSittingOut(kitchen,person);for(const person of staffMembers(kitchen)){person.onDuty=false;person.task=null;person.blocked=null;person.held=null;person.moving=false;person.motion=null}}
// Movement and tasks are host-owned serialized state. No item moves until the
// worker reaches it; the same physical inventory is shared with both players.
const WALK_SPEED=2.3;
const directions=[[0,1],[1,0],[0,-1],[-1,0]];
const cellKey=p=>p.column+','+p.row;
const openTile=(layout,p)=>p.column>=0&&p.column<GRID.columns&&p.row>=0&&p.row<GRID.rows&&!occupied(layout,p.column,p.row);
function approach(layout,piece,rotation){
 if(!piece||piece.stored)return null;const [dx,dz]=directions[piece.kind==='counter'?piece.rotation??0:rotation??piece.rotation??0];const p={column:piece.column+dx,row:piece.row+dz};return openTile(layout,p)?p:null;
}
// Walking a square-to-square leg must keep a body's width from anyone standing nearby.
function clearOfActor(a,b,actor){const dx=b.x-a.x,dz=b.z-a.z,l=dx*dx+dz*dz,t=l?Math.max(0,Math.min(1,((actor.x-a.x)*dx+(actor.z-a.z)*dz)/l)):0;return Math.hypot(a.x+dx*t-actor.x,a.z+dz*t-actor.z)>=(actor.clear??CAT_CLEARANCE)-.05}
// Like canPassActors, but each actor may carry its own clearance (staff dogs are wider than a cat's footprint).
function canPass(from,to,actors){return actors.every(o=>{const c=o.clear??CAT_CLEARANCE,dx=to.x-from.x,dz=to.z-from.z,l=dx*dx+dz*dz,t=l?Math.max(0,Math.min(1,((o.x-from.x)*dx+(o.z-from.z)*dz)/l)):0,start=Math.hypot(from.x-o.x,from.z-o.z),end=Math.hypot(to.x-o.x,to.z-o.z),near=Math.hypot(from.x+dx*t-o.x,from.z+dz*t-o.z);return near>=c-1e-8||(start<c&&end>start+1e-8&&near>=start-1e-8)})}
const STEPS=[[0,1,1],[1,0,1],[0,-1,1],[-1,0,1],[1,1,Math.SQRT2],[1,-1,Math.SQRT2],[-1,1,Math.SQRT2],[-1,-1,Math.SQRT2]];
const BODY=CAT_CLEARANCE/2;
// auds (Dec 11): staff walk like the cat: diagonally and in straight lines, not tile-by-tile zig-zags.
// A straight leg is fine if a body's width stays on open floor (and in the work area) the whole way.
function floorClear(layout,a,b,ok){const dist=Math.hypot(b.x-a.x,b.z-a.z),n=Math.max(1,Math.ceil(dist/.08));
 for(let i=0;i<=n;i++){const x=a.x+(b.x-a.x)*i/n,z=a.z+(b.z-a.z)*i/n;
  for(const [ox,oz] of [[0,0],[BODY,BODY],[BODY,-BODY],[-BODY,BODY],[-BODY,-BODY]]){const t=tileAt(x+ox,z+oz);if(!openTile(layout,t)||!ok(t))return false}}
 return true}
export function staffPath(layout,position,destination,bounds=null,avoid=[]){
 const within=p=>inWorkArea(bounds,p);
 if(!within(destination??{}))return null;
 if(!position||!destination||!openTile(layout,destination))return null;
 const start=tileAt(position.x,position.z);if(!openTile(layout,start))return null;
 if(cellKey(start)===cellKey(destination))return[centerOf(start.column,start.row)];
 const allowed=p=>within(p)||!within(start);
 const legClear=(a,b)=>avoid.every(actor=>clearOfActor(a,b,actor));
 const roomy=avoid.map(a=>({...a,clear:(a.clear??CAT_CLEARANCE)+.15}));
 // With people around, the route starts from where the worker really stands (it may first need to
 // step back to its own square's centre); legs from there use the same strict check as walking.
 const ORIGIN={origin:true,column:start.column,row:start.row},first=avoid.length?ORIGIN:start;
 const key=n=>n.origin?'@':cellKey(n),at=n=>n.origin?position:centerOf(n.column,n.row);
 const cost=new Map([[key(first),0]]),from=new Map([[key(first),null]]),open=[first],done=new Set();let found=null;
 while(open.length){let best=0;for(let i=1;i<open.length;i++)if(cost.get(key(open[i]))<cost.get(key(open[best])))best=i;
  const p=open.splice(best,1)[0],pk=key(p);if(done.has(pk))continue;done.add(pk);if(pk===cellKey(destination)){found=p;break}
  for(const [dx,dz] of p.origin?[[0,0],...STEPS]:STEPS){const next={column:p.column+dx,row:p.row+dz},nk=cellKey(next);if(done.has(nk)||!openTile(layout,next))continue;
   // Diagonal steps never clip a corner: both side squares must be open too.
   if(dx&&dz&&(!openTile(layout,{column:p.column+dx,row:p.row})||!openTile(layout,{column:p.column,row:p.row+dz})))continue;
   if(!(within(next)||(!within(start)&&!within(p))))continue;
   const a=at(p),b=centerOf(next.column,next.row);
   if(p.origin?!canPass(a,b,avoid):!legClear(a,b))continue;
   const c=cost.get(pk)+Math.hypot(b.x-a.x,b.z-a.z)+.001;if(c<(cost.get(nk)??Infinity)){cost.set(nk,c);from.set(nk,p);open.push(next)}}
 }
 if(!found)return null;const nodes=[];let n=found;while(n){nodes.unshift(n);n=from.get(key(n))}
 const path=nodes.map(at);
 // Pull the route tight: skip any corner the worker can walk straight past, with a little room to spare around people.
 const smooth=[path[0]];for(let i=1;i<path.length;i++){const last=smooth[smooth.length-1],next=path[i+1];
  if(next&&floorClear(layout,last,next,allowed)&&canPass(last,next,roomy))continue;smooth.push(path[i])}
 return smooth;
}
export function staffLegClear(layout,a,b,bounds=null){const start=tileAt(a.x,a.z);return floorClear(layout,a,b,p=>inWorkArea(bounds,p)||!inWorkArea(bounds,start))}
const routeCaches=new WeakMap();
function prepareRoutes(layout){let cache=routeCaches.get(layout);if(!cache){cache=createRouteCache();routeCaches.set(layout,cache)}cache.prepare(layout,GRID.columns,GRID.rows);return cache}
function workerPath(person,layout,target){if(!person.motion||!target)return null;const cache=routeCaches.get(layout)??prepareRoutes(layout);return cache.get(tileAt(person.motion.x,person.motion.z),target,person.workArea,()=>staffPath(layout,person.motion,target,person.workArea))}
// auds (Dec 12): with several cup stations or fridges, a dog uses the one it can walk to soonest.
// rank breaks ties first (higher wins, e.g. a cup that's further along), then the shorter walk wins.
// auds (Dec 12): a dog standing right beside a fridge can use it; staff aren't limited to the square in front of its door.
function fridgeSpots(layout){return layout.filter(p=>p.kind==='fridge'&&!p.stored).flatMap(piece=>[piece.rotation??0,0,1,2,3].filter((side,i,all)=>all.indexOf(side)===i).map(side=>({piece,side,at:approach(layout,piece,side)})).filter(s=>s.at))}
function walkLength(from,path){let d=0,at=from;for(const p of path??[]){const c=p.x!=null?p:centerOf(p.column,p.row);d+=Math.hypot(c.x-at.x,c.z-at.z);at=c}return d}
function nearestReachable(person,layout,items,targetOf,rank=()=>0){let best=null,bestRank=-Infinity,bestSteps=Infinity;
 for(const item of items){const path=workerPath(person,layout,targetOf(item));if(!path)continue;const r=rank(item),steps=walkLength(person.motion,path);if(r>bestRank||(r===bestRank&&steps<bestSteps)){best=item;bestRank=r;bestSteps=steps}}
;return best}
function unreachableTask(person){if(staffRole(person)!=='barista')return person.task?.destinationLabel??'Cannot reach work area';const phase=person.task?.phase;return phase==='fetch'||phase==='plan'?"Can't reach cups!":phase==='milk-fetch'?'Cannot reach milk fridge':phase==='return'?'No reachable space to put this down':'Cannot reach machine'}
// Other staff, set per worker by tickStaff. Staff never walk into each other. When one worker
// is held up by another, the one in the way (or, if they block each other, the lower role and
// then the later hire) steps into a free nearby square for a moment so both can carry on.
let staffActors=[];export const STAFF_CLEARANCE=CAT_CLEARANCE;export const EXCUSE_ME='Excuse me!';
const GIVE_WAY_AFTER=.4,ASIDE_HOLD=1.2,ASIDE_TIMEOUT=3,SQUEEZE_AFTER=6,ROLE_RANK={server:0,washer:1,barista:2};
function blockerOf(from,to,actors){return actors.find(o=>!canPass(from,to,[o]))}
export function givesWay(a,b){const ra=ROLE_RANK[staffRole(a)],rb=ROLE_RANK[staffRole(b)];return ra!==rb?ra<rb:String(a.id)>String(b.id)}
function asideTile(person,layout,team,from,keepClear=new Set()){
 if(!person.motion)return null;const here=tileAt(person.motion.x,person.motion.z),others=team.filter(o=>o!==person&&o.onDuty&&o.motion);
 const options=[];for(let dc=-2;dc<=2;dc++)for(let dr=-2;dr<=2;dr++){const d=Math.abs(dc)+Math.abs(dr);if(!d||d>2)continue;const t={column:here.column+dc,row:here.row+dr};if(!openTile(layout,t)||keepClear.has(cellKey(t)))continue;
  const c=centerOf(t.column,t.row),room=Math.min(...others.map(o=>Math.hypot(o.motion.x-c.x,o.motion.z-c.z)));if(room<STAFF_CLEARANCE+.1)continue;
  if(!staffPath(layout,person.motion,t,null,others.map(o=>({x:o.motion.x,z:o.motion.z,clear:STAFF_CLEARANCE}))))continue;options.push({t,score:Math.hypot(from.motion.x-c.x,from.motion.z-c.z)-d*.3})}
 return options.sort((a,b)=>b.score-a.score)[0]?.t??null;
}
function resolveStaffBlocks(team,layout){
 for(const a of team){if(!a.blockedBy||(a.staffWait??0)<GIVE_WAY_AFTER||a.stepAside)continue;const b=team.find(p=>p.id===a.blockedBy);if(!b||b.stepAside)continue;
  const mutual=b.blockedBy===a.id,first=mutual&&givesWay(a,b)?a:b,second=first===a?b:a;
  for(const [mover,from] of mutual?[[first,second],[second,first]]:[[b,a]]){
   // Never step aside onto the route the other worker is trying to take.
   const route=from.blockedTarget?staffPath(layout,from.motion,from.blockedTarget,from.workArea)??[]:[],keepClear=new Set(route.map(p=>cellKey(tileAt(p.x,p.z))));
   const tile=asideTile(mover,layout,team,from,keepClear);if(tile){mover.stepAside={tile,time:ASIDE_TIMEOUT,hold:ASIDE_HOLD};a.staffWait=0;break}}
 }
}
// An idle barista drifts back to the front of its own machine, out of everyone else's way.
// auds (Dec 11): a dog that is idle, waiting or stuck waits right beside its own station, out of the walkway.
function homeSquare(kitchen,layout,person){
 if(person.machineId==='order-counter'){const piece=layout.find(p=>p.id==='order-counter'&&!p.stored);return approach(layout,piece,1)}
 const machine=kitchen.stations.find(m=>m.id===person.machineId&&m.counter);return approach(layout,layout.find(p=>p.id===machine?.counter),machine?.rotation);
}
const STAY_PUT=/busy|occupied|full/i;
function waitAtHome(kitchen,layout,person,dt,players){
 if(person.moving||person.blocked===EXCUSE_ME||(person.blocked&&STAY_PUT.test(person.blocked)))return false;
 if(!person.blocked&&(person.task||person.held))return false;
 const message=person.blocked,moved=returnHome(kitchen,layout,person,dt,players);
 if(message&&(!person.blocked||person.blocked===EXCUSE_ME))person.blocked=message;return moved;
}
function returnHome(kitchen,layout,person,dt,players){
 const home=homeSquare(kitchen,layout,person);if(!home||!person.motion)return false;
 const c=centerOf(home.column,home.row);if(Math.hypot(person.motion.x-c.x,person.motion.z-c.z)<.01)return false;person.workArea=staffWorkArea(kitchen,layout,person);
 const moved=walk(person,layout,home,dt,players);if(!moved&&person.blocked===EXCUSE_ME)person.blocked=null;return moved;
}
function stepAside(person,layout,dt,players){
 const s=person.stepAside,c=centerOf(s.tile.column,s.tile.row);s.time-=dt;
 if(Math.hypot(person.motion.x-c.x,person.motion.z-c.z)<.01)s.hold-=dt;else walk(person,layout,s.tile,dt,players);
 if(s.hold<=0||s.time<=0)person.stepAside=null;person.blocked=null;return true;
}
function walk(person,layout,target,dt,players,reach=0,staff=staffActors){
 const everyone=[...players,...staff];
 const path=(everyone.length?staffPath(layout,person.motion,target,person.workArea,everyone):null)??workerPath(person,layout,target);if(!path){person.blocked=unreachableTask(person);return false}
 if(target.point)path.push({x:target.point.x,z:target.point.z});
 const destination=target.point??centerOf(target.column,target.row);if(reach&&Math.hypot(person.motion.x-destination.x,person.motion.z-destination.z)<=reach+1e-4)return true;
 // Head straight for the next point when the floor allows, instead of first walking back to the square's centre.
 if(path.length>1){const next=path[1],along=(Math.abs(next.x-person.motion.x)<.001||Math.abs(next.z-person.motion.z)<.001)&&Math.hypot(next.x-person.motion.x,next.z-person.motion.z)<=GRID.size+.001;if(along||staffLegClear(layout,person.motion,next,person.workArea))path.shift()}
 let budget=Math.max(0,dt)*(person.speed??WALK_SPEED);
 for(const point of path){const dx=point.x-person.motion.x,dz=point.z-person.motion.z,distance=Math.hypot(dx,dz);if(distance<.001)continue;if(budget<=0)return false;
  const amount=Math.min(Math.max(0,distance-(point===path[path.length-1]?reach:0)),budget),x=person.motion.x+dx/distance*amount,z=person.motion.z+dz/distance*amount;
  if(!canPass(person.motion,{x,z},everyone)){if(reach&&Math.hypot(person.motion.x-destination.x,person.motion.z-destination.z)<=GRID.size*.75)return true;
   const staffBlock=canPassActors(person.motion,{x,z},players)?blockerOf(person.motion,{x,z},staff):null;
   // A teammate standing at the spot: reach in from beside them instead of waiting.
   if(staffBlock&&Math.hypot(person.motion.x-destination.x,person.motion.z-destination.z)<=GRID.size*.75)return true;
   if(staffBlock){person.blockedBy=staffBlock.id;person.blockedTarget=target;person.staffWait=(person.staffWait??0)+Math.max(0,dt)}
   // Last resort if nobody can step aside: squeeze past rather than wait forever.
   if(!staffBlock||person.staffWait<=SQUEEZE_AFTER){person.blocked=EXCUSE_ME;return false}}
  person.motion.angle=Math.atan2(dx,dz);person.motion.x=x;person.motion.z=z;person.moving=true;budget-=amount;if(amount<distance)return false;
 }
 return true;
}
function facePiece(person,piece){if(!piece)return;const at=centerOf(piece.column,piece.row);person.motion.angle=Math.atan2(at.x-person.motion.x,at.z-person.motion.z)}
function waitingOrders(customers){return preparationCustomers(customers).flatMap(({customer:p})=>p.items??[p.order]).filter(r=>RECIPES[r])}
// auds (Dec 12): a cup already set aside for another order (e.g. a shot pulled for rat 1's iced coffee)
// is that order's. Another dog never takes it for its own drink; it starts a fresh cup or works on something else.
function sources(kitchen,recipe,job,lockedIds,ticket=null){
 const taken=new Set((kitchen.staff?.drinks??[]).filter(d=>d.id!==ticket?.id&&d.location).map(d=>d.location));
 const list=[],valid=cup=>{const parts=ingredients(cup);return parts&&(!isColdMilkCup(cup)||RECIPES[recipe].includes('ice'))&&!parts.includes(job)&&parts.every(i=>RECIPES[recipe].includes(i))};
 for(const machine of kitchen.stations){if(!machine.counter||lockedIds.includes(machine.id))continue;
  if((machine.type??machine.id)==='cups'&&machine.cups>0&&valid('clean'))list.push({kind:'holder',id:machine.id,counter:machine.counter,rotation:machine.rotation,cup:'clean'});
  // auds (Dec 11): clean cups come only from the cup station; the washer restocks it from the sink.
  if((machine.type??machine.id)==='sink')continue;
  for(let index=0;index<(machine.slots?.length??0);index++){const p=machine.slots[index].production,resume=!!ticket&&p?.drinkId===ticket.id&&ingredients(p.drink)?.includes(job),cup=resume?p.drink:machineSlotState(machine,index).output;if(cup&&(resume||valid(cup))&&!taken.has(machine.id+':'+index)&&!(p?.drinkId&&p.drinkId!==ticket?.id&&kitchen.staff?.drinks?.some(d=>d.id===p.drinkId)))list.push({kind:'machine',id:machine.id,counter:machine.counter,rotation:machine.rotation,index,cup,resume})}
 }
 for(const [counter,cup] of Object.entries(kitchen.loose))if(!['order-counter','return-counter'].includes(counter)&&valid(cup)&&!taken.has('loose:'+counter))list.push({kind:'loose',counter,cup});
 return list.filter(s=>!ticket?.location||(s.kind==='machine'?s.id+':'+s.index:s.kind==='loose'?'loose:'+s.counter:'holder:'+s.id)===ticket.location).sort((a,b)=>ingredients(b.cup).length-ingredients(a.cup).length);
}
function takeSource(kitchen,source,lockedIds){
 if(source.kind==='loose'){if(kitchen.loose[source.counter]!==source.cup)return false;delete kitchen.loose[source.counter];return true}
 const machine=kitchen.stations.find(m=>m.id===source.id&&m.counter===source.counter);if(!machine||lockedIds.includes(machine.id))return false;
 if(source.kind==='holder'){if(machine.cups<=0)return false;machine.cups--;return true}
 if((source.resume?machine.slots[source.index].production?.drink:machineSlotState(machine,source.index).output)!==source.cup)return false;machine.slots[source.index].production=null;machine.slots[source.index].input=null;return true;
}
function returnTargets(kitchen,layout,person,lockedIds){
 if(person.held==='milk')return layout.filter(p=>p.kind==='fridge'&&!p.stored).map(p=>({kind:'fridge',counter:p.id}));
 const targets=[],source=person.task?.source;if(person.task?.resume&&source?.kind==='machine'){const m=kitchen.stations.find(m=>m.id===source.id);if(m?.counter&&!m.slots[source.index].production&&!lockedIds.includes(m.id))targets.push({kind:'resume',id:m.id,index:source.index,counter:m.counter,rotation:m.rotation})}
 if(person.held==='clean')for(const m of kitchen.stations)if((m.type??m.id)==='cups'&&m.counter&&m.cups<(kitchen.upgrades?.cups??3))targets.push({kind:'holder',id:m.id,counter:m.counter,rotation:m.rotation});
 for(const p of layout)if(p.kind==='counter'&&!p.stored&&!kitchen.loose[p.id]&&!kitchen.stations.some(m=>m.counter===p.id))targets.push({kind:'loose',counter:p.id});return targets;
}
function ownedProduction(machine,person){const t=person.task,p=machine?.slots?.[t?.slot]?.production;return p?.staffToken===t?.token&&p?.staffOwner===person.id?p:null}
function finishTask(person,machine){const p=ownedProduction(machine,person);if(p){delete p.staffOwner;delete p.staffToken}person.task=null}
// Claim player-started work without replacing its cup or preparation progress.
function claimProduction(person,machine,index,recipe,drinkId){
 const p=machine.slots[index].production;
 const token=(person.serial??0)+1;person.serial=token;
 p.staffOwner=person.id;p.staffToken=token;
 person.task={recipe,drinkId,job:machine.type,phase:'brew',slot:index,token};p.drinkId=drinkId;
 if(machine.type==='coffee'&&p.manual){p.manual=false;p.waiting=false;p.prep=4}
 if(machine.type==='matcha'&&!p.poured&&!p.automatic){p.automatic=true;p.remaining=p.ready?0:4*(1-(p.progress??0))}
}
function prepDirtyMilk(kitchen,machine,recipe,drink){
 return machine.type==='coffee'&&recipe==='dirty-matcha-latte'&&ingredients(drink)?.includes('coffee')&&!ingredients(drink).includes('matcha')&&!ingredients(drink).includes('milk');
}
function hotMilkNeeded(recipe,drink){const target=RECIPES[recipe],parts=ingredients(drink);return target?.includes('milk')&&!target.includes('ice')&&parts&&!parts.includes('milk')&&target.filter(i=>i!=='milk').every(i=>parts.includes(i))}
export function tickStaff(kitchen,customers,dt,lockedIds=[],extraHeld=null,layout=[],players=[]){
 if(!layout.length||dt<=0)return false;prepareRoutes(layout);let changed=false;const team=staffMembers(kitchen),drinks=syncStaffOrders(kitchen,customers,team,extraHeld);
 for(const person of team){person.moving=false;person.blocked=null;if(!person.blockedBy)person.staffWait=0;person.blockedBy=null;staffActors=team.filter(p=>p!==person&&p.present&&p.motion&&p.onDuty).map(p=>({id:p.id,x:p.motion.x,z:p.motion.z,clear:STAFF_CLEARANCE}));if(!person.onDuty)continue;
  person.motion??=staffPosition(kitchen,layout,person);if(!person.motion)continue;
  if(person.stepAside&&staffRole(person)!=='barista'){person.workArea=null;changed=stepAside(person,layout,dt,players)||changed;continue}
  if(staffRole(person)!=='barista'){
   person.workArea=staffWorkArea(kitchen,layout,person);
   const context={kitchen,customers,person,dt,lockedIds,layout,drinks,team,approach,workerPath,facePiece,others:staffActors,walk:(target)=>walk(person,layout,target,dt,players,.05)};
   const worked=staffRole(person)==='server'?tickServer(context):tickWasher(context);changed=worked||changed;
   if(!worked)changed=waitAtHome(kitchen,layout,person,dt,players)||changed;continue;
  }
  // auds (Dec 11): baristas only make their own drinks; serving is the server's job.
  let ticket=drinks.find(d=>d.id===person.task?.drinkId);
  if(person.task&&!ticket&&person.task.phase!=='return'){if(person.held)person.task.phase='return';else person.task=null}
  if(person.stepAside){person.workArea=null;changed=stepAside(person,layout,dt,players)||changed;continue}
  // auds (Dec 12): earliest order first, but a dog that can't start that drink yet (its machine is full,
  // no cup it may use) lets go of it and starts the next drink it can make; it only waits if there is none.
  let worked=false,firstBlock=null;
  if(person.task)worked=workStation(kitchen,customers,person,Math.max(0,dt),lockedIds,extraHeld,layout,players,ticket);
  else for(const d of drinks){if(!canWorkDrink(d,person,kitchen))continue;
   ticket=d;d.owner=person.id;person.task={recipe:d.recipe,drinkId:d.id,job:person.job,phase:'plan'};person.blocked=null;
   worked=workStation(kitchen,customers,person,Math.max(0,dt),lockedIds,extraHeld,layout,players,ticket);
   if(!stuckPlanning(person))break;firstBlock??=person.blocked;releasePlan(person,ticket);ticket=null}
  if(stuckPlanning(person)){firstBlock??=person.blocked;releasePlan(person,ticket)}
  if(!person.task&&firstBlock)person.blocked=firstBlock;
  if(!person.task&&!person.blocked){changed=returnHome(kitchen,layout,person,dt,players)||changed;continue}
  changed=worked||changed;
  if(!worked&&person.blocked)changed=waitAtHome(kitchen,layout,person,dt,players)||changed;
  if(ticket&&!person.task)ticket.owner=null;
 }
 resolveStaffBlocks(team.filter(p=>p.onDuty&&p.motion),layout);
 return changed;
}
const stuckPlanning=person=>person.task?.phase==='plan'&&!!person.blocked;
function releasePlan(person,ticket){if(ticket?.owner===person.id)ticket.owner=null;person.task=null}
function workStation(kitchen,customers,person,dt,lockedIds,extraHeld,layout,players,ticket){
 const machine=kitchen.stations.find(m=>m.id===person.machineId&&m.counter),piece=layout.find(p=>p.id===machine?.counter),home=approach(layout,piece,machine?.rotation);
 person.workArea=staffWorkArea(kitchen,layout,person);
 const liveOrders=waitingOrders(customers);let task=person.task;
 // A player may supply the order while the worker is fetching its cup.
 if(task&&['fetch','deliver'].includes(task.phase)&&machine?.slots.some(s=>{const p=s.production,parts=ingredients(p?.drink??(p?machine.type:null));return p&&p.drinkId===task.drinkId&&!p.staffOwner&&parts&&(!isColdMilkCup(p.drink)||RECIPES[task.recipe].includes('ice'))&&parts.every(i=>RECIPES[task.recipe].includes(i))})){
  if(person.held)task.phase='return';else finishTask(person,machine);
 }

 if(task&&['fetch','deliver'].includes(task.phase)&&!liveOrders.includes(task.recipe)){if(person.held)task.phase='return';else finishTask(person,machine)}
 task=person.task;
 if(task&&['milk-fetch','milk-deliver','steam'].includes(task.phase)&&((!task.prepMilk&&!ownedProduction(machine,person))||!liveOrders.includes(task.recipe))){if(person.held)task.phase='return';else finishTask(person,machine)}
 task=person.task;if(!task)return false;
 if(task?.phase==='return'){
  const target=returnTargets(kitchen,layout,person,lockedIds).find(s=>workerPath(person,layout,approach(layout,layout.find(p=>p.id===s.counter),s.rotation)));
  if(!target){person.blocked=unreachableTask(person);return false}if(!walk(person,layout,approach(layout,layout.find(p=>p.id===target.counter),target.rotation),dt,players))return false;
  if(target.kind==='resume'){const m=kitchen.stations.find(m=>m.id===target.id);m.slots[target.index].production={...task.resume,drinkId:task.drinkId};delete m.slots[target.index].production.staffOwner;delete m.slots[target.index].production.staffToken;m.slots[target.index].input=task.resume.inputCup??person.held}
  else if(target.kind==='holder'){const holder=kitchen.stations.find(m=>m.id===target.id);if(holder.cups>=(kitchen.upgrades?.cups??3))return false;holder.cups++}
  else if(target.kind==='loose'){if(kitchen.loose[target.counter])return false;kitchen.loose[target.counter]=person.held}
  person.held=null;finishTask(person,machine);return true;
 }
 if(!machine||!home){person.blocked='Cannot reach machine';return false}
 if(task?.phase==='plan'){
  if(lockedIds.includes(machine.id)){person.blocked='Station busy';return false;}
  for(let index=0;index<machine.slots.length;index++){
   const p=machine.slots[index].production;if(!p||p.staffOwner||p.drinkId!==ticket?.id)continue;
   const drink=p.drink??machine.type,parts=ingredients(drink);
   const recipe=[ticket.recipe].find(r=>parts&&(!isColdMilkCup(drink)||RECIPES[r].includes('ice'))&&parts.every(i=>RECIPES[r].includes(i))&&(!machineSlotState(machine,index).output||hotMilkNeeded(r,drink)||prepDirtyMilk(kitchen,machine,r,drink)));
   if(recipe){if(!walk(person,layout,home,dt,players))return false;claimProduction(person,machine,index,recipe,ticket.id);return true}
  }
  if(!machine.slots.some(s=>!s.production)){person.blocked='Machine full';return false;}
  const orders=ticket?[ticket.recipe]:[];
  for(const recipe of orders){const source=nearestReachable(person,layout,sources(kitchen,recipe,machine.type,lockedIds,ticket),s=>approach(layout,layout.find(p=>p.id===s.counter),s.rotation),s=>ingredients(s.cup).length);
   if(source&&workerPath(person,layout,home)){person.task={recipe,drinkId:ticket.id,job:machine.type,phase:'fetch',source};break}}
  if(person.task.phase==='plan'){const shot=ticket&&sources(kitchen,ticket.recipe,machine.type,lockedIds,ticket).some(s=>s.kind==='machine');person.blocked=shot?"Can't reach the coffee shot!":kitchen.stations.some(m=>m.type==='sink'&&m.slots?.some(s=>s.production==='dirty'))?'Waiting for clean cups':"Can't reach cups!"}
  return false;
 }
 if(task.phase==='fetch'){
  const source=task.source,target=approach(layout,layout.find(p=>p.id===source.counter),source.rotation);if(!target||!workerPath(person,layout,target)){person.blocked=unreachableTask(person);return false}
  if(!walk(person,layout,target,dt,players))return false;
  facePiece(person,layout.find(p=>p.id===source.counter));
  const original=source.kind==='machine'?kitchen.stations.find(m=>m.id===source.id)?.slots[source.index]?.production:null;
  if(!takeSource(kitchen,source,lockedIds)){task.phase='plan';return false}if(source.resume)task.resume={...original};person.held=source.cup;task.phase='deliver';return true;
 }
 if(task.phase==='deliver'){
  if(lockedIds.includes(machine.id)){person.blocked='Station busy';return false}if(!walk(person,layout,home,dt,players))return false;const index=machine.slots.findIndex(s=>!s.production);if(index<0){person.blocked='Machine full';return false;}
  facePiece(person,piece);const drink=task.resume?person.held:addIngredient(person.held,machine.type);if(!drink){task.phase='return';return false}
  const slot=machine.slots[index],input=person.held;person.held=null;slot.input=input;task.slot=index;task.token=(person.serial??0)+1;person.serial=task.token;
  slot.production={...(task.resume??(machine.type==='matcha'?{remaining:4,automatic:true,step:0,progress:0,ready:false,poured:false}:{remaining:2.5,manual:false,waiting:false,prep:4})),inputCup:input,drink,drinkId:task.drinkId,staffOwner:person.id,staffToken:task.token};claimProduction(person,machine,index,task.recipe,task.drinkId);return true;
 }
 if(task.phase==='brew'){
  facePiece(person,piece);
  const p=ownedProduction(machine,person);if(!p){finishTask(person,machine);return false}
  const earlyMilk=prepDirtyMilk(kitchen,machine,task.recipe,p.drink);
  if(!earlyMilk&&!machineSlotState(machine,task.slot).output)return false;
  if(!liveOrders.includes(task.recipe)||(!earlyMilk&&!hotMilkNeeded(task.recipe,p.drink))){finishTask(person,machine);return false}
  if(machine.type==='coffee'&&machine.milk?.amount>0&&(!machine.milk.targetRecipe||machine.milk.targetRecipe===task.recipe)&&(!machine.milk.targetToken||!machine.slots.some(s=>s.production?.staffToken===machine.milk.targetToken))){machine.milk.targetToken=task.token;task.phase='steam';return true}
  const spot=nearestReachable(person,layout,fridgeSpots(layout),f=>f.at),fridge=spot?.piece;if(!fridge){const placed=layout.filter(p=>p.kind==='fridge'&&!p.stored);person.blocked=!placed.length?'Place a milk fridge':fridgeSpots(layout).every(f=>!inWorkArea(person.workArea,f.at))?'Milk fridge outside my work area':'Cannot reach milk fridge';return false;}
  task.prepMilk=earlyMilk;task.fridge=fridge.id;task.fridgeSide=spot.side;task.phase='milk-fetch';return false;
 }
 if(task.phase==='milk-fetch'){
  const fridge=layout.find(p=>p.id===task.fridge&&!p.stored),target=approach(layout,fridge,task.fridgeSide);if(!target)return false;
  if(!walk(person,layout,target,dt,players))return false;facePiece(person,fridge);person.held='milk';task.phase='milk-deliver';return true;
 }
 if(task.phase==='milk-deliver'){
  if(lockedIds.includes(machine.id)){person.blocked='Station busy';return false}if(!walk(person,layout,home,dt,players))return false;
  facePiece(person,piece);const view=machineView(kitchen,machine.id,task.slot);const hands=new Proxy(view,{get:(s,key)=>key==='held'?person.held:s[key],set:(s,key,value)=>{if(key==='held')person.held=value;else s[key]=value;return true}});
  const started=machine.type==='coffee'?startAutoMilk(hands):addMatchaMilk(hands);if(!started)return false;
  if(machine.type==='coffee'){machine.milk.targetRecipe=task.recipe;if(!task.prepMilk)machine.milk.targetToken=task.token}task.phase='steam';return true;
 }
 if(task.phase==='steam'){
  if(lockedIds.includes(machine.id)){person.blocked='Station busy';return false;}const p=ownedProduction(machine,person);
  if(task.prepMilk?(!machine.milk||machine.milk.steamed):(!p||ingredients(p.drink)?.includes('milk'))){finishTask(person,machine);return true}return false;
 }
 return false;
}
