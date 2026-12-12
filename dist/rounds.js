import {bestShiftProfit,shiftProfit} from './progression.js?v=goals200';
import {completedShifts} from './shifts.js?v=barista-handoff1';
import {resetMachines} from './machines.js?v=buy-another2';
export const ROUND_SECONDS=90;
export function roundDuration(number=1){return earningsTarget(number)>=100?120:ROUND_SECONDS}
export function earningsTarget(number){return [15,30,50,75,100,120,150,200][Math.max(0,Math.min(7,number-1))]}
export function nextRoundNumber(round){return round.result==='failed'||round.retrying?round.number:round.number+1}
export function roundResultText(round){return round.result?'Shift '+completedShifts(round)+' complete. You made $'+shiftProfit(round)+' of your $'+round.target+' target and served '+round.served+' customers':''}
export function initialRound(){return{phase:'ready',number:0,shiftsCompleted:0,remaining:roundDuration(),startingMoney:0,earned:0,target:earningsTarget(1),served:0,result:null}}
export function startRound(round,money,shiftCosts=0){
 if(round.phase==='playing')return false;
 round.bestProfit=bestShiftProfit(round);round.shiftCosts=shiftCosts;round.shiftsCompleted=completedShifts(round);round.bestEarnings=Math.max(round.bestEarnings??0,round.phase==='finished'?round.earned??0:0);round.number=nextRoundNumber(round);round.phase='playing';round.remaining=roundDuration(round.number);round.startingMoney=money;round.earned=0;
 round.target=earningsTarget(round.number);round.served=0;round.result=null;round.retrying=false;return true;
}
export function tickRound(round,dt,money,paused=false,served=round.served){
 if(round.phase!=='playing'||paused)return false;
 round.served=served;round.earned=Math.max(0,money-round.startingMoney);round.remaining=Math.max(0,round.remaining-Math.max(0,dt));
 if(round.remaining>1e-8)return false;
 round.remaining=0;round.bestEarnings=Math.max(round.bestEarnings??0,round.earned);round.shiftsCompleted=completedShifts(round)+1;round.phase='finished';round.bestProfit=Math.max(round.bestProfit??0,shiftProfit(round));round.result=shiftProfit(round)>=round.target?'passed':'failed';return true;
}
export function restartRound(round,wallet,kitchen){
 if(round.phase!=='playing')return false;
 wallet.money=round.startingMoney;
 if(kitchen.staff){kitchen.staff.wagesDue=0;for(const person of kitchen.staff.members??[]){person.onDuty=false;person.task=null;person.held=null}}
 round.phase='ready';round.remaining=roundDuration(round.number);round.served=0;round.earned=0;round.result=null;round.retrying=true;
 resetRoundCups(kitchen);return true;
}
export function resetRoundCups(kitchen){resetMachines(kitchen);kitchen.perfectShots=0;kitchen.loose={};kitchen.returns=[];kitchen.held=null;kitchen.trayDrink=null;kitchen.trayParked=false;kitchen.guestTrayDrink=null;kitchen.milk=null;kitchen.milkSupply=false;kitchen.brew=null;kitchen.brew2=null;kitchen.matcha=null;kitchen.matchaMilk=null;kitchen.sinkCup=null;kitchen.sinkCup2=null;kitchen.washRemaining2=2;kitchen.washDetail=null;kitchen.washRemaining=2;kitchen.servingBusy=false;for(const cups of kitchen.stations)if((cups.type??cups.id)==='cups')cups.cups=kitchen.upgrades?.cups??3}
