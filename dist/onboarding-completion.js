// Runs once per saved game, after the introductory recipes (including washing).
export function createOnboardingCompletion({notice,clock,isSeen,markSeen}){
 let remaining=0,started=false;
 return{update({kitchen,playing,blocked=false,dt=0}){
  if(!playing){remaining=0;notice.hidden=true;clock.classList.remove('onboarding-complete');return}
  if(blocked){notice.hidden=true;clock.classList.remove('onboarding-complete');return}
  if(!started&&!isSeen()&&kitchen.coffeeLesson?.complete&&kitchen.milkLesson?.complete){
   started=true;remaining=10;markSeen();
  }
  notice.hidden=remaining<=0;clock.classList.toggle('onboarding-complete',!notice.hidden);
  remaining=Math.max(0,remaining-Math.max(0,dt));
 }};
}
