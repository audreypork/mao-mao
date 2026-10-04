export const ROUND_SECONDS=120;
export function roundCustomerGoal(number){return Math.min(8,Math.max(1,number)+4)}
export function roundDuration(number){return number<=2?90:ROUND_SECONDS}
export function initialRound(){return{phase:'ready',number:0,remaining:roundDuration(1),startingMoney:0,earned:0}}
export function startRound(round,money){if(round.phase==='playing')return false;round.number++;round.phase='playing';round.remaining=roundDuration(round.number);round.startingMoney=money;round.earned=0;return true}
export function tickRound(round,dt,money,paused=false){if(round.phase!=='playing'||paused)return false;round.remaining=Math.max(0,round.remaining-Math.max(0,dt));if(round.remaining>1e-8)return false;round.remaining=0;round.phase='finished';round.earned=money-round.startingMoney;return true}
export function resetRoundCups(kitchen){kitchen.loose={};kitchen.returns=[];kitchen.held=null;kitchen.milk=null;kitchen.milkSupply=false;kitchen.brew=null;kitchen.brew2=null;kitchen.matcha=null;kitchen.sinkCup=null;kitchen.sinkCup2=null;kitchen.washRemaining2=2;kitchen.washDetail=null;kitchen.washRemaining=2;kitchen.servingBusy=false;const cups=kitchen.stations.find(s=>s.id==='cups');if(cups)cups.cups=kitchen.upgrades?.cups??3}
