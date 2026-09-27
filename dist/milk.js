// Milk preparation is stored separately so leaving the station preserves your work.
export function freshMilk(){return{type:'regular',amount:0,temperature:20,texture:0,steamed:false,poured:0}}
export function milkState(state){return state.milk??=(freshMilk())}
export function milkStep(state){const milk=milkState(state);return milk.steamed?'pour':milk.amount>=1?'steam':'fill'}
export function canSteam(state){return !state.brew||(!state.brew.manual&&state.brew.remaining<=0)}
export function canPourMilk(state){return !!state.brew&&!state.brew.manual&&state.brew.remaining<=0&&state.brew.drink!=='latte'}
export function prepareMilk(state,dt,{filling=false,steaming=false,depth=.5,pouring=false}={}){
 const milk=milkState(state);dt=Math.max(0,Math.min(.1,dt));const step=milkStep(state);
 if(step==='fill'&&filling&&state.milkSupply)milk.amount=Math.min(1,milk.amount+dt*.7);
 if(step==='steam'&&steaming&&canSteam(state)){
  milk.temperature=Math.min(85,milk.temperature+dt*9);
  if(depth>=.25&&depth<=.75)milk.texture=Math.min(1,milk.texture+dt*.32);
  if(milk.temperature>=60&&milk.temperature<=70&&milk.texture>=.85)milk.steamed=true;
  else if(milk.temperature>=80){state.milk=freshMilk();return'scalded'}
 }
 if(step==='pour'&&pouring&&canPourMilk(state)){
  milk.poured=Math.min(1,milk.poured+dt*.8);
  if(milk.poured>=1){state.brew.drink='latte';state.milk=freshMilk();return'done'}
 }
 return null;
}
