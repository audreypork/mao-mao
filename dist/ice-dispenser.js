import {unlockedByProfit} from './progression.js?v=barista-handoff1';
export const iceAvailable=kitchen=>kitchen?.iceDispenserPlaced===true;
export function deliverIceDispenser(layout,round,kitchen){
 if(layout.some(p=>p.kind==='ice-dispenser'||p.id==='ice-dispenser')){round.iceGiftClaimed=true;round.iceUnlockShown=true;return false}
 if(round.iceGiftClaimed)return false;
 if(!unlockedByProfit(round,'ice'))return false;
 (round.pendingMachineGifts??={})['ice-dispenser']=true;
 round.iceGiftClaimed=true;
 layout.push({purchaseValue:0,id:'ice-dispenser',kind:'ice-dispenser',column:1,row:0,rotation:0,stored:true});
 kitchen.iceDispenserUnlocked=true;kitchen.iceDispenserPlaced=false;return true;
}
export function iceDispenserArt({group,box,M}){
 const g=group();box(1.25,1.65,1.1,M.cream,0,.9,0,g);
 box(1.08,.62,.06,M.black,0,1.05,.56,g);box(.75,.06,.38,M.brass,0,.73,.65,g);
 box(.18,.12,.18,M.brass,0,1.30,.62,g);
 for(const x of [-.18,.04,.22])box(.14,.14,.14,M.white??M.cream,x,.84,.64,g);
 return g;
}
