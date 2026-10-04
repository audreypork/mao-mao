// Stored with the kitchen so the first milk lesson is shared by both players.
export function firstMilkOrder(kitchen){
 if((kitchen.groceryMilk??0)<1||kitchen.milkLesson?.complete)return false;
 kitchen.milkLesson??={complete:false,coffeeReady:false};
 return true;
}
export function milkLessonHint(kitchen){
 const lesson=kitchen.milkLesson;if(!lesson||lesson.complete)return null;
 const brews=[kitchen.brew,kitchen.brew2].filter(Boolean);
 if((kitchen.milk?.amount??0)>0||brews.some(brew=>brew.drink==='latte')||kitchen.held==='latte'){
  lesson.complete=true;return null;
 }
 if(brews.some(brew=>!brew.manual&&brew.remaining<=0)||kitchen.held==='coffee'||Object.values(kitchen.loose??{}).includes('coffee'))lesson.coffeeReady=true;
 if(kitchen.held==='milk')return{target:'coffee',text:'Drop the milk on the coffee machine · F'};
 if(!lesson.coffeeReady)return null;
 if(kitchen.held==='coffee')return{target:'coffee',text:'Put the coffee back on the machine · F'};
 if(kitchen.held)return null;
 if((kitchen.groceryMilk??0)>0)return{target:'fridge',text:'Open the fridge · F'};
 return null;
}
