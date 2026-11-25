import {coldMilkTarget,milkCoffeeTarget,chooseMilkPreparation} from './milk.js';
import {finishGuidance} from './station-guidance.js';
export function createMilkChoice({state,refresh,clearInput,focusGame}){
 const root=document.createElement('dialog');root.className='milk-choice';
 root.setAttribute('aria-labelledby','milkChoiceTitle');
 root.innerHTML='<h2 id="milkChoiceTitle">Add milk</h2><p>Pour cold milk for an iced latte, or steam it for a hot latte.</p><div><button type="button" data-mode="cold">Pour cold milk</button><button type="button" data-mode="steam">Steam milk</button></div><button type="button" class="milk-choice-back">Back to café</button>';
 document.body.append(root);
 function close(){if(!root.open)return;root.close();clearInput();refresh();focusGame()}
 for(const button of root.querySelectorAll('[data-mode]'))button.onclick=()=>{if(chooseMilkPreparation(state,button.dataset.mode)){finishGuidance('context-v1-milk');close()}};
 root.querySelector('.milk-choice-back').onclick=close;
 root.addEventListener('cancel',event=>{event.preventDefault();close()});
 return{get active(){return root.open},close,open(){clearInput();root.querySelector('[data-mode="cold"]').disabled=!coldMilkTarget(state);root.querySelector('[data-mode="steam"]').disabled=!milkCoffeeTarget(state);root.showModal()}};
}
