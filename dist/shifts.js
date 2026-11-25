// Keep legacy round fields for save and multiplayer compatibility.
export function completedShifts(round){
 if(Number.isInteger(round.shiftsCompleted)&&round.shiftsCompleted>=0)return round.shiftsCompleted;
 return Math.max(0,(round.number??0)-(round.phase==='playing'||round.retrying?1:0));
}
export function shiftHistoryLabel(round){const count=completedShifts(round);return count+' '+(count===1?'shift':'shifts')+' played'}
