import {matchaLessonTitle} from './matcha-onboarding.js?v=milk-first2';
// The lesson's step card under the cash bar: a goal heading, the current step and a small picture of
// the thing to use. Pictures come from the game's own shop portraits and order-card drink art.
export function lessonGoal(kitchen){
 const coffee=kitchen.coffeeLesson;
 if(coffee&&!coffee.complete)return coffee.washing?'Clean up':'Make a coffee';
 if(kitchen.iceLesson?.started&&!kitchen.iceLesson.complete)return 'Make an iced coffee';
 if(kitchen.milkLesson&&!kitchen.milkLesson.complete)return 'Make a milk coffee';
 if(kitchen.matchaLesson?.started&&!kitchen.matchaLesson.complete)return matchaLessonTitle(kitchen.matchaLesson.drink??(kitchen.matchaLesson.milk?'matcha-latte':'matcha'));
 return '';
}
// Each later lesson keeps one picture for its whole card.
const GOAL_PICTURE={'Make an iced coffee':'ice-dispenser','Make a milk coffee':'fridge','Make a matcha latte':'matcha','Make a plain matcha':'matcha','Make a dirty matcha latte':'matcha'};

// auds's lesson card pattern: one card per goal with a fixed picture and a plain title, and one line under it
// (with a small picture of the step's thing) that changes as you do each part. Finishing a goal ticks the card off.
// Copy rule: every line starts with a verb, no full stops.
export function lessonCardModel(kitchen,{near=null,moved=true,goal='',step=null}={}){
 const lesson=kitchen.coffeeLesson,held=kitchen.held,loose=Object.values(kitchen.loose??{});
 const atWindow=near==='order-counter'||near==='return-counter';
 if(lesson&&!lesson.complete){
  if(!lesson.washing){
   if(!moved)return{id:'move',title:'Move around',sub:'',picture:'wasd'};
   const brew=kitchen.brew??kitchen.brew2,ready=brew&&!brew.manual&&brew.remaining<=0;
   if(held==='coffee'||ready||loose.includes('coffee'))return{id:'serve',title:'Serve a Rat',picture:'rat',
    sub:held==='coffee'?(atWindow?'Press F to serve':'Walk to Rat'):near==='coffee'||kitchen.loose?.[near]==='coffee'?'Press F to get your coffee':'Pick up your coffee'};
   let sub;
   if(brew&&!brew.manual)sub='It’s brewing...';
   else if(brew)sub=(brew.prep??0)>0?'Finish making the coffee':near==='coffee'?'Press F to use':'Walk to coffee machine';
   else if(held==='clean')sub=near==='coffee'?'Press F to put the cup down':'Walk to coffee machine';
   else if(held)sub='Put down what you’re holding';
   else sub=near==='cups'?'Press F to pick up a cup':'Go to the cup station';
   return{id:'coffee',title:'Make a coffee',sub,picture:'coffee'};
  }
  // One clean-up card: wait for your first Rat to finish, pick up the cup it brings back, then wash it.
  // Older saves may still have the abandoned mystery drink, so that path stays.
  const dirtyCup=held==='dirty'||kitchen.sinkCup==='dirty'||kitchen.returns?.includes('dirty');
  if(!dirtyCup&&(!lesson.trash||lesson.trash==='emptied'))return{id:'clean',title:'Clean up',sub:'Wait for Rat to finish drinking',picture:'dirty-cup'};
  let sub;
  if(lesson.trash&&lesson.trash!=='emptied'){
   if(lesson.trash==='waiting')sub='Eww what’s that?';
   else if(lesson.trash==='ready')sub=atWindow?'Press F to pick up':'Walk to Rat';
   else sub=held==='coffee'?(near==='bin'?'Press F to empty':'Go to bin'):'Pick up dirty cup';
  }
  else if(held==='dirty'||kitchen.sinkCup==='dirty')sub=near==='sink'?'Press F to wash':'Go to sink';
  else if(kitchen.returns?.includes('dirty'))sub=atWindow?'Press F to pick up':'Walk to Rat';
  else sub='Pick up dirty cup';
  return{id:'clean',title:'Clean up',sub,picture:'dirty-cup'};
 }
 if(step?.binTip)return{id:'bin',title:'Throw it in the bin',sub:step.text,picture:'bin'};
 if(!step)return null;
 return{id:'goal:'+goal,title:goal,sub:step.text,picture:GOAL_PICTURE[goal]??step.target};
}

