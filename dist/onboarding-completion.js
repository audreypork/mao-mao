// Runs once per saved game, after the first coffee lesson ends with washing the cup.
export function createOnboardingCompletion({notice,clock,isSeen,markSeen}){
 let remaining=0,started=false;
 return{update({kitchen,playing,roundNumber,blocked=false,dt=0}){
  if(!playing){remaining=0;notice.hidden=true;clock.classList.remove('onboarding-complete');return}
  if(blocked){notice.hidden=true;clock.classList.remove('onboarding-complete');return}
  if(!started&&roundNumber===1&&!isSeen()&&kitchen.coffeeLesson?.complete){
   started=true;remaining=3;markSeen();
  }else remaining=Math.max(0,remaining-Math.max(0,dt));
  notice.hidden=remaining<=1e-9;clock.classList.toggle('onboarding-complete',!notice.hidden);
 }};
}
