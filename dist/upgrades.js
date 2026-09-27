export function initialUpgrades(){return{matcha:false,coffee:0,sink:0,kitchenExpansion:false,gardenExpansion:false,gardenTrees:false,gardenSeating:false,cups:3,extraCounter:false,dash:false,ownedPaint:false,paint:'sage',ownedAprons:[],apron:'terracotta'}}
export const UPGRADES=[
 {id:'matcha',tab:'Stations',title:'Matcha station',description:'Whisk fresh matcha · requires an empty counter',price:20,flag:'matcha'},
 {id:'kitchen-expand',tab:'Kitchen',title:'Bigger kitchen',description:'Add 10 kitchen tiles · 6 × 5 → 8 × 5',price:40,flag:'kitchenExpansion'},
 {id:'garden-expand',tab:'Garden',title:'Bigger garden',description:'Add 10 grass tiles · 2 × 5 → 4 × 5',price:30,flag:'gardenExpansion'},
 {id:'garden-trees',tab:'Garden',title:'Garden trees',description:'Plant two leafy trees beside your café',price:12,flag:'gardenTrees'},
 {id:'garden-seating',tab:'Garden',title:'Garden seating',description:'Four chairs for customers to sit and sip',price:20,flag:'gardenSeating'},
 {id:'coffee1',tab:'Stations',group:'Coffee machine · 1 / 2',title:'Automatic espresso machine',description:'Automatically grind, tamp and extract',price:15,key:'coffee',level:1},
 {id:'sink1',tab:'Stations',group:'Sink · 1 / 2',title:'Automatic sink',description:'Automatically soap, wash and rinse',price:12,key:'sink',level:1},
 {id:'cups',tab:'Stations',group:'Cup supply',title:'Five clean cups',description:'Start each round with five clean cups',price:10},
 {id:'counter',tab:'Kitchen',group:'Furniture',title:'Extra counter',description:'Add one more work surface',price:15},
 {id:'paint',tab:'Kitchen',group:'Counter colour',title:'Terracotta',description:'Recolour your counters in warm terracotta',price:8,color:'#ba765e'},
 {id:'sage',tab:'Kitchen',group:'Counter colour',title:'Original sage',description:'Recolour your counters in classic sage',price:0,color:'#668571'},
 {id:'dash',tab:'Character',group:'Movement',title:'Quick dash',description:'Dash forward with a 3-second cooldown',price:18},
 {id:'apron-terracotta',tab:'Character',group:'Apron colour',title:'Warm terracotta',description:'Your cat’s original terracotta apron.',price:0,color:'#ac604b'},
 {id:'apron-sage',tab:'Character',group:'Apron colour',title:'Garden sage',description:'A soft green apron for your orange cat.',price:6,color:'#77966d'},
 {id:'apron-berry',tab:'Character',group:'Apron colour',title:'Berry',description:'A berry-coloured apron for your orange cat.',price:6,color:'#a55473'},
 {id:'apron-blue',tab:'Character',group:'Apron colour',title:'Original blue',description:'Your familiar blue apron.',price:0,color:'#647f9b'}
];
export function upgradeStatus(u,item){
 if(item.flag)return u[item.flag]?'owned':'buy';
 if(item.key)return u[item.key]>=item.level?'owned':u[item.key]!==item.level-1?'locked':'buy';
 if(item.id==='cups')return u.cups===5?'owned':'buy';
 if(item.id==='counter')return u.extraCounter?'owned':'buy';
 if(item.id==='dash')return u.dash?'owned':'buy';
 if(item.id==='paint'||item.id==='sage'){const selected=item.id==='paint'?'terracotta':'sage';return u.paint===selected?'equipped':item.id==='sage'||u.ownedPaint?'equip':'buy'}
 const color=item.id.slice(6);return u.apron===color?'equipped':['blue','terracotta'].includes(color)||u.ownedAprons.includes(color)?'equip':'buy';
}
export function purchaseUpgrade(u,wallet,id,canPlaceCounter=true,canPlaceStation=true){
 const item=UPGRADES.find(x=>x.id===id);if(!item)return{ok:false,message:'Unknown upgrade.'};
 const status=upgradeStatus(u,item);if(['locked','owned','equipped'].includes(status))return{ok:false,message:status==='locked'?'Buy the previous upgrade first.':'Already owned.'};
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
