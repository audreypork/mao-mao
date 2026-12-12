// Time of day for the café scene (auds, Dec 12): a finished shift turns the café to sunset,
// and pressing Start dips quickly into night before the next shift opens in daylight.
export const DAYLIGHT_PRESETS=Object.freeze({
 day:{background:'#e6d3ba',sky:'#fff5da',ground:'#9d7960',hemi:2.4,sun:'#fff2cf',sunPower:4,sunPos:[3,9.73,7],fill:'#d5e5dc',fillPower:1.2,exposure:1.35,lamp:0,windowTint:'#ffffff',groundTint:'#e6d3ba'},
 sunset:{background:'#ead2b8',sky:'#ffe2c2',ground:'#a08078',hemi:2.5,sun:'#ffc590',sunPower:4.3,sunPos:[-11,5,5],fill:'#cdb6d2',fillPower:1.2,exposure:1.4,lamp:1,windowTint:'#ffd2b4',groundTint:'#e6cdb4'},
 // Sunrise in the east (right): long shadows to the left that shorten as the sun climbs.
 dawn:{background:'#e9d6c4',sky:'#ffe6d0',ground:'#9a7f80',hemi:2.1,sun:'#ffd3a8',sunPower:3.8,sunPos:[12,3.2,6],fill:'#c8c8e0',fillPower:1.1,exposure:1.3,lamp:.5,windowTint:'#ffdcc6',groundTint:'#e3d0c0'},
 night:{background:'#161c36',sky:'#7c8bd0',ground:'#2a2438',hemi:.8,sun:'#9fb0ff',sunPower:.9,sunPos:[0,12,2],fill:'#5c6cb0',fillPower:.4,exposure:1.0,lamp:7,windowTint:'#262d5c',groundTint:'#55526e'}
});
// Snappy: sunset settles behind the shift summary; Start goes dark in under a second, then morning comes up.
export const DAYLIGHT_TIMING=Object.freeze({sunset:2200,toNight:750,hold:150,toDawn:450,toDay:1000});

const ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
const lerp=(a,b,t)=>t>=1?b:a+(b-a)*t;
function hex(c){const n=parseInt(c.slice(1),16);return[(n>>16)&255,(n>>8)&255,n&255]}
function mixColor(a,b,t){const x=hex(a),y=hex(b);return '#'+x.map((v,i)=>Math.round(lerp(v,y[i],t)).toString(16).padStart(2,'0')).join('')}
export function mixDaylight(a,b,t){
 t=Math.max(0,Math.min(1,t));const out={};
 for(const key of Object.keys(a)){const from=a[key],to=b[key];out[key]=typeof from==='number'?lerp(from,to,t):Array.isArray(from)?from.map((v,i)=>lerp(v,to[i],t)):mixColor(from,to,t)}
 return out;
}
// During a shift the sun crosses the sky (shadows sweep from right to left) and the light
// warms and dims a little, so the shift's end sunset feels like the end of the afternoon (auds, Dec 12).
export const SHIFT_DIMMING=.25;
export function sunPath(t){t=Math.max(0,Math.min(1,t));return[lerp(3,-11,t),5+5.5*Math.sin(Math.PI*(.33+.67*t)),lerp(7,5,t)]}
export function shiftDaylight(progress){
 progress=Math.max(0,Math.min(1,progress));
 const p=mixDaylight(DAYLIGHT_PRESETS.day,DAYLIGHT_PRESETS.sunset,SHIFT_DIMMING*Math.pow(progress,1.4));
 return{...p,sunPos:sunPath(progress*.8),lamp:0};
}
// Between shifts the café sits at sunset once at least one shift is done; the very first setup is daytime.
export function restingDaylight(phase,shiftsDone){return phase!=='playing'&&shiftsDone>0?'sunset':'day'}

export function createDaylight({THREE,scene,renderer,hemi,sun,fill,lampAt,now=()=>performance.now()}){
 const lamp=new THREE.PointLight('#ffc27a',0,14,1.6);lamp.position.set(...(lampAt??[0,3.2,0]));scene.add(lamp);
 let current={...DAYLIGHT_PRESETS.day},mode='day',tween=null;const queue=[],tinted=[],grounds=[];
 function apply(p){scene.background.set(p.background);scene.fog?.color.set(p.background);hemi.color.set(p.sky);hemi.groundColor.set(p.ground);hemi.intensity=p.hemi;sun.color.set(p.sun);sun.intensity=p.sunPower;sun.position.set(...p.sunPos);fill.color.set(p.fill);fill.intensity=p.fillPower;renderer.toneMappingExposure=p.exposure;lamp.intensity=p.lamp;lamp.visible=p.lamp>.01;for(const m of tinted)m.color.set(p.windowTint);for(const m of grounds)m.color.set(p.groundTint)}
 function set(name){tween=null;queue.length=0;mode=name;current={...DAYLIGHT_PRESETS[name]};apply(current)}
 function go(name,ms,delay=0){return new Promise(resolve=>{queue.push({name,ms,delay,resolve});if(!tween)next()})}
 function next(){const step=queue.shift();if(!step){tween=null;return}tween={...step,from:current,start:now()+step.delay}}
 function update(){
  if(!tween)return false;const t=(now()-tween.start)/tween.ms;if(t<0)return true;
  current=mixDaylight(tween.from,DAYLIGHT_PRESETS[tween.name],ease(Math.min(1,t)));apply(current);
  if(t>=1){mode=tween.name;const done=tween.resolve;next();done()}
  return true;
 }
 apply(current);
 return{
  get mode(){return mode},
  get animating(){return !!tween},
  // Where the light is heading (the mode it will settle on).
  get target(){return queue.at(-1)?.name??tween?.name??mode},
  set,update,
  // Follow the shift clock while nothing else is animating (0 = shift start, 1 = shift end).
  follow(progress){if(tween||mode!=='day')return;current=shiftDaylight(progress);apply(current)},
  // Unlit things (the sky behind the window) get tinted instead of lit.
  // The big backdrop floor outside the café shifts colour with the sky.
  ground(material){grounds.push(material);material.color.set(current.groundTint)},
  tint(material){tinted.push(material);material.color.set(current.windowTint)},
  toSunset:()=>mode==='sunset'&&!tween?Promise.resolve():go('sunset',DAYLIGHT_TIMING.sunset),
  toNight:()=>go('night',DAYLIGHT_TIMING.toNight),
  toDay:()=>{go('dawn',DAYLIGHT_TIMING.toDawn,DAYLIGHT_TIMING.hold);return go('day',DAYLIGHT_TIMING.toDay)},
 };
}
