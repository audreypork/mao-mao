import * as THREE from 'three';
import {applyCanvasFont,fontsReady} from './fonts.js?v=fonts1';

export const CAFE_NAME_LIMIT=20;
// Trim, fold runs of spaces and cap the length so the name always fits on the sign.
export function cleanCafeName(value){
 return String(value??'').replace(/\s+/g,' ').trimStart().slice(0,CAFE_NAME_LIMIT);
}
export function validCafeName(value){return typeof value==='string'&&cleanCafeName(value).trim().length>0}

// The same palette and lighting as the café kitchen (see game.js `M` and its lights).
const COLORS={wood:'#bc794d',woodDark:'#79513b',trim:'#bf885d',brass:'#cba66a',cream:'#ffefcf'};

function createSign(host){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true});
 renderer.setPixelRatio(Math.min(devicePixelRatio,2));
 renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.25;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;
 host.append(renderer.domElement);
 const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(26,2,.1,50);
 camera.position.set(0,.15,9.4);camera.lookAt(0,.1,0);
 scene.add(new THREE.HemisphereLight('#fff5da','#9d7960',2.4));
 const sun=new THREE.DirectionalLight('#fff2cf',3.2);sun.position.set(-3,6,7);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.radius=6;sun.shadow.normalBias=.03;
 Object.assign(sun.shadow.camera,{left:-4,right:4,top:3,bottom:-3,near:.1,far:20});scene.add(sun);
 const fill=new THREE.DirectionalLight('#d5e5dc',1.2);fill.position.set(5,2,4);scene.add(fill);
 const mats={};const mat=(name,roughness=.8,metalness=0)=>mats[name]??=new THREE.MeshStandardMaterial({color:COLORS[name],roughness,metalness});
 const add=(geometry,material,x=0,y=0,z=0,parent=sign)=>{const mesh=new THREE.Mesh(geometry,material);mesh.position.set(x,y,z);mesh.castShadow=mesh.receiveShadow=true;parent.add(mesh);return mesh};
 const rounded=(w,h,r,depth,bevel)=>{const s=new THREE.Shape(),x=-w/2,y=-h/2;
  s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);
  const g=new THREE.ExtrudeGeometry(s,{depth,bevelEnabled:true,bevelThickness:bevel,bevelSize:bevel,bevelSegments:4,curveSegments:10});g.translate(0,0,-depth/2);return g};

 // A wooden beam the sign hangs from, with brass end caps.
 const beam=add(new THREE.CylinderGeometry(.09,.09,5.2,20),mat('woodDark'),0,1.62,-.05,scene);beam.rotation.z=Math.PI/2;
 for(const x of [-2.62,2.62]){const cap=add(new THREE.SphereGeometry(.13,20,14),mat('brass',.3,.65),x,1.62,-.05,scene)}
 const sign=new THREE.Group();sign.position.set(0,1.62,0);scene.add(sign);
 // Brass chains from the beam to two eye hooks.
 for(const x of [-1.55,1.55]){
  for(let i=0;i<4;i++){const link=add(new THREE.TorusGeometry(.09,.03,10,20),mat('brass',.3,.65),x,-.1-i*.14,0);link.scale.y=1.35;if(i%2)link.rotation.y=Math.PI/2}
 }
 // Board: a chunky rounded frame with a softer inset face and two plank seams.
 add(rounded(4.5,1.75,.32,.16,.07),mat('woodDark'),0,-1.6,0);
 add(rounded(4.18,1.43,.22,.08,.05),mat('wood'),0,-1.6,.12);
 for(const y of [-1.18,-2.02]){const seam=add(new THREE.BoxGeometry(4.05,.025,.02),mat('trim'),0,y,.21)}
 for(const x of [-1.86,1.86])for(const y of [-1.04,-2.16])add(new THREE.SphereGeometry(.045,12,8),mat('brass',.3,.65),x,y,.2);

 // The café name is painted onto the board from a canvas.
 const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=320;
 const ctx=canvas.getContext('2d'),texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=4;
 const paint=new THREE.Mesh(new THREE.PlaneGeometry(4,1.25),new THREE.MeshStandardMaterial({map:texture,transparent:true,roughness:.9,depthWrite:false}));
 paint.position.set(0,-1.6,.225);sign.add(paint);
 function draw(text,{placeholder='',caret=false}={}){
  ctx.clearRect(0,0,canvas.width,canvas.height);
  const shown=text||placeholder;let px=150;applyCanvasFont(ctx,'heading',px);
  while(px>64&&ctx.measureText(shown||' ').width>canvas.width-90){px-=4;applyCanvasFont(ctx,'heading',px)}
  ctx.textAlign='center';ctx.textBaseline='middle';
  const y=canvas.height/2+px*.06;
  if(text){ctx.fillStyle='#fff3dc66';ctx.fillText(text,canvas.width/2,y+4);ctx.fillStyle='#4e2f1f';ctx.fillText(text,canvas.width/2,y)}
  else{ctx.fillStyle='#79513b66';ctx.fillText(placeholder,canvas.width/2,y)}
  if(caret){const w=text?ctx.measureText(text).width:0;ctx.fillStyle='#4e2f1f';ctx.fillRect(canvas.width/2+w/2+8,y-px*.42,8,px*.8)}
  texture.needsUpdate=true;
 }
 let frame=0,start=performance.now(),size='',nudgeAt=-1;
 function render(now){
  const width=host.clientWidth,height=host.clientHeight,key=width+'x'+height;
  if(key!==size&&width&&height){size=key;renderer.setSize(width,height,false);camera.aspect=width/height;camera.updateProjectionMatrix()}
  const t=(now-start)/1000;
  // A gentle sway, as if the sign has just been hung.
  sign.rotation.z=reduced?0:Math.sin(t*1.4)*.018*Math.max(.35,Math.exp(-t*.35));
  sign.rotation.x=reduced?0:Math.sin(t*1.1+.6)*.03;
  // A quick wiggle when Start is pressed before the sign has a name.
  const n=nudgeAt<0?1:(now-nudgeAt)/600;if(n<1)sign.rotation.z+=Math.sin(n*Math.PI*6)*.06*(1-n);
  renderer.render(scene,camera);frame=requestAnimationFrame(render);
 }
 frame=requestAnimationFrame(render);
 return{draw,nudge(){nudgeAt=performance.now()},dispose(){cancelAnimationFrame(frame);renderer.dispose();texture.dispose();for(const m of Object.values(mats))m.dispose();renderer.domElement.remove()}};
}

