// Rules for the exterminator's visit when a day ends below $0 (no DOM, no three.js, so tests can load it).
export const EXTERMINATOR_LINE="Yo I've come to collect";

export function exterminatorDue(round,money){
 if(!(money<0)||round?.phase==='playing')return null;
 const visits=round.exterminatorVisits??0;
 return{first:visits===0,owed:-money};
}
// Clears the debt for free: the first visit, or when there is nothing left to sell.
export function forgiveDebt(round,wallet){wallet.money=Math.max(0,wallet.money);round.exterminatorVisits=(round.exterminatorVisits??0)+1}
// After selling enough to be out of the red.
export function settleDebt(round){round.exterminatorVisits=(round.exterminatorVisits??0)+1}
// What can be sold right now to cover the debt: owned machines/fixtures worth something.
export function debtSellables(catalogue){return catalogue.filter(i=>i.ownedMachine&&i.sellId&&i.sellPrice>0).map(i=>({id:i.sellId,title:i.title,price:i.sellPrice}))}

