// Skip replaceable updates while the channel is busy; reliable actions still pass.
export function shouldSkipRealtime(type,connection){
 return ['snapshot','pose'].includes(type)&&((connection?.bufferSize??0)>0||(connection?.dataChannel?.bufferedAmount??0)>16384);
}
// Only changes to visible cup contents require rebuilding their meshes.
export function cupVisualKey(k){return JSON.stringify([k.upgrades?.coffee??0,k.upgrades?.sink??0,k.stations,k.loose,k.returns,k.held,k.sinkCup,k.sinkCup2,!!k.brew2,k.brew2?.remaining===0,k.brew2?.drink,!!k.brew,k.brew?.remaining===0,k.brew?.drink,!!k.matcha,k.matcha?.poured,k.matcha?.drink,k.milkSupply,(k.milk?.amount??0)>0,!!k.milk?.steamed])}
