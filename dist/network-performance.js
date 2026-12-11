// Skip replaceable updates while the channel is busy; reliable actions still pass.
export function shouldSkipRealtime(type,connection){
 return ['snapshot','pose'].includes(type)&&((connection?.bufferSize??0)>0||(connection?.dataChannel?.bufferedAmount??0)>16384);
}
// Only changes to visible cup contents require rebuilding their meshes.
export function cupVisualKey(k){return JSON.stringify([k.upgrades?.coffee??0,k.upgrades?.sink??0,(k.stations??[]).map(({slots,milk,milkSupply,matchaMilk,...m})=>({...m,matchaMilk:!!matchaMilk,matchaMilkSteamed:matchaMilk?.remaining<=0,...(slots?{slots:slots.map(s=>{const p=s.production;return typeof p==='string'?p:p?{ready:p.remaining===0,poured:p.poured,steaming:p.milkRemaining>0,drink:p.drink,inputCup:p.inputCup,manual:p.manual}:null}),milkSupply,milkAmount:(milk?.amount??0)>0,steamed:!!milk?.steamed}:{})})),k.loose,k.returns,k.held,k.trayDrink,!!k.upgrades?.tray,k.sinkCup,k.sinkCup2,!!k.brew2,k.brew2?.remaining===0,k.brew2?.drink,!!k.brew,k.brew?.remaining===0,k.brew?.drink,!!k.matcha,k.matcha?.poured,k.matcha?.drink,k.milkSupply,!!k.matchaMilk,(k.milk?.amount??0)>0,!!k.milk?.steamed])}