export function createCafeNaming(){
 const dialog=document.createElement('dialog');dialog.className='cafe-naming';dialog.setAttribute('aria-labelledby','cafe-naming-title');
 dialog.innerHTML='<h2 id="cafe-naming-title">Name your café</h2><label class="cafe-naming-sign"><span class="sr-only">Café name</span><div class="cafe-naming-scene" aria-hidden="true"></div><input type="text" autocomplete="off" spellcheck="false" maxlength="'+CAFE_NAME_LIMIT+'"></label><button type="button" class="cafe-naming-start">Start</button>';
 const input=dialog.querySelector('input'),start=dialog.querySelector('.cafe-naming-start'),host=dialog.querySelector('.cafe-naming-scene');
 dialog.addEventListener('keydown',event=>event.stopPropagation());
 dialog.addEventListener('cancel',event=>event.preventDefault());
 return{
  get active(){return dialog.open},
  open(initial=''){
   return new Promise(resolve=>{
    document.body.append(dialog);dialog.showModal();
    let sign=null,blink=0;
    try{sign=createSign(host)}catch(error){console.warn('3D sign unavailable',error);dialog.classList.add('no-3d')}
    const refresh=()=>{const value=cleanCafeName(input.value);if(value!==input.value)input.value=value;start.classList.toggle('is-waiting',!validCafeName(value));sign?.draw(value,{placeholder:'Type a name',caret:document.activeElement===input&&blink%2===0})};
    input.value=cleanCafeName(initial);
    const timer=setInterval(()=>{blink++;refresh()},530);
    input.oninput=()=>{blink=0;refresh()};input.onfocus=refresh;
    // The sign is the only thing to type into, so typing always goes to it, wherever the player clicked.
    input.onblur=()=>{refresh();requestAnimationFrame(()=>{if(dialog.open&&document.activeElement!==start)input.focus({preventScroll:true})})};
    dialog.onpointerup=()=>{if(dialog.open&&document.activeElement!==input)input.focus({preventScroll:true})};
    fontsReady.then(refresh);refresh();input.focus();
    const finish=()=>{if(!validCafeName(input.value)){sign?.nudge();input.focus({preventScroll:true});return}const name=cleanCafeName(input.value).trim();clearInterval(timer);sign?.dispose();dialog.close();dialog.remove();resolve(name)};
    start.onclick=finish;
    // preventDefault stops this Enter from also pressing the next screen's focused button.
    input.onkeydown=event=>{if(event.key==='Enter'){event.preventDefault();finish()}};
   });
  }
 };
}
