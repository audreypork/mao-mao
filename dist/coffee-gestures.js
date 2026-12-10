export function dropMatches(point,target,start,radius=65){return Math.hypot(point.x-target.x,point.y-target.y)<=radius&&Math.hypot(point.x-start.x,point.y-start.y)>=12}
export function lockProgress(startX,currentX,width){return Math.max(0,Math.min(1,(currentX-startX)/Math.max(40,Math.min(100,width*.10))))}
// Coffee mini game: grind, tamp and pull are each a hold-and-release.
// A beat's level is how long it was held over its sweet-spot time, so 1 is the sweet spot.
export const BEATS={grind:{seconds:1.3,window:.13},tamp:{seconds:.85,window:.15},pull:{seconds:1.7,window:.11}};
// Held this far past the sweet spot, the beat lets go by itself.
export const BEAT_LIMIT=1.4;
// A quick tap is not a beat: it just reminds you to hold.
export const BEAT_MIN=.18;
export const beatLevel=(beat,seconds)=>Math.min(BEAT_LIMIT,Math.max(0,seconds)/BEATS[beat].seconds);
export const inSweetSpot=(beat,level)=>Math.abs(level-1)<=BEATS[beat].window;
export function beatResult(beat,level){if(inSweetSpot(beat,level))return 'perfect';if(Math.abs(level-1)<=.3)return 'good';return level<1?'light':'heavy'}
// Every beat in its sweet spot pours a perfect shot; you can never fail a coffee.
export function shotQuality(results=[]){return results.length===3&&results.every(r=>r==='perfect')?'perfect':results.every(r=>r==='perfect'||r==='good')?'good':'ok'}
const WORDS={grind:{light:'Bit light',heavy:'Bit much'},tamp:{light:'Bit soft',heavy:'Bit hard'},pull:{light:'Bit short',heavy:'Bit long'}};
export function beatWord(beat,result){return result==='perfect'?'Perfect!':result==='good'?'Nice':WORDS[beat][result]}
