// The lesson's step card under the cash bar: a goal heading, the current step and a small picture of
// the thing to use. Pictures come from the game's own shop portraits and order-card drink art.
export function lessonGoal(kitchen){
 const coffee=kitchen.coffeeLesson;
 if(coffee&&!coffee.complete)return coffee.washing?'Clean up!':'Make a coffee!';
 if(kitchen.iceLesson?.started&&!kitchen.iceLesson.complete)return 'Make it iced!';
 if(kitchen.milkLesson&&!kitchen.milkLesson.complete)return 'Make a milk coffee!';
 return '';
}

export function createLessonCard(){
 const card=document.createElement('div');card.className='lesson-card';card.setAttribute('role','status');card.setAttribute('aria-live','polite');card.hidden=true;
 card.innerHTML='<span class="lesson-card-art" aria-hidden="true"></span><span class="lesson-card-text"><strong></strong><span></span></span>';
 document.body.append(card);
 const art=card.querySelector('.lesson-card-art'),title=card.querySelector('strong'),body=card.querySelector('.lesson-card-text>span');
 let shownArt=null;
 return{
  hide(){card.hidden=true},
  show({goal,text,picture}){
   card.hidden=!text;if(card.hidden)return;
   if(title.textContent!==goal)title.textContent=goal;title.hidden=!goal;
   if(body.textContent!==text)body.textContent=text;
   const key=picture?.src??picture?.html??'';
   if(key!==shownArt){shownArt=key;art.innerHTML=picture?.src?`<img src="${picture.src}" alt="">`:picture?.html??''}
   card.classList.toggle('no-art',!key);
  }
 };
}
