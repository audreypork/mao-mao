import {createMachine,slotCount} from './machines.js';
const names={coffee:'Coffee machine',matcha:'Matcha station',sink:'Sink'};
export function machineCatalogue(kitchen,roundNumber=null,bestProfit=0){
 const items=[];
 for(const type of Object.keys(names)){
  if(type==='matcha'&&!kitchen.upgrades?.matcha)continue;
  items.push({id:'machine:new:'+type,title:'Add '+names[type],description:'Manual · 1 slot',price:30,tab:'Stations',art:type==='matcha'?'matcha':type+'0',machine:true});
 }
 const benefits={1:'Makes drinks automatically',2:'Works 50% faster',3:'Adds a second slot',4:'Adds a third slot',5:'Fully upgraded'};
 for(const m of kitchen.stations.filter(m=>m.slots))items.push({id:'machine:upgrade:'+m.id,title:names[m.type]+' '+(kitchen.stations.filter(s=>s.type===m.type).indexOf(m)+1),description:m.type==='sink'&&m.level===1?'Washes cups automatically':benefits[m.level],currentLevel:m.level,ownedMachine:true,maxed:m.level===5,locked:m.type==='matcha'&&m.level===1&&bestProfit<80?'Make $80 profit in one shift to unlock':null,price:m.type==='matcha'&&m.level===1?40:[0,25,75,100,150][m.level],tab:'Stations',art:m.type==='matcha'?(m.level===1?'matcha':'matcha-auto'):m.type+Math.min(3,m.level-1),machine:true});
 items.sort((a,b)=>Number(!!b.ownedMachine)-Number(!!a.ownedMachine));
 return items;
}
export function purchaseMachine(kitchen,wallet,id,layout=null,roundNumber=null,bestProfit=0){
 const item=machineCatalogue(kitchen,roundNumber,bestProfit).find(i=>i.id===id);if(!item||item.maxed)return{ok:false,message:'Machine upgrade unavailable.'};
 if(item.locked)return{ok:false,message:item.locked};
 if(wallet.money<item.price)return{ok:false,message:'Not enough money yet.'};
 if(id.startsWith('machine:new:')&&layout&&!canAddMachine(kitchen,layout))return{ok:false,message:'You need another empty counter first.'};
 let machine;
 if(id.startsWith('machine:new:')){const type=id.slice(12);let n=2;while(kitchen.stations.some(m=>m.id===type+'-'+n))n++;machine=createMachine(type,type+'-'+n);if(roundNumber!=null)machine.purchasedRound=roundNumber;kitchen.stations.push(machine)}
 else{machine=kitchen.stations.find(m=>m.id===id.slice(16));machine.level++;while(machine.slots.length<slotCount(machine.level))machine.slots.push({input:null,production:null,remaining:2,detail:null})}
 wallet.money-=item.price;
 // Recipe availability remains a shared menu capability, not machine capacity.
 if(machine.type==='matcha'&&machine.level>=2)kitchen.upgrades.matchaAuto=true;
 return{ok:true,cost:item.price,machineId:machine.id,message:item.title+' purchased.'};
}

export function canAddMachine(kitchen,layout){return layout.filter(p=>p.kind==='counter'&&!p.stored&&!kitchen.loose[p.id]&&!kitchen.stations.some(m=>m.counter===p.id)).length>kitchen.stations.filter(m=>!m.counter).length}
