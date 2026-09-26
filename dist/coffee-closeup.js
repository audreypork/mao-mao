import * as THREE from 'three';
export function createCoffeeCloseup({state,refresh,clearInput,focusGame}){
 const root=document.createElement('div');root.className='station-closeup coffee-3d';root.hidden=true;
 root.innerHTML='<section class="coffee-focus" role="dialog" aria-modal="true" aria-labelledby="coffee-title"><header><h2 id="coffee-title">Make an espresso</h2><button class="coffee-exit" aria-label="Return to kitchen">×</button></header><div class="coffee-scene"><canvas aria-label="3D grinder, portafilter, tamper and espresso machine"></canvas><button class="coffee-hotspot"></button></div><footer><p class="coffee-instruction" role="status"></p><button class="coffee-next"></button></footer></section>';
 document.body.append(root);const canvas=root.querySelector('canvas'),area=root.querySelector('.coffee-scene'),hotspot=root.querySelector('.coffee-hotspot'),next=root.querySelector('.coffee-next'),message=root.querySelector('.coffee-instruction'),exit=root.querySelector('.coffee-exit');
 let renderer,scene,camera,filter,tamper,grounds,beans,stream,light,active=false,raf=0,last=0,motion=null;
 const ray=new THREE.Raycaster(),pointer=new THREE.Vector2(),targets=[];
 const dock=new THREE.Vector3(-1.65,.69,.43),pad=new THREE.Vector3(-.22,.19,.95),head=new THREE.Vector3(1.48,1.16,.38);
 const titles=['Grind','Lift portafilter','Tamp','Lock & extract'];
 const hints=['The portafilter is ready under the grinder. Press Grind.','Lift the filled portafilter onto the tamping mat.','Press the tamper to pack the grounds.','Lock the portafilter into the machine to start your shot.'];
 function init(){if(renderer)return;
  renderer=new THREE.WebGLRenderer({canvas,antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;
  scene=new THREE.Scene();scene.background=new THREE.Color('#eadac0');camera=new THREE.PerspectiveCamera(32,1,.1,40);camera.position.set(4.3,3.6,7.7);camera.lookAt(0,.85,0);
  scene.add(new THREE.HemisphereLight('#fff5df','#8b7360',2.7));const sun=new THREE.DirectionalLight('#fff5df',4);sun.position.set(-3,7,5);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);scene.add(sun);
  const material=(color,metalness=0,roughness=.65)=>new THREE.MeshStandardMaterial({color,metalness,roughness});
  const cream=material('#fff1d6'),steel=material('#b8c6c4',.7,.25),dark=material('#304944'),sage=material('#668571'),red=material('#c65c3d'),coffee=material('#503021'),wood=material('#b98257'),blue=material('#438daf');
  const hopperGlass=material('#c7dcc8',.05,.24);hopperGlass.transparent=true;hopperGlass.opacity=.32;hopperGlass.depthWrite=false;
  function mesh(geometry,m,x,y,z,parent=scene){const obj=new THREE.Mesh(geometry,m);obj.position.set(x,y,z);obj.castShadow=true;obj.receiveShadow=true;parent.add(obj);return obj}
  const box=(w,h,d,m,x,y,z,parent)=>mesh(new THREE.BoxGeometry(w,h,d),m,x,y,z,parent);
  const cyl=(r1,r2,h,m,x,y,z,parent)=>mesh(new THREE.CylinderGeometry(r1,r2,h,40),m,x,y,z,parent);
  box(6.6,.16,3.4,cream,0,-.08,.2);box(6.6,.8,3.3,wood,0,-.56,.2);box(8,4,.14,material('#e1c99e'),0,1.8,-1.5);
  // Grinder: bean hopper, motor, chute, and a fork holding the basket.
  const grinder=new THREE.Group();scene.add(grinder);grinder.userData.step=0;targets.push(grinder);
  box(.92,.12,.95,steel,-1.65,.06,-.03,grinder);box(.70,1.30,.65,sage,-1.65,.77,-.30,grinder);cyl(.35,.25,.56,hopperGlass,-1.65,1.67,-.30,grinder);cyl(.38,.38,.07,dark,-1.65,1.98,-.30,grinder);
  beans=new THREE.Group();grinder.add(beans);for(let i=0;i<25;i++){const a=i*2.4,r=.22*Math.sqrt((i+1)/25);const bean=mesh(new THREE.SphereGeometry(.046,10,8),coffee,-1.65+Math.cos(a)*r,1.70+(i%3)*.06,-.30+Math.sin(a)*r,beans);bean.scale.set(1.4,.7,1)}
  box(.25,.28,.38,steel,-1.65,1.02,.17,grinder);box(.25,.08,.45,dark,-1.65,.56,.38,grinder);const grindButton=cyl(.105,.105,.05,cream,-1.42,.9,.05,grinder);grindButton.rotation.x=Math.PI/2;
  // Espresso machine has actual depth, a group head and a grated drip tray.
  const machine=new THREE.Group();scene.add(machine);machine.userData.step=3;targets.push(machine);
  box(1.8,.16,1.4,steel,1.48,.08,-.10,machine);box(1.60,1.60,.68,red,1.48,.97,-.47,machine);cyl(.79,.79,.15,red,1.48,1.84,-.47,machine);
  box(1.45,.08,.64,dark,1.48,.21,.28,machine);for(let i=0;i<13;i++)box(.04,.025,.55,steel,.85+i*.105,.26,.28,machine);
  cyl(.23,.23,.17,steel,1.48,1.35,.18,machine);box(.45,.18,.40,steel,1.48,1.45,.03,machine);
  const gauge=cyl(.17,.17,.04,cream,1.13,1.61,-.10,machine);gauge.rotation.x=Math.PI/2;const needle=box(.025,.13,.025,dark,1.13,1.63,-.068,machine);needle.rotation.z=.5;
  const pipe=new THREE.CatmullRomCurve3([new THREE.Vector3(2.10,1.45,-.1),new THREE.Vector3(2.32,1.1,.2),new THREE.Vector3(2.28,.61,.42)]);mesh(new THREE.TubeGeometry(pipe,24,.035,10,false),steel,0,0,0,machine);
  light=mesh(new THREE.SphereGeometry(.055,16,12),material('#98bd7d'),1.88,1.57,-.10,machine);
  // Hollow cup waits below the group head.
  const profile=[[0,0],[.16,0],[.22,.37],[.20,.40],[.17,.37],[.13,.06],[0,.06]].map(p=>new THREE.Vector2(...p));
  mesh(new THREE.LatheGeometry(profile,32),blue,1.48,.27,.40);mesh(new THREE.TorusGeometry(.115,.032,12,28),blue,1.75,.48,.40);
  box(.9,.035,.78,dark,-.20,.025,.95);
  filter=new THREE.Group();scene.add(filter);filter.userData.step=1;targets.push(filter);
  const basketProfile=[[0,0],[.20,0],[.25,.13],[.23,.17],[.20,.15],[.17,.035],[0,.035]].map(p=>new THREE.Vector2(...p));
  mesh(new THREE.LatheGeometry(basketProfile,32),steel,0,0,0,filter);box(.16,.11,.65,dark,0,.04,.45,filter);
  grounds=cyl(.195,.195,.035,coffee,0,.11,0,filter);
  tamper=new THREE.Group();scene.add(tamper);tamper.userData.step=2;targets.push(tamper);cyl(.22,.22,.09,steel,0,0,0,tamper);cyl(.07,.08,.25,wood,0,.16,0,tamper);mesh(new THREE.SphereGeometry(.10,20,16),wood,0,.30,0,tamper);
  stream=new THREE.Group();scene.add(stream);for(let i=0;i<12;i++)mesh(new THREE.SphereGeometry(.022,8,6),coffee,-1.65+(i%3-1)*.035,.83,.40,stream);
  resize();
 }
 function resize(){if(!renderer||!active)return;const r=area.getBoundingClientRect();renderer.setSize(r.width,r.height,false);camera.aspect=r.width/r.height;camera.position.set(4.3,3.6,7.7);if(camera.aspect<1.4)camera.position.multiplyScalar(1.4/camera.aspect);camera.lookAt(0,.85,0);camera.updateProjectionMatrix()}
 window.addEventListener('resize',resize);
 function close(){active=false;motion=null;root.hidden=true;cancelAnimationFrame(raf);clearInput();focusGame()}
 exit.onclick=close;root.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close()}if(e.key==='Tab'){const buttons=[exit,hotspot,next].filter(b=>!b.hidden&&!b.disabled);e.preventDefault();buttons[(buttons.indexOf(document.activeElement)+(e.shiftKey?-1:1)+buttons.length)%buttons.length].focus()}});
 function act(){const b=state.brew;if(!active||motion||!b||!b.manual)return;const step=Math.min(3,b.prep??0);motion={step,elapsed:0,duration:step===0?.75:step===3?.65:.4};sync()}
 next.onclick=hotspot.onclick=act;
 canvas.addEventListener('click',e=>{if(motion)return;const rect=canvas.getBoundingClientRect();pointer.set((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1);ray.setFromCamera(pointer,camera);const hit=ray.intersectObjects(targets,true)[0];if(hit){let obj=hit.object;while(obj&&obj.userData.step===undefined)obj=obj.parent;const step=state.brew?.prep??0;if(obj&&(obj.userData.step===step||(step===2&&obj===filter)))act()}});
 function sync(){const b=state.brew,step=Math.min(3,b?.prep??0);message.textContent=!b?'Bring a clean cup to the machine.':!b.manual?'Your shot is brewing in the kitchen.':motion?['Grinding…','Moving to the tamping mat…','Tamping…','Locking into the machine…'][motion.step]:hints[step];next.hidden=hotspot.hidden=!b||!b.manual;next.disabled=hotspot.disabled=!!motion;next.textContent=hotspot.textContent=titles[step];hotspot.setAttribute('aria-label',titles[step]);}
 function render(now){if(!active)return;const dt=Math.min(.05,(now-last)/1000);last=now;const b=state.brew,step=Math.min(4,b?.prep??0);filter.position.copy(step<2?dock:step<4?pad:head);filter.rotation.y=0;tamper.position.set(.42,.14,1.02);grounds.visible=step>=1;stream.visible=motion?.step===0;
  if(motion&&!document.hidden){motion.elapsed+=dt;const t=Math.min(1,motion.elapsed/motion.duration),ease=t*t*(3-2*t);
   if(motion.step===0){beans.rotation.y=Math.sin(t*55)*.015;stream.children.forEach((p,i)=>p.position.y=.96-((t*3+i/12)%1)*.24);grounds.visible=t>.3;}
   if(motion.step===1){filter.position.lerpVectors(dock,pad,ease);filter.position.y+=Math.sin(t*Math.PI)*.35}
   if(motion.step===2){tamper.position.set(pad.x,pad.y+.15+Math.abs(Math.cos(t*Math.PI))*.36,pad.z)}
   if(motion.step===3){filter.position.lerpVectors(pad,head,Math.min(1,ease*1.6));filter.rotation.y=-Math.max(0,(t-.55)/.45)*Math.PI/2}
   if(t===1){const done=motion.step;motion=null;b.prep=done+1;if(done===3){b.manual=false;b.remaining=2.5;refresh();close();return}sync()}
  }
  const position=step===0?new THREE.Vector3(-1.42,.9,.25):step===1?dock:step===2?new THREE.Vector3(.42,.65,1.02):head;position.project(camera);hotspot.style.left=((position.x+1)*50)+'%';hotspot.style.top=((1-position.y)*50)+'%';
  renderer.render(scene,camera);raf=requestAnimationFrame(render);
 }
 return{get active(){return active},close,open(){clearInput();active=true;root.hidden=false;init();resize();sync();exit.focus();last=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(render)}};
}
