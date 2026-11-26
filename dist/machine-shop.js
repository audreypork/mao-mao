import {createMachine,slotCount} from './machines.js';
const names={coffee:'Coffee machine',matcha:'Matcha station',sink:'Sink'};
export function machineCatalogue(kitchen,roundNumber=null,bestProfit=0){
 const items=[];
 for(const type of Object.keys(names)){
  if(type==='matcha'&&!kitchen.upgrades?.matcha)continue;
  items.push({id:'machine:new:'+type,title:'Add '+names[type],description:'Manual · 1 slot',price:30,tab:'Stations',art:type==='matcha'?'matcha':type+'0',machine:true});
 }
 for(const m of kitchen.stations.filter(m=>m.slots))if(m.level<5)items.push({id:'machine:upgrade:'+m.id,title:names[m.type]+' '+(kitchen.stations.filter(s=>s.type===m.type).indexOf(m)+1)+(m.level===4?' · 50% faster':''),description:'Level '+(m.level+1)+' · Automatic · '+slotCount(m.level+1)+' slot(s)'+(m.level===4?' · 50% faster':'')+(m.type==='coffee'&&m.level===4?' · Milk steams 2× faster':''),locked:m.type==='matcha'&&m.level===1&&bestProfit<80?'Make $80 profit in one shift to unlock':null,price:m.type==='matcha'&&m.level===1?40:[0,25,75,100,150][m.level],tab:'Stations',art:m.type==='matcha'?'matcha-auto':m.type+Math.min(3,m.level),machine:true});
 for(const m of kitchen.stations.filter(m=>m.slots&&m.level<4))items.push({id:'machine:speed:'+m.id,title:names[m.type]+' '+(kitchen.stations.filter(s=>s.type===m.type).indexOf(m)+1)+' · 50% faster',description:'Level 5 · Automatic · 3 slots · 50% faster'+(m.type==='coffee'?' · Milk steams 2× faster':''),locked:'Upgrade this machine to level 4 first',price:150,tab:'Stations',art:m.type==='matcha'?'matcha-speed':m.type+'3',machine:true});
 return items;
}
export function purchaseMachine(kitchen,wallet,id,layout=null,roundNumber=null,bestProfit=0){
 const item=machineCatalogue(kitchen,roundNumber,bestProfit).find(i=>i.id===id);if(!item)return{ok:false,message:'Machine upgrade unavailable.'};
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
