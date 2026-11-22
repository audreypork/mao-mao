import * as THREE from 'three';
import {createCatBarista} from './character-art.js?v=merged-perf2';

// A self-contained miniature: none of these rooms change the playable kitchen.
export function createOpeningVillage(host){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true});
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
 renderer.outputColorSpace=THREE.SRGBColorSpace;
 renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.35;
 host.append(renderer.domElement);
 const scene=new THREE.Scene(),camera=new THREE.OrthographicCamera(-12,12,8,-8,.1,100);
 camera.position.set(15,19,23);camera.lookAt(0,.9,0);
 scene.add(new THREE.HemisphereLight('#fff4dc','#a08168',3));
 const sun=new THREE.DirectionalLight('#fff1d3',4);sun.position.set(-5,12,8);scene.add(sun);
 const materials=new Map();
 function mat(color){if(!materials.has(color))materials.set(color,new THREE.MeshStandardMaterial({color,roughness:.85}));return materials.get(color)}
 function box(parent,x,y,z,w,h,d,color){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(color));m.position.set(x,y,z);parent.add(m);return m}
 function cylinder(parent,x,y,z,r,h,color){const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,24),mat(color));m.position.set(x,y,z);parent.add(m);return m}
 function plant(parent,x,z){cylinder(parent,x,.32,z,.22,.4,'#b77255');for(let i=0;i<5;i++){const leaf=new THREE.Mesh(new THREE.SphereGeometry(1,12,8),mat('#6e8b62'));leaf.scale.set(.13,.4,.15);leaf.position.set(x+Math.sin(i*2)*.18,.75,z+Math.cos(i*2)*.18);leaf.rotation.z=Math.sin(i*2)*.55;parent.add(leaf)}}
 function sign(parent,text,x,y,z){const canvas=document.createElement('canvas');canvas.width=512;canvas.height=96;const ctx=canvas.getContext('2d');ctx.fillStyle='#f6ead3';ctx.fillRect(0,0,512,96);ctx.fillStyle='#73533e';ctx.font='500 44px Georgia';ctx.textAlign='center';ctx.fillText(text,256,62);const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;const m=new THREE.Mesh(new THREE.PlaneGeometry(2.9,.54),new THREE.MeshBasicMaterial({map:texture}));m.position.set(x,y,z);parent.add(m)}
 const rooms=[];
 function room(x,z,color,title){const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);rooms.push(g);
  box(g,0,-.19,0,5.8,.38,5.8,'#bc8c65');
  for(let a=0;a<6;a++)for(let b=0;b<6;b++)box(g,(a-2.5)*.95,.025,(b-2.5)*.95,.94,.05,.94,(a+b)%2?color:'#f5e8cd');
  box(g,0,1.12,-2.85,5.8,2.24,.13,'#e7c9a2');box(g,0,2.27,-2.85,5.9,.12,.2,'#bb8863');
  // Side walls have a generous doorway along the cats' route.
  for(const zz of [-2.35,2.35])box(g,-2.85,.65,zz,.13,1.3,1,'#e7c9a2');
  sign(g,title,0,1.75,-2.76);plant(g,2.3,2.25);return g;
 }
 const kitchen=room(0,0,'#dfc49e','THE KITCHEN');
 for(const x of [-1.8,-.6,.6,1.8]){box(kitchen,x,.55,-1.9,1.14,1.05,1.1,'#6f8973');box(kitchen,x,1.12,-1.9,1.24,.14,1.2,'#f5e6c9');box(kitchen,x,.64,-1.32,.35,.06,.04,'#d6b373')}
 box(kitchen,-1.6,1.5,-1.95,1,.65,.7,'#984e40');box(kitchen,-1.6,1.42,-1.56,.8,.28,.04,'#38483e');
 for(const x of [-1.85,-1.4]){cylinder(kitchen,x,1.24,-1.46,.11,.17,'#fff3d5')}
 box(kitchen,.5,1.2,-1.9,.85,.05,.65,'#9daaa0');box(kitchen,.5,1.47,-2.17,.07,.5,.07,'#c7b88c');
 const cold=room(6,0,'#c4d7c9','THE FRIDGE ROOM');
 for(const x of [-1.65,0]){box(cold,x,1.12,-1.9,1.3,2.2,1.15,'#90aa99');box(cold,x,1.63,-1.3,1.2,.9,.06,'#bfd0b8');box(cold,x,.57,-1.3,1.2,1.1,.06,'#bfd0b8');box(cold,x+.4,1.5,-1.23,.07,.4,.08,'#e9d9ad');box(cold,x+.4,.8,-1.23,.07,.4,.08,'#e9d9ad')}
 box(cold,1.7,.55,-1.9,1.1,1.1,1.1,'#b98b60');
 for(let i=0;i<3;i++){box(cold,1.4+i*.3,1.33,-1.9,.23,.4,.25,'#f4eed6');box(cold,1.4+i*.3,1.55,-1.9,.23,.07,.25,'#7b9c81')}
 const dining=room(-6,0,'#d9b49b','THE DINING ROOM');
 for(const x of [-1.45,1.4]){cylinder(dining,x,.65,-.65,.11,1.2,'#80634a');cylinder(dining,x,1.22,-.65,.82,.15,'#bc8a5d');cylinder(dining,x,1.37,-.65,.12,.2,'#f4ebd5');for(const z of [-1.8,.55]){box(dining,x,.55,z,.65,.15,.65,'#8c9b72');for(const dx of [-.23,.23])box(dining,x+dx,.27,z,.06,.5,.5,'#8c7050');box(dining,x,1,z+(z<0?-.3:.3),.65,.8,.08,'#8c9b72')}}
 // Six more room types make the café feel like a growing little world.
 const bakery=room(0,-6,'#e3bd9b','THE BAKERY');
 box(bakery,-1.5,.65,-1.8,1.7,1.3,1.2,'#b57d61');box(bakery,-1.5,.7,-1.16,1.25,.7,.06,'#534b43');
 box(bakery,1,.55,-1.6,2,1.1,1.2,'#c69b74');box(bakery,1,1.15,-1.6,2.1,.14,1.3,'#f0dfbf');
 for(let i=0;i<4;i++){const loaf=cylinder(bakery,.4+i*.4,1.32,-1.6,.17,.22,'#c78d47');loaf.scale.z=1.5}
 const pantry=room(6,-6,'#d4c4a2','THE PANTRY');
 for(const x of [-1.5,1.2]){for(const y of [.3,1,1.7]){box(pantry,x,y,-1.9,1.7,.12,.8,'#ad835c');for(let j=0;j<3;j++){cylinder(pantry,x-.5+j*.5,y+.24,-1.9,.15,.35,['#b87856','#98a375','#d4b16a'][j]);cylinder(pantry,x-.5+j*.5,y+.43,-1.9,.16,.05,'#ede0bd')}}for(const dx of [-.8,.8])box(pantry,x+dx,.95,-1.9,.09,1.9,.8,'#ad835c')}
 const tea=room(-6,-6,'#bdc9a3','THE MATCHA ROOM');
 box(tea,0,.55,-1.8,4.4,1.1,1.2,'#82966c');box(tea,0,1.15,-1.8,4.5,.15,1.3,'#eee2be');
 for(const x of [-1.5,-.5,.5,1.5]){cylinder(tea,x,1.33,-1.65,.22,.25,'#ded6b0');cylinder(tea,x,1.47,-1.65,.18,.02,'#7e9a56')}
 const garden=room(0,6,'#b5c49c','THE GREENHOUSE');
 for(const x of [-1.7,0,1.7]){box(garden,x,.25,-1.3,1.1,.5,1.8,'#b18b62');for(const z of [-1.7,-.9])plant(garden,x,z)}
 const lounge=room(6,6,'#d5b4ad','THE CAT LOUNGE');
 box(lounge,0,.48,-1.4,3.6,.65,1.2,'#b68776');box(lounge,0,1,-1.95,3.6,1.2,.3,'#b68776');
 for(const x of [-1.7,1.7])box(lounge,x,.8,-1.4,.3,.7,1.3,'#b68776');
 for(const x of [-.95,0,.95])box(lounge,x,.85,-1.35,.84,.15,.8,'#dbc2ab');
 cylinder(lounge,0,.52,.1,.6,.15,'#b99570');cylinder(lounge,0,.24,.1,.12,.5,'#b99570');
 const library=room(-6,6,'#c3bdcc','THE READING ROOM');
 for(const y of [.3,1,1.7]){box(library,0,y,-2,4.2,.12,.65,'#ab8665');for(let j=0;j<12;j++)box(library,-1.85+j*.33,y+.28,-2,.22,.42+(j%3)*.05,.4,['#8e9c81','#be9577','#9d9baa','#d0ba86'][j%4])}
 for(const x of [-2,2])box(library,x,.95,-2,.12,1.9,.7,'#ab8665');
 cylinder(library,-1.1,.4,-.2,.55,.55,'#aca0af');cylinder(library,1.1,.4,-.2,.55,.55,'#aca0af');
 const cats=Array.from({length:3},(_,i)=>{const rig=createCatBarista();rig.model.scale.setScalar(.78);rig.setExpression('happy');if(i===1)rig.setFurColors(['#d7d1c4','#9b968c','#f4ead5']);if(i===2)rig.setFurColors(['#715649','#493d36','#dac5a1']);rig.setApronColor(['#b57053','#7e9775','#7894a0'][i]);scene.add(rig.model);return rig});
 const start=performance.now();let frame,disposed=false;
 function resize(){const w=host.clientWidth,h=host.clientHeight;renderer.setSize(w,h,false);const aspect=w/h;const halfWidth=Math.max(13,10.5*aspect);camera.left=-halfWidth;camera.right=halfWidth;camera.top=halfWidth/aspect;camera.bottom=-halfWidth/aspect;camera.updateProjectionMatrix()}
 const observer=new ResizeObserver(resize);observer.observe(host);resize();
 function tick(now){if(disposed)return;const t=(now-start)/1000;
  rooms.forEach((g,i)=>{const p=Math.max(0,Math.min(1,(t-i*.28)/.35));g.visible=reduced||p>0;g.position.y=reduced?0:-2*(1-p)**3;g.scale.setScalar(reduced?1:Math.max(.001,1-(1-p)**3))});
  cats.forEach((rig,i)=>{
   // Each row gets a runner once its first room has landed. The route expands
   // only after adjoining floors arrive, so cats never run across empty space.
   const rowStart=i*3*.28,localTime=t-rowStart;
   rig.model.visible=reduced||localTime>=.35;
   const extent=localTime<.63?1.8:7.6,left=localTime<.91?-1.8:-7.6;
   const span=extent-left,travel=(Math.max(0,localTime)*3.2+i*2)%(span*2),forward=travel<span;
   rig.model.position.set(reduced?[-1,5,-5][i]:left+(forward?travel:2*span-travel),.08+(reduced?0:Math.abs(Math.sin(t*12+i))*.065),[0,-6,6][i]+1.35);
   rig.model.rotation.y=forward?Math.PI/2:-Math.PI/2;
   for(const [key,limb] of Object.entries(rig.limbs))limb.rotation.x=reduced?0:Math.sin(t*12+i+(key.startsWith('left')?0:Math.PI))*.55;
   rig.tail.rotation.z=reduced?0:Math.sin(t*7+i)*.15;
  });
  renderer.render(scene,camera);frame=requestAnimationFrame(tick);
 }
 frame=requestAnimationFrame(tick);
 return {dispose(){if(disposed)return;disposed=true;cancelAnimationFrame(frame);observer.disconnect();cats.forEach(rig=>scene.remove(rig.model));const geometry=new Set(),material=new Set();scene.traverse(o=>{if(o.geometry)geometry.add(o.geometry);if(o.material)material.add(o.material)});geometry.forEach(g=>g.dispose());material.forEach(m=>{m.map?.dispose();m.dispose()});renderer.dispose();renderer.domElement.remove()}};
}
