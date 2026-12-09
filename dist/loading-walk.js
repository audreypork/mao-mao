// Loading screen: the barista cat walks across the garden stepping stones while the café loads,
// then turns to the player and waves. Uses the game's own cat rig and wave emote; nothing here touches the kitchen.
import * as THREE from 'three';
import {createCatBarista} from './character-art.js?v=cat-customiser6';
import {createEmotes} from './emotes.js?v=flop-fix2';

export function createLoadingWalk(host,stones,{reducedMotion=false}={}){
 const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});
 renderer.setPixelRatio(Math.min(devicePixelRatio,2));
 renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;
 host.append(renderer.domElement);
 const scene=new THREE.Scene();
 scene.add(new THREE.HemisphereLight('#fff6df','#8f9f70',2.2));
 const sun=new THREE.DirectionalLight('#fff0cf',3.4);sun.position.set(-6,10,7);scene.add(sun);
 // One world unit = one CSS pixel, so the cat can stand exactly on the DOM stones.
 const camera=new THREE.OrthographicCamera(-1,1,1,-1,-1000,1000);camera.position.z=500;
 const cat=createCatBarista();scene.add(cat.model);cat.setExpression('relaxed');
 const emotes=createEmotes(cat);
 let width=1,height=1,left=0,right=1,ground=0,size=150;
 function measure(){
  width=host.clientWidth||innerWidth;height=host.clientHeight||innerHeight;
  renderer.setSize(width,height,false);
  Object.assign(camera,{left:-width/2,right:width/2,top:height/2,bottom:-height/2});camera.updateProjectionMatrix();
  const box=host.getBoundingClientRect(),first=stones[0]?.getBoundingClientRect(),last=stones.at(-1)?.getBoundingClientRect();
  if(first&&last&&first.width){left=first.left+first.width/2-box.left;right=last.left+last.width/2-box.left;ground=first.top+first.height*.62-box.top}
  else{left=width*.15;right=width*.85;ground=height*.8}
  size=Math.max(110,Math.min(170,height*.17));cat.model.scale.setScalar(size);
 }
 measure();addEventListener('resize',measure);

 // Progress is estimated: it creeps toward 90% while the game downloads, then runs to the end once it is ready.
 const started=performance.now();
 let shown=0,finished=false,arrivedAt=0,onArrive=null,frame=0,last=performance.now(),walkPhase=0;
 const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
 function target(){return finished?1:.9*(1-Math.exp(-(performance.now()-started)/2600))}
 function pose(dt){
  const goal=target(),before=shown;
  // Never faster than a brisk walk, so the cat never teleports.
  shown=Math.min(goal,shown+dt*(finished?.55:.3));
  const moving=shown-before>dt*.02;
  if(moving)walkPhase+=dt*11;
  const gait=moving?Math.sin(walkPhase):0;
  const x=left+(right-left)*shown;
  cat.model.position.set(x-width/2,height/2-ground+Math.abs(gait)*.03*size,0);
  stones.forEach((stone,i)=>stone.classList.toggle('is-on',x>=left+(right-left)*i/Math.max(1,stones.length-1)-4));
  if(finished&&shown>=1){
   if(!arrivedAt){arrivedAt=performance.now();emotes.start('cheer')}
   const turn=smooth((performance.now()-arrivedAt)/350);
   cat.model.rotation.y=1.15+(.3-1.15)*turn;
   if(!emotes.update(dt))cat.setExpression('happy');
   if(onArrive&&turn>=1){const done=onArrive;onArrive=null;done()}
  }else{
   cat.model.rotation.y=1.15;
   cat.limbs.leftLeg.rotation.x=gait*.55;cat.limbs.rightLeg.rotation.x=-gait*.55;
   cat.limbs.leftArm.rotation.x=-gait*.35;cat.limbs.rightArm.rotation.x=gait*.35;
   cat.tail.rotation.y=Math.sin(walkPhase*.5)*.25;
  }
  cat.update(dt);
 }
 function loop(now){const dt=Math.min(.05,(now-last)/1000);last=now;if(!document.hidden){pose(dt);renderer.render(scene,camera)}frame=requestAnimationFrame(loop)}
 if(reducedMotion){shown=.5;pose(0);renderer.render(scene,camera)}else frame=requestAnimationFrame(loop);
 return{
  // Resolves once the cat has reached the last stone and turned to wave.
  finish(){finished=true;if(reducedMotion){shown=1;arrivedAt=1;pose(0);cat.model.rotation.y=.3;cat.setExpression('happy');renderer.render(scene,camera);return Promise.resolve()}
   return new Promise(resolve=>{if(arrivedAt&&!onArrive)resolve();else onArrive=resolve})},
  dispose(){cancelAnimationFrame(frame);removeEventListener('resize',measure);renderer.dispose();renderer.domElement.remove()}
 };
}
