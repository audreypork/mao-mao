// Rules for the exterminator's visit when a day ends below $0 (no DOM, no three.js, so tests can load it).
export const EXTERMINATOR_LINE="I've come to collect...";
// What the rat says, one bubble at a time (auds's lines, Dec 11). {cafe} and {owed} are filled in.
export const EXTERMINATOR_LINES={
 first:[EXTERMINATOR_LINE,'If you keep this up,\n{cafe} will be bankrupt',"I'll waive your debt this time. But next time, you'll have to sell something to pay me back"],
 sell:[EXTERMINATOR_LINE,'You owe me {owed}!'],
 broke:[EXTERMINATOR_LINE,"Nothing to sell? Fine, we're square this time"],
 soldOut:["Nothing left to sell? Fine, we're square this time"],
 square:["We're square, see ya"]
};
// The amount owed is wrapped in \u0001…\u0002 so the bubble can show it in red.
export const OWED_START='\u0001',OWED_END='\u0002';
export function fillLine(text,{cafe='your café',owed=''}={}){return text.replaceAll('{cafe}',cafe||'your café').replaceAll('{owed}',OWED_START+owed+OWED_END)}
export const plainLine=text=>text.replace(/[\u0001\u0002]/g,'')

export function exterminatorDue(round,money){
 if(!(money<0)||round?.phase==='playing')return null;
 const visits=round.exterminatorVisits??0;
 return{first:visits===0,owed:-money};
}
// Clears the debt for free: the first visit, or when there is nothing left to sell.
export function forgiveDebt(round,wallet){wallet.money=Math.max(0,wallet.money);round.exterminatorVisits=(round.exterminatorVisits??0)+1}
// After selling enough to be out of the red.
// auds: paying the debt off leaves you at exactly $0; the rat keeps any change.
export function settleDebt(round,wallet){if(wallet&&wallet.money>0)wallet.money=0;round.exterminatorVisits=(round.exterminatorVisits??0)+1}
// What can be sold right now to cover the debt: owned machines/fixtures worth something.
export function debtSellables(catalogue){return catalogue.filter(i=>i.ownedMachine&&i.sellId&&i.sellPrice>0).map(i=>({id:i.sellId,title:i.title,price:i.sellPrice}))}

