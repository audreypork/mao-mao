import {applyCanvasFont} from './fonts.js?v=fonts1';
import {iceDispenserArt} from './ice-dispenser.js?v=machine-rewards1';
import * as THREE from 'three';
import {gardenTree,gardenChair} from './garden-art.js?v=barista-handoff1';
import {stationArt} from './station-art.js?v=barista-handoff1';

// Render the café's own models into still product portraits, sharing one renderer.
const portraits=new Map();
let renderer;
export function upgradePortrait(item){
 const cacheKey=item.id+':'+(item.level??'default');
 if(portraits.has(cacheKey))return portraits.get(cacheKey);
 renderer??=new THREE.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});
 renderer.setSize(720,420);renderer.setPixelRatio(1);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;
 const scene=new THREE.Scene(),mats={},materials=new Set(),textures=new Set();
 function mat(name,color,roughness=.65,metalness=0){if(!mats[name]){mats[name]=new THREE.MeshStandardMaterial({color,roughness,metalness});materials.add(mats[name])}return mats[name]}
 const M={cream:mat('cream','#fff1d6'),wood:mat('wood','#be925f'),red:mat('red','#c65c3d'),redDark:mat('redDark','#9a4535'),black:mat('black','#34403d'),olive:mat('olive','#668571'),oliveLight:mat('oliveLight','#abc28b'),green:mat('green','#72954e'),brass:mat('brass','#c6a255',.3,.5),coffee:mat('coffee','#503021')};
 function mesh(geometry,m,x,y,z,parent=scene){const o=new THREE.Mesh(geometry,m);o.position.set(x,y,z);parent.add(o);return o}
 const box=(w,h,d,m,x=0,y=0,z=0,p)=>mesh(new THREE.BoxGeometry(w,h,d),m,x,y,z,p);
 const cylinder=(rt,rb,h,m,x=0,y=0,z=0,p)=>mesh(new THREE.CylinderGeometry(rt,rb,h,32),m,x,y,z,p);
 const torus=(r,t,m,x,y,z,p)=>mesh(new THREE.TorusGeometry(r,t,12,40),m,x,y,z,p);
 const group=()=>new THREE.Group();
 const pipe=(points,r,m,p)=>mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(v=>new THREE.Vector3(...v))),24,r,12,false),m,0,0,0,p);
 function label(text,width){
  const canvas=document.createElement('canvas');canvas.width=768;canvas.height=192;
  const ctx=canvas.getContext('2d');applyCanvasFont(ctx,'heading',100);ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#34403d';ctx.fillText(text,384,96);
  const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;textures.add(texture);
  const material=new THREE.MeshBasicMaterial({map:texture,transparent:true,side:THREE.DoubleSide});materials.add(material);
  return new THREE.Mesh(new THREE.PlaneGeometry(width,width/4),material);
 }
 const art=stationArt({THREE,group,box,cylinder,torus,pipe,M,mat,label});
 const model=new THREE.Group();scene.add(model);
 function cup(x,y,z){const c=art.cup();c.position.set(x,y,z);model.add(c)}
 function counter(color){const paint=mat('paint',color);box(1.1,.77,.95,paint,0,.41,0,model);box(1.17,.09,1.02,M.cream,0,.84,0,model);for(const y of [.24,.60]){box(.99,.31,.035,paint,0,y,.493,model);box(.37,.035,.045,M.brass,0,y,.526,model)}}
 if(['matcha','matcha-auto','matcha-speed'].includes(item.id)){const station=art.station('matcha');art.setLevel(station,item.id==='matcha'?0:1);model.add(station)}
 else if(item.id==='garden-trees'){for(const x of [-.6,.6]){const t=gardenTree();t.position.x=x;model.add(t)}}
 else if(item.id==='garden-seating'){for(const x of [-.48,.48]){const chair=gardenChair();chair.position.x=x;model.add(chair)}}
 else if(item.id==='kitchen-expand'||item.id==='garden-expand'){
  const garden=item.id==='garden-expand';for(let x=0;x<4;x++)for(let z=0;z<3;z++)box(.48,.10,.48,mat('tile'+x+z,garden?(x<2?'#9db372':'#668571'):(x<2?'#f5e9cb':'#cba66a')),(x-1.5)*.5,0,(z-1)*.5,model);
  if(garden){const t=gardenTree();t.scale.setScalar(.45);t.position.set(-.7,.05,-.35);model.add(t)}else{box(2,.6,.06,M.cream,0,.30,-.76,model);box(.06,.6,1.5,M.cream,-1,.30,0,model)}
 }else if(item.id.startsWith('coffee')){
  const level=item.level??(item.id==='coffee2'?2:item.id==='coffee0'?0:1),machine=art.station('coffee');art.setLevel(machine,level);machine.position.y=.05;model.add(machine);cup(-.12,.27,.20);if(level>=2)cup(.22,.27,.20);
 }else if(item.id.startsWith('sink')){
  const level=item.level??(item.id==='sink2'?3:item.id==='sink3'?4:item.id==='sink0'?0:1),sink=art.station('sink');art.setLevel(sink,level);sink.position.y=.48;model.add(sink);
  for(const x of [-.66,.66])box(.20,.10,1.25,M.cream,x,.43,0,model);
  for(const z of [-.63,.63])box(1.12,.10,.14,M.cream,0,.43,z,model);
  const slots=level>=4?3:level>=3?2:1;for(let i=0;i<slots;i++)cup((i-(slots-1)/2)*.32,.23,.07);
 }else if(item.id==='tray'){
  // Same tray the cat carries in the café: wooden board, sage rails on the long sides.
  const trayWood=mat('trayWood','#bc794d');box(.85,.045,.43,trayWood,0,.03,0,model);for(const z of [-.21,.21])box(.85,.065,.035,M.olive,0,.07,z,model);cup(-.22,.065,0);cup(.22,.065,0);
 }else if(item.id==='cups'){
  box(1.18,.06,.82,M.wood,0,.04,0,model);const spots=item.level===1?[[-.38,0],[0,0],[.38,0]]:[[-.38,.21],[0,.21],[.38,.21],[-.19,-.21],[.19,-.21]];for(const [x,z] of spots)cup(x,.08,z);
 }else if(item.id==='fridge'){box(1.05,1.8,.94,M.cream,0,.9,0,model);box(.99,1.7,.035,M.cream,0,.9,.49,model);box(.05,.54,.06,M.brass,-.36,.9,.53,model)}
 else if(item.id==='ice-dispenser'){model.add(iceDispenserArt({group,box,label,M}))}
 else if(item.id==='bin'){// Same enamel bin as in the café.
  const enamel=mat('binEnamel','#526b79',.48),chrome=mat('chrome','#babdb3',.24,.72);cylinder(.40,.33,.73,enamel,0,.48,0,model);cylinder(.425,.425,.07,chrome,0,.87,0,model);cylinder(.34,.34,.012,M.black,0,.912,0,model);torus(.38,.035,enamel,0,.925,0,model).rotation.x=Math.PI/2;box(.24,.06,.12,chrome,0,.18,.34,model)}
 else if(['counter','paint','sage'].includes(item.id)){counter(item.color??'#668571')}
 else{
  const color=item.color??'#ac604b',apron=mat('apron',color);
  if(item.id==='dash'){
   const fur=mat('fur','#da8a40'),belly=mat('belly','#f4ce91');
   mesh(new THREE.SphereGeometry(.25,24,20),fur,0,.46,0,model).scale.set(1,1.25,.8);
   mesh(new THREE.SphereGeometry(.26,24,20),fur,.06,.92,0,model);
   for(const x of [-.10,.23])mesh(new THREE.ConeGeometry(.11,.23,4),fur,x,1.14,0,model);
   for(const x of [-.05,.17])mesh(new THREE.SphereGeometry(.028,12,12),M.black,x,.95,.235,model);
   mesh(new THREE.SphereGeometry(.12,20,16),belly,.06,.84,.18,model).scale.y=.6;
   box(.32,.33,.04,apron,0,.48,.20,model);
   pipe([[-.16,.34,0],[-.34,.20,.07],[-.43,.12,.16]],.08,fur,model);pipe([[.15,.34,0],[.32,.24,-.06],[.42,.30,-.12]],.08,fur,model);
   pipe([[-.19,.58,0],[-.32,.73,.12]],.075,fur,model);pipe([[.19,.58,0],[.38,.48,.08]],.075,fur,model);
   pipe([[0,.36,-.17],[-.22,.5,-.3],[-.43,.6,-.3]],.055,fur,model);
   for(let i=0;i<3;i++)box(.35+i*.12,.025,.025,M.brass,-.70,.40+i*.2,0,model);
  }else{
   // A shaped fabric apron on a wooden display hanger.
   const shape=new THREE.Shape();shape.moveTo(-.18,.9);shape.lineTo(.18,.9);shape.lineTo(.20,.60);shape.lineTo(.37,.13);shape.quadraticCurveTo(0,.03,-.37,.13);shape.lineTo(-.20,.60);shape.closePath();
   mesh(new THREE.ExtrudeGeometry(shape,{depth:.055,bevelEnabled:true,bevelSize:.025,bevelThickness:.025,bevelSegments:3,steps:1}),apron,0,0,0,model);
   pipe([[-.17,.88,0],[-.12,1.12,0],[.12,1.12,0],[.17,.88,0]],.024,apron,model);
   pipe([[-.20,.60,0],[-.44,.52,0],[-.43,.30,0]],.022,apron,model);pipe([[.20,.60,0],[.43,.48,0]],.022,apron,model);
   box(.29,.20,.025,apron,0,.35,.085,model);pipe([[-.14,.45,.104],[0,.43,.104],[.14,.45,.104]],.008,M.cream,model);
   pipe([[-.34,.96,-.05],[0,1.12,-.05],[.34,.96,-.05],[-.34,.96,-.05]],.025,M.wood,model);
  }
 }
 scene.add(new THREE.HemisphereLight('#fff8e5','#7c8a83',3));const light=new THREE.DirectionalLight('#fff1d5',3.5);light.position.set(-3,5,4);scene.add(light);
 const bounds=new THREE.Box3().setFromObject(model),center=bounds.getCenter(new THREE.Vector3()),size=bounds.getSize(new THREE.Vector3());
 const extent=Math.max(size.y*1.15,size.x*.75,size.z*.95,1.05),aspect=720/420,camera=new THREE.OrthographicCamera(-extent*aspect/2,extent*aspect/2,extent/2,-extent/2,.1,30);
 camera.position.copy(center).add(new THREE.Vector3(2.2,1.65,3.5));camera.lookAt(center);camera.zoom=['counter','paint','sage'].includes(item.id)?.62:item.id==='tray'?1.15:.78;camera.updateProjectionMatrix();
 renderer.render(scene,camera);const url=renderer.domElement.toDataURL('image/png');portraits.set(cacheKey,url);
 scene.traverse(o=>o.geometry?.dispose());materials.forEach(m=>m.dispose());textures.forEach(t=>t.dispose());return url;
}