export function createLessonCard(){
 const card=document.createElement('div');card.className='lesson-card';card.setAttribute('role','status');card.setAttribute('aria-live','polite');card.hidden=true;
 card.innerHTML='<span class="lesson-card-art" aria-hidden="true"></span><span class="lesson-card-text"><span class="lesson-card-head"><span class="lesson-card-title"></span><span class="lesson-card-tick" aria-hidden="true"><svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="22" fill="#5f8a55"/><path d="M14 24.5l7 7 13-14" fill="none" stroke="#fffaf0" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg></span></span><span class="lesson-card-sub"><span class="lesson-step-art" aria-hidden="true" hidden></span><span></span></span></span>';
 document.body.append(card);
 const art=card.querySelector('.lesson-card-art'),title=card.querySelector('.lesson-card-title'),sub=card.querySelector('.lesson-card-sub'),body=sub.querySelector('span:last-child'),stepArt=sub.querySelector('.lesson-step-art');
 let shownArt=null,shownStep=null,doneUntil=0;
 const CHECK='<svg class="lesson-card-check" viewBox="0 0 48 48"><circle cx="24" cy="24" r="22" fill="#5f8a55"/><path d="M14 24.5l7 7 13-14" fill="none" stroke="#fffaf0" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
 return{
  element:card,
  get celebrating(){return performance.now()<doneUntil},
  // A finished goal: its picture flips into a check, then the card moves on.
  complete({goal,text,picture},ms=card.classList.contains('under-clock')?2000:1400){
   doneUntil=performance.now()+ms;if(!card.hidden)card.style.minWidth=card.offsetWidth+'px';card.hidden=false;card.classList.add('is-done');card.classList.remove('no-art');
   title.textContent=goal;body.textContent=text;sub.hidden=!text;stepArt.hidden=true;shownStep=null;
   art.innerHTML=(picture?.src?`<img class="lesson-card-old" src="${picture.src}" alt="">`:picture?.html?`<span class="lesson-card-old">${picture.html}</span>`:'')+CHECK;shownArt=null;
  },
  hide(){if(this.celebrating)return;card.classList.remove('is-done');card.hidden=true},
  show({goal,text,picture,stepPicture=null}){
   if(this.celebrating)return;
   if(card.classList.contains('is-done')){card.classList.add('snap');card.classList.remove('is-done');void card.offsetWidth;card.classList.remove('snap')}
   card.style.minWidth='';
   card.hidden=!goal;if(card.hidden)return;
   if(title.textContent!==goal)title.textContent=goal;
   if(body.textContent!==text){body.textContent=text;sub.classList.remove('is-new');void sub.offsetWidth;sub.classList.add('is-new')}sub.hidden=!text;
   const key=picture?.src??picture?.html??'';
   if(key!==shownArt){shownArt=key;art.innerHTML=picture?.src?`<img src="${picture.src}" alt="">`:picture?.html??''}
   card.classList.toggle('no-art',!key);
   // auds (Dec 11): a small picture of the thing this step uses, in place of the old diamond.
   const stepKey=stepPicture?.src??stepPicture?.html??'';
   if(stepKey!==shownStep){shownStep=stepKey;stepArt.innerHTML=stepPicture?.src?`<img src="${stepPicture.src}" alt="">`:stepPicture?.html??''}
   stepArt.hidden=!stepKey;stepArt.classList.toggle('is-wide',!!stepPicture?.wide);
   sub.hidden=!text&&!stepKey;
  }
 };
}
