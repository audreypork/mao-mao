export const SHOP_SECTIONS=['Stations','Kitchen','Garden','Automations','Locations'];
export const LOCKED_SHOP_SECTIONS=['Automations','Locations'];
export const KITCHEN_LOCK_MESSAGE='kitchen expansion is locked until matcha is purchased and the fridge is unlocked';
export const kitchenUnlocked=u=>!!u.matcha&&!!u.fridge;
export function initialUpgrades(){return{tray:false,matcha:false,matchaAuto:false,matchaSpeed:false,fridge:false,coffee:0,sink:0,kitchenExpansion:false,gardenExpansion:false,gardenTrees:false,gardenSeating:false,cups:3,extraCounter:false,dash:false,ownedPaint:false,paint:'sage',ownedAprons:[],apron:'terracotta'}}
export const UPGRADES=[
 {id:'tray',tab:'Stations',group:'Serving',title:'Serving tray',description:'Carry 2 cups',price:200,flag:'tray'},
 {id:'kitchen-expand',tab:'Kitchen',title:'Renovation',description:'Add 12 tiles',price:500,flag:'kitchenExpansion'},
 {id:'garden-expand',tab:'Garden',requires:'kitchenExpansion',title:'Bigger garden',description:'Ten more grass tiles',price:150,flag:'gardenExpansion'},
 {id:'garden-seating',tab:'Garden',requires:'kitchenExpansion',title:'Garden seating',description:'Four chairs for customers to sit and sip',price:100,flag:'gardenSeating'},
 {id:'coffee1',tab:'Stations',group:'Coffee machine 1/3',title:'Automatic espresso machine',description:'Automatically grind, tamp and extract',price:20,key:'coffee',level:1},
 {id:'sink1',tab:'Stations',group:'Sink 1/3',title:'Automatic sink',description:'Automatically soap, wash and rinse',price:20,key:'sink',level:1},
 {id:'coffee2',tab:'Stations',group:'Coffee machine 2/3',title:'Double automatic espresso machine',description:'Brew TWO coffees at once',price:75,key:'coffee',level:2},
 {id:'sink2',tab:'Stations',group:'Sink 2/3',title:'Double automatic washer',description:'Automatically wash two cups at once',price:75,key:'sink',level:2},
 {id:'coffee3',tab:'Stations',group:'Coffee machine 3/3',title:'High-speed espresso machine',description:'Two coffees in 1.25 seconds',price:100,key:'coffee',level:3},
 {id:'sink3',tab:'Stations',group:'Sink 3/3',title:'High-speed washer',description:'Two cups in 1 second',price:100,key:'sink',level:3},
 {id:'cups',tab:'Stations',group:'Cup supply',title:'Five clean cups',description:'Start each shift with five clean cups',price:30},
 {id:'matcha',unlockProfit:50,tree:'matcha',tab:'Stations',title:'Matcha station',description:'Whisk fresh matcha',price:30,flag:'matcha'},
 {id:'matcha-auto',tree:'matcha',tab:'Stations',title:'Automatic matcha station',description:'Automatically whisk and pour matcha in 4 seconds',price:75,flag:'matchaAuto',requires:'matcha'},
 {id:'matcha-speed',tree:'matcha',tab:'Stations',title:'High-speed matcha station',description:'Whisks and pours in 2 seconds',price:100,flag:'matchaSpeed',requires:'matchaAuto'},
 {id:'counter',tab:'Kitchen',group:'Furniture',title:'Extra counter',description:'Add one more work surface',price:100},
 {id:'sage',tab:'Kitchen',group:'Counter colour',title:'Original sage',description:'Recolour your counters in classic sage',price:0,color:'#668571'},
];
export function upgradeLockReason(u,item,bestProfit=0){
 if(item.tab==='Garden'&&!u.kitchenExpansion)return 'Requires kitchen renovation';
 if(LOCKED_SHOP_SECTIONS.includes(item.tab))return 'Not available yet';
 if(item.tab==='Kitchen'&&!kitchenUnlocked(u))return KITCHEN_LOCK_MESSAGE;
 if(bestProfit<(item.unlockProfit??0))return 'Make $'+item.unlockProfit+' profit in one shift to unlock';
 if(item.requires&&!u[item.requires])return item.requires==='kitchenExpansion'?'Requires kitchen renovation':item.requires==='matchaAuto'?'Buy the automatic matcha station first':'Buy the matcha station first';
 if(item.key&&u[item.key]<item.level-1)return 'Buy the previous upgrade first';
 return null;
}
export function upgradeStatus(u,item,bestProfit=0){
 if(upgradeLockReason(u,item,bestProfit))return 'locked';
 if(item.flag)return u[item.flag]||(item.id==='tray'&&u.trayOwner)?'owned':'buy';
 if(item.key)return u[item.key]>=item.level?'owned':u[item.key]!==item.level-1?'locked':'buy';
 if(item.id==='cups')return u.cups===5?'owned':'buy';
 if(item.id==='counter')return u.extraCounter?'owned':'buy';
 if(item.id==='dash')return u.dash?'owned':'buy';
 if(item.id==='paint'||item.id==='sage'){const selected=item.id==='paint'?'terracotta':'sage';return u.paint===selected?'equipped':item.id==='sage'||u.ownedPaint?'equip':'buy'}
 const color=item.id.slice(6);return u.apron===color?'equipped':['blue','terracotta'].includes(color)||u.ownedAprons.includes(color)?'equip':'buy';
}
export function purchaseUpgrade(u,wallet,id,canPlaceCounter=true,canPlaceStation=true,bestProfit=0){
 const item=UPGRADES.find(x=>x.id===id);if(!item)return{ok:false,message:'Unknown upgrade.'};
 if(bestProfit<(item.unlockProfit??0))return{ok:false,message:'Make $'+item.unlockProfit+' profit in one shift to unlock'+'.'};
 const status=upgradeStatus(u,item,bestProfit);if(['locked','owned','equipped'].includes(status))return{ok:false,message:status==='locked'?upgradeLockReason(u,item,bestProfit):'Already owned.'};
 if(id==='matcha'&&!canPlaceStation)return{ok:false,message:'You need an empty counter for the matcha station.'};
 if(id==='counter'&&!canPlaceCounter)return{ok:false,message:'No free counter space. Rearrange your kitchen first.'};
 const cost=status==='equip'?0:item.price;if(wallet.money<cost)return{ok:false,message:'Not enough money yet.'};
 wallet.money-=cost;
 if(item.flag)u[item.flag]=true;
 else if(item.key)u[item.key]=item.level;
 else if(id==='cups')u.cups=5;else if(id==='counter')u.extraCounter=true;else if(id==='dash')u.dash=true;
 else if(id==='paint'){u.ownedPaint=true;u.paint='terracotta'}else if(id==='sage')u.paint='sage';
 else {const color=id.slice(6);if(!['blue','terracotta'].includes(color)&&!u.ownedAprons.includes(color))u.ownedAprons.push(color);u.apron=color}
 return{ok:true,cost,message:status==='equip'?'Colour equipped.':item.title+' purchased.'};
}

