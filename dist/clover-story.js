export const CLOVER_LINES=Object.freeze({
 greeting:'Hey! Heard you’ve opened your café. I’m so excited for you!!!!',
 gift:'To help get your business going, I’m sending you a fridge! It has all the milk and ice you need. A little gift from me to you.',
 welcome:'It looks perfect in your café! You can always grab milk or add ice to a drink at the fridge.',
 friendship:"I have a feeling we're going to become best friends"
});
export function createCloverStory(initialStage){
 if(initialStage==='shop')initialStage='complete';
 if(initialStage==='ingredients')initialStage='welcome';
 if(initialStage==='celebration')initialStage='placement';
 let stage=['greeting','gift','placement','welcome','friendship','complete'].includes(initialStage)?initialStage:'greeting';
 return{
  get stage(){return stage},get text(){return CLOVER_LINES[stage]??''},get complete(){return stage==='complete'},
  next(){if(stage==='greeting')stage='gift';else if(stage==='welcome')stage='friendship';else if(stage==='friendship')stage='complete';return stage},
  acceptGift(result){if(stage!=='gift'||!result?.ok)return false;stage='celebration';return true},
  finishCelebration(){if(stage==='celebration')stage='placement'},
  placed(isPlaced){if(stage!=='placement'||!isPlaced)return false;stage='welcome';return true}
 };
}
export const cloverDogArt=`<svg viewBox="0 0 160 160" role="img" aria-label="Clover, a floppy-eared dog"><circle cx="80" cy="80" r="76" fill="#dce7c7"/><path d="M38 51Q11 29 13 80Q13 111 43 103M122 51Q149 29 147 80Q147 111 117 103" fill="#885b40"/><path d="M35 67Q32 27 80 27T125 67L120 107Q109 138 80 139Q49 138 40 107Z" fill="#dca96c"/><path d="M77 29Q66 50 75 76L92 76Q102 47 87 28" fill="#fff1d3"/><ellipse cx="62" cy="81" rx="6" ry="8" fill="#3d3b31"/><ellipse cx="103" cy="81" rx="6" ry="8" fill="#3d3b31"/><circle cx="60" cy="78" r="2" fill="white"/><circle cx="101" cy="78" r="2" fill="white"/><ellipse cx="81" cy="106" rx="31" ry="23" fill="#fff1d3"/><path d="M70 96Q81 90 92 96Q91 108 81 110Q71 108 70 96Z" fill="#3d3b31"/><g class="clover-mouth"><path d="M72 116Q81 126 91 116" fill="#704730" stroke="#704730" stroke-width="3" stroke-linecap="round"/><path d="M78 122Q81 130 85 122" fill="#e9978a"/></g><path d="M55 136L80 151L107 135" fill="#688757"/><g fill="#557347"><ellipse cx="123" cy="48" rx="7" ry="10" transform="rotate(-35 123 48)"/><ellipse cx="133" cy="48" rx="7" ry="10" transform="rotate(35 133 48)"/><ellipse cx="126" cy="58" rx="9" ry="6"/><path d="m128 58-3 13" stroke="#557347" stroke-width="3"/></g></svg>`;
export const fridgeGiftArt=`<svg viewBox="0 0 240 320" role="img" aria-label="Your new fridge"><ellipse cx="122" cy="301" rx="83" ry="12" fill="#40513b" opacity=".15"/><path d="m46 26 135-9 26 18v248l-24 14-137-12Z" fill="#90a88b"/><path d="m46 26 137 7v264l-137-12Z" fill="#fff7df" stroke="#71866b" stroke-width="4"/><path d="m48 116 133 7" stroke="#a6b399" stroke-width="5"/><path d="M69 68v27m0 65v48" stroke="#b99654" stroke-width="9" stroke-linecap="round"/><path d="m182 34 24-1v247l-24 15" fill="#799273"/><path d="M83 34V19q0-13 16-7l26 19q-2-34 17-25 13 8 4 28" fill="none" stroke="#c77960" stroke-width="10"/><path d="m48 109 135 7M120 31v259" stroke="#cf8469" stroke-width="15"/><path d="m117 118-26 37 28-10 17 12-7-39" fill="#c77960"/></svg>`;
