// Matcha prep is separate from espresso so both stations can hold a drink.
export function prepareMatcha(state,action,amount=0){const m=state.matcha;if(!m)return false;if(action==='pour'&&m.ready&&!m.poured){m.poured=true;return true}if(m.ready)return false;
 if(action==='scoop'&&m.step===0){m.step=1;return true}
 if(action==='water'&&m.step===1){m.step=2;return true}
 if(action==='whisk'&&m.step===2){m.progress=Math.min(1,m.progress+Math.max(0,Math.min(.08,Number(amount)||0)));if(m.progress>=1-1e-9){m.progress=1;m.ready=true;m.step=3}return true}
 return false;
}

export function finishMatcha(state){if(!state.matcha?.poured||state.held)return false;state.held='matcha';state.matcha=null;return true}
