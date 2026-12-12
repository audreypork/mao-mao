import {syncFridgeState} from './fridge.js?v=machine-rewards1';
import {createMachine,slotCount,bindMachineAliases} from './machines.js?v=buy-another2';
const names={coffee:'Coffee machine',matcha:'Matcha station',sink:'Sink',cups:'Cup holder',counter:'Counter',bin:'Bin',fridge:'Fridge','ice-dispenser':'Ice dispenser'};
const fixtures=['fridge','ice-dispenser','counter','bin'];
export const MACHINE_CAP={coffee:3,sink:3,matcha:3};
export const machineName=type=>names[type];
const about={coffee:'Makes coffee',sink:'Washes cups',matcha:'Whisks matcha',bin:'Throw away waste',fridge:'Keeps milk cold','ice-dispenser':'Ice for cold drinks',counter:'Work surface',cups:'5 clean cups'};
// auds: the matcha station arrives with enough cash to automate it straight away. Make players earn it first:
// the first matcha upgrade unlocks after selling a few matcha drinks by hand (counted on the kitchen, so saves keep it).
export const MATCHA_UPGRADE_SALES=5;
export function matchaUpgradeLock(kitchen,machine){if(machine.type!=='matcha'||machine.level!==1)return null;const left=MATCHA_UPGRADE_SALES-(kitchen.matchaSold??0);return left>0?'Sell '+left+' matcha'+(left===1?'':'s'):null}
export const resaleValue=m=>m.purchaseValue??((m.id==='coffee'||m.id==='sink'||fixtures.includes(m.kind)||m.id==='cups')?0:30);
const artFor=type=>type==='matcha'||type==='cups'||fixtures.includes(type)?type:type+'0';
export function machineCatalogue(kitchen,roundNumber=null,bestProfit=0,layout=[]){
 const items=[];
 for(const type of Object.keys(names)){
  if(type==='matcha'&&!kitchen.upgrades?.matcha&&!kitchen.machineUnlocks?.matcha)continue;
  if(['fridge','ice-dispenser'].includes(type)&&!kitchen.machineUnlocks?.[type]&&!layout.some(p=>p.kind===type))continue;
  // auds (Dec 12): at most three coffee machines, sinks and matcha stations.
  if(MACHINE_CAP[type]&&kitchen.stations.filter(m=>(m.type??m.id)===type).length>=MACHINE_CAP[type])continue;
  items.push({id:'machine:new:'+type,title:names[type],description:type==='cups'?(kitchen.upgrades?.cups??3)+' clean cups':about[type]??'Manual, one slot',another:!fixtures.includes(type)&&kitchen.stations.some(m=>(m.type??m.id)===type),price:type==='counter'?100:30,tab:'Stations',art:artFor(type),machine:true});
 }
 const verb={coffee:'Brew',sink:'Wash',matcha:'Whisk'},thing={coffee:'coffees',sink:'cups',matcha:'matchas'};
 // What a machine does AT each level: 1 manual, 2 automatic, 3 faster, 4 two at once, 5 three at once.
 const makes={coffee:'Makes coffee',sink:'Washes cups',matcha:'Whisks matcha'};
 const benefit=(type,level)=>level===1?makes[type]??'Makes drinks':level===2?(makes[type]??'Makes drinks')+' automatically':level===3?'Works 50% faster':(verb[type]??'Make')+' '+(level-2)+' '+(thing[type]??'drinks')+' at once';
 for(const m of kitchen.stations.filter(m=>m.slots))items.push({id:'machine:upgrade:'+m.id,title:names[m.type],description:benefit(m.type,m.level),currentLevel:m.level,nextDescription:m.level<5?benefit(m.type,m.level+1):null,nextArt:m.type==='matcha'?'matcha-auto':m.type+Math.min(3,m.level),ownedMachine:true,sellId:m.id,sellPrice:resaleValue(m),maxed:m.level===5,...(matchaUpgradeLock(kitchen,m)?{locked:matchaUpgradeLock(kitchen,m)}:{}),price:m.type==='matcha'&&m.level===1?60:[0,25,75,100,150][m.level],tab:'Stations',art:m.type==='matcha'?(m.level===1?'matcha':'matcha-auto'):m.type+Math.min(3,m.level-1),machine:true});
 for(const p of kitchen.stations.filter(m=>(m.type??m.id)==='cups')){const five=kitchen.upgrades?.cups===5;items.push({id:five?'machine:owned:'+p.id:'cups',title:'Cup holder',description:(five?5:3)+' clean cups',nextDescription:five?null:'5 clean cups',currentLevel:five?2:1,maxLevel:2,ownedMachine:true,maxed:five,price:30,sellId:p.id,sellPrice:resaleValue(p),tab:'Stations',art:'cups',machine:true});}
 // Fixtures you can own several of share one card: how many you have, buy another, sell one.
 for(const kind of fixtures){
  const index=items.findIndex(i=>i.id==='machine:new:'+kind),owned=layout.filter(p=>!p.fixed&&p.kind===kind);
  if(index<0||!owned.length)continue;
  const sellable=owned.find(p=>resaleValue(p)>0&&!kitchen.stations.some(m=>m.counter===p.id)&&!kitchen.loose?.[p.id]);
  items[index]={...items[index],count:owned.length,stack:true,ownedMachine:true,sellId:sellable?.id,sellPrice:sellable?resaleValue(sellable):0};
 }
 const rank=i=>i.ownedMachine?(i.stack?1:0):2;items.sort((a,b)=>rank(a)-rank(b));
 return items;
}
// Machines you own that you could level up right now with the money you have.
export function affordableUpgrades(kitchen,money,roundNumber=null,bestProfit=0,layout=[]){return machineCatalogue(kitchen,roundNumber,bestProfit,layout).filter(i=>i.ownedMachine&&!i.stack&&!i.maxed&&!i.locked&&i.price<=money)}
export function purchaseMachine(kitchen,wallet,id,layout=null,roundNumber=null,bestProfit=0){
 if(id.startsWith('machine:sell:'))return sellMachine(kitchen,wallet,id.slice(13),layout);
 const item=machineCatalogue(kitchen,roundNumber,bestProfit,layout??[]).find(i=>i.id===id);if(!item||item.maxed)return{ok:false,message:'Machine upgrade unavailable.'};
 if(item.locked)return{ok:false,message:item.locked};
 if(wallet.money<item.price)return{ok:false,message:'Not enough money yet.'};
 let machine;
 if(id.startsWith('machine:new:')){const type=id.slice(12);let n=2;while(kitchen.stations.some(m=>m.id===type+'-'+n)||layout?.some(m=>m.id===type+'-'+n))n++;if(fixtures.includes(type)){if(!layout)return{ok:false,message:'Layout unavailable.'};if(layout.length>=40)return{ok:false,message:'No room for more fixtures.'};machine={id:type+'-'+n,kind:type,column:1,row:0,rotation:0,stored:true};layout.push(machine)}else{machine=type==='cups'?{id:kitchen.stations.some(m=>m.id==='cups')?'cups-'+n:'cups',type:'cups',rotation:0,counter:null,cups:kitchen.upgrades?.cups??3}:createMachine(type,type+'-'+n);kitchen.stations.push(machine)}machine.purchaseValue=item.price;if(roundNumber!=null)machine.purchasedRound=roundNumber}
 else{machine=kitchen.stations.find(m=>m.id===id.slice(16));machine.purchaseValue=resaleValue(machine)+item.price;machine.level++;while(machine.slots.length<slotCount(machine.level))machine.slots.push({input:null,production:null,remaining:2,detail:null})}
 wallet.money-=item.price;
 // Recipe availability remains a shared menu capability, not machine capacity.
 if(machine.type==='matcha'&&machine.level>=2)kitchen.upgrades.matchaAuto=true;
 return{ok:true,cost:item.price,machineId:machine.id,message:item.title+' purchased.'};
}

