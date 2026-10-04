// This lesson belongs to the shared café and starts with its very first round.
export function startCoffeeLesson(kitchen,round){
 if(round.number===1&&!kitchen.coffeeLesson)kitchen.coffeeLesson={complete:false};
}
export function coffeeLessonPaused(kitchen,customers){
 const lesson=kitchen.coffeeLesson;if(!lesson||lesson.complete)return false;
 if(customers.people[0]?.phase==='walking'||customers.served>0){lesson.complete=true;return false}
 return true;
}
export function coffeeLessonHint(kitchen,{near=null,extraHeld=null}={}){
 if(!kitchen.coffeeLesson||kitchen.coffeeLesson.complete)return null;
 const hint=(target,text,action)=>({target,text:near===target&&action?action:text});
 if(kitchen.held==='coffee')return hint('order-counter','Bring your first coffee to the customer at the serving counter.','Press F to serve your first coffee!');
 if(kitchen.held==='clean')return hint('coffee','Take your clean cup to the coffee machine.','Press F to put your cup in the coffee machine.');
 if(kitchen.held)return hint('counter','Put down what you’re holding to continue making coffee.');
 if(extraHeld==='coffee')return hint('order-counter','Your friend has the coffee. Bring it to the customer to serve!');
 const loose=Object.entries(kitchen.loose??{}).find(([,item])=>item==='coffee'||item==='clean');
 if(loose)return hint(loose[0],`Pick up the ${loose[1]==='coffee'?'coffee':'clean cup'} from the counter to continue.`,`Press F to pick up the ${loose[1]==='coffee'?'coffee':'clean cup'}.`);
 const brew=kitchen.brew??kitchen.brew2;
 if(brew?.manual)return hint('coffee','Go to the coffee machine to prepare your coffee.','Press F to open the coffee machine.');
 if(brew&&brew.remaining<=0)return hint('coffee','Your coffee is ready! Pick it up from the machine.','Press F to pick up your coffee.');
 if(brew)return hint('coffee','Your coffee is brewing. Wait for it to finish.');
 if(extraHeld==='clean')return hint('coffee','Your friend has a cup. Bring it to the coffee machine!');
 return hint('cups','Let’s make your first coffee! Use WASD or the arrow keys to walk to the clean cups.','Press F to pick up a clean cup!');
}
