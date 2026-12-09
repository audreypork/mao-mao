// How often each recruit trait turns up. Strong traits are rare, and rarer in the first shifts.
// Each table lists [value, chance]; chances add up to 1.
export const EARLY_SHIFTS=3;
export const RECRUIT_ODDS={
 early:{speed:[[1.8,.8],[2.3,.18],[2.8,.02]],area:[[3,.97],[4,.025],[5,.005]],specialty:1/10},
 later:{speed:[[1.8,.7],[2.3,.25],[2.8,.05]],area:[[3,.9],[4,.08],[5,.02]],specialty:1/8}
};
export const recruitOdds=shiftsCompleted=>(shiftsCompleted??0)<=EARLY_SHIFTS?RECRUIT_ODDS.early:RECRUIT_ODDS.later;
function roll(random){const r=random();return Math.max(0,Math.min(.999999,Number.isFinite(r)?r:0))}
export function pickWeighted(table,random=Math.random){let r=roll(random);for(const [value,chance] of table){if(r<chance)return value;r-=chance}return table.findLast(([,chance])=>chance>0)[0]}
export const rollSpeed=(shiftsCompleted,random=Math.random)=>pickWeighted(recruitOdds(shiftsCompleted).speed,random);
// Most baristas have no specialty; the rare few earn +$1 on coffee or matcha drinks.
export function rollSpecialty(shiftsCompleted,random=Math.random){if(roll(random)>=recruitOdds(shiftsCompleted).specialty)return null;return roll(random)<.5?'coffee':'matcha'}