export function canAddMachine(kitchen,layout){return layout.filter(p=>p.kind==='counter'&&!p.stored&&!kitchen.loose[p.id]&&!kitchen.stations.some(m=>m.counter===p.id)).length>kitchen.stations.filter(m=>!m.counter).length}

export function sellMachine(kitchen,wallet,id,layout=[]){
 const machine=kitchen.stations.find(m=>m.id===id&&(m.slots||(m.type??m.id)==='cups')),piece=layout?.find(p=>p.id===id&&!p.fixed&&fixtures.includes(p.kind)),owned=machine??piece;
 if(!owned)return{ok:false,message:'Machine not owned.'};
 if(resaleValue(owned)<=0)return{ok:false,message:'Free items cannot be sold.'};
 if(piece&&(kitchen.stations.some(s=>s.counter===id)||kitchen.loose[id]))return{ok:false,message:'Move or sell the item on this counter first.'};
 if(machine?.slots?.some(s=>s.production)||machine?.milkSupply||machine?.matchaMilk)return{ok:false,message:'Empty this machine before selling it.'};
 const type=machine?(machine.type??machine.id):piece.kind;(kitchen.machineUnlocks??={})[type]=true;
 const value=resaleValue(owned);
 if(machine)kitchen.stations.splice(kitchen.stations.indexOf(machine),1);else layout.splice(layout.indexOf(piece),1);
 for(const member of kitchen.staff?.members??[])if(member.machineId===id){member.machineId=null;member.displayMachineId=null;member.present=false;member.scheduled=false;member.task=null}
 bindMachineAliases(kitchen);if(layout)syncFridgeState(kitchen,layout);wallet.money+=value;return{ok:true,cost:-value,sold:true,machineId:id,message:names[type]+' sold.'};
}
