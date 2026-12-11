export const PROFIT_UNLOCKS={fridge:15,matcha:50,hiring:100,ice:120};
export function shiftProfit(round){return (round.earned??0)-(round.shiftCosts??0)}
export function bestShiftProfit(round){return Math.max(0,round.bestProfit??0,round.phase==='finished'?shiftProfit(round):0)}
export function unlockedByProfit(round,feature){return bestShiftProfit(round)>=PROFIT_UNLOCKS[feature]}