// Each upgrade family keeps its first catalogue slot as its next tier unlocks.
export function catalogueItems(upgrades,tab){
 const all=UPGRADES.filter(item=>item.tab===tab&&!item.id.startsWith('apron-')),seen=new Set();
 return all.flatMap(item=>{
  const slot=item.tree??item.key??(['paint','sage'].includes(item.id)?'paint':item.id);
  if(seen.has(slot))return [];seen.add(slot);
  if(item.tree==='matcha')return [all.find(candidate=>candidate.id===(upgrades.matchaAuto?'matcha-speed':upgrades.matcha?'matcha-auto':'matcha'))];
  if(item.key){const chain=all.filter(candidate=>candidate.key===item.key);return [chain.find(candidate=>candidate.level>upgrades[item.key])??chain.at(-1)]}
  if(slot==='paint'){const colour=all.find(candidate=>candidate.id===(upgrades.paint==='terracotta'?'sage':'paint'));return colour?[colour]:[]}
  return [item];
 });
}

// auds (Dec 12): the serving tray you buy can be handed to a server dog from the Upgrades card.
// upgrades.tray = you carry it; upgrades.trayOwner = the staff id carrying it instead.
export const ownsTray=u=>!!(u?.tray||u?.trayOwner);
export function assignTray(u,owner){if(!ownsTray(u))return false;if(!owner||owner==='player'){u.tray=true;u.trayOwner=null}else{u.tray=false;u.trayOwner=owner}return true}
// A dog who left the team (or is no longer a server) hands the tray back to you.
export function settleTrayOwner(u,members=[]){if(u?.trayOwner&&!members.some(p=>p.id===u.trayOwner&&p.role==='server')){u.trayOwner=null;u.tray=true;return true}return false}
