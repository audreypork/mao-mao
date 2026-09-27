export const STARTER_ITEMS=Object.freeze([
 {id:'counter-2',type:'piece',title:'Counter',art:'counter'},
 {id:'cups',type:'station',title:'Cup station',art:'cups'},
 {id:'coffee',type:'station',title:'Coffee machine',art:'coffee1'},
 {id:'sink',type:'station',title:'Sink',art:'sink1'}
]);
export function inventoryItems(layout,kitchen){return STARTER_ITEMS.filter(item=>item.type==='piece'?layout.some(p=>p.id===item.id&&p.stored):kitchen.stations.some(s=>s.id===item.id&&!s.counter))}
export function kitchenReady(layout,kitchen){return inventoryItems(layout,kitchen).length===0}
