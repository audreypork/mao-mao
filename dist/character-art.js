import * as THREE from 'three';
import {createCatAccessories} from './cat-accessories.js?v=merged-release1';

// Shared rounded silhouettes and tiny facial features, sized for the existing kitchen.
const geometry=new THREE.SphereGeometry(1,24,16),materials=new Map();
function material(color){if(!materials.has(color))materials.set(color,new THREE.MeshStandardMaterial({color,roughness:.86}));return materials.get(color)}
function oval(parent,color,x,y,z,sx,sy,sz){const mesh=new THREE.Mesh(geometry,material(color));mesh.position.set(x,y,z);mesh.scale.set(sx,sy,sz);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh}
function group(parent,x=0,y=0,z=0){const g=new THREE.Group();g.position.set(x,y,z);parent.add(g);return g}
function curve(parent,color,points,radius){const path=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));const mesh=new THREE.Mesh(new THREE.TubeGeometry(path,24,radius,10,false),material(color));mesh.castShadow=true;parent.add(mesh);return mesh}
function roundedPanel(parent,color,x,y,z,width,height,depth,r=.035){const shape=new THREE.Shape(),w=width/2,h=height/2;shape.moveTo(-w+r,-h);shape.lineTo(w-r,-h);shape.quadraticCurveTo(w,-h,w,-h+r);shape.lineTo(w,h-r);shape.quadraticCurveTo(w,h,w-r,h);shape.lineTo(-w+r,h);shape.quadraticCurveTo(-w,h,-w,h-r);shape.lineTo(-w,-h+r);shape.quadraticCurveTo(-w,-h,-w+r,-h);const mesh=new THREE.Mesh(new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:true,bevelSegments:3,steps:1,bevelSize:.009,bevelThickness:.009,curveSegments:5}),material(color));mesh.position.set(x,y,z);mesh.castShadow=true;parent.add(mesh);return mesh}
function capsule(parent,color,x,y,z,r,length){const mesh=new THREE.Mesh(new THREE.CapsuleGeometry(r,length,6,16),material(color));mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh}
function rig(skin,shirt,trousers,shoes){
 const model=new THREE.Group(),body=group(model),limbs={};
 const torso=capsule(body,shirt,0,.64,0,.24,.18);torso.scale.set(1.18,1,.94);
 for(const side of [-1,1]){
  const leg=group(body,side*.135,.34,0);capsule(leg,trousers,0,-.09,0,.099,.145);
  const foot=roundedPanel(leg,shoes,0,-.31,.035,.19,.255,.04,.08);foot.rotation.x=-Math.PI/2;
  oval(leg,shoes,0,-.255,.04,.099,.058,.133);
  limbs[side<0?'leftLeg':'rightLeg']=leg;
  // Broad short sleeves and one continuous softly bent forearm, without bead-like joints.
  const arm=group(body,side*.25,.83,0);
  curve(arm,skin,[[side*.055,-.12,0],[side*.11,-.215,.014],[side*.09,-.31,.033]],.085);
  oval(arm,skin,side*.086,-.33,.037,.09,.11,.082);
  const sleeve=capsule(arm,shirt,side*.035,-.055,0,.12,.12);sleeve.rotation.z=side*.45;
  limbs[side<0?'leftArm':'rightArm']=arm;
 }
 return{model,body,limbs};
}
const ink='#302720';
export const CAT_EXPRESSIONS=['relaxed','happy','curious','sleepy','button','sparkle','wink','googly','blep','gremlin'];
function face(head,skin,cat=false){
 if(!cat){for(const side of [-1,1]){oval(head,ink,side*.15,.018,.34,.052,.068,.021);oval(head,'#f7e4cd',side*.15-.011,.041,.36,.009,.012,.004);oval(head,'#da9987',side*.24,-.075,.286,.036,.018,.008)}oval(head,skin,0,-.075,.364,.027,.018,.016);curve(head,ink,[[-.024,-.125,.344],[0,-.136,.342],[.024,-.125,.344]],.0045);return}
 for(const side of [-1,1])oval(head,'#efab83',side*.24,-.075,.310,.036,.018,.008);
 oval(head,'#9e634f',0,-.075,.364,.022,.018,.016);
 const expressions=new Map();
 for(const name of CAT_EXPRESSIONS){const root=group(head);expressions.set(name,root);
  if(['button','sparkle','wink','googly','blep','gremlin'].includes(name)){
   for(const side of [-1,1]){
    const cute=['button','sparkle','wink'].includes(name),x=side*(name==='button'?.19:name==='blep'?.205:.15);
    if(name==='wink'&&side>0){oval(root,'#e99389',side*.25,-.085,.319,.057,.028,.007);curve(root,ink,[[x-.06,.045,.365],[x,.006,.386],[x+.065,.035,.355]],.012);continue}
    if(name==='gremlin'){
     const shape=new THREE.Shape();shape.moveTo(-.10,.075);shape.lineTo(.095,.004);shape.quadraticCurveTo(.07,-.07,-.07,-.046);shape.closePath();const eye=new THREE.Mesh(new THREE.ShapeGeometry(shape),material('#fff8ed'));eye.position.set(x,.02,.374);eye.scale.x=-side;root.add(eye);oval(root,ink,x-side*.022,.012,.385,.025,.039,.008);continue
    }
    const w=name==='sparkle'?.102:name==='googly'?(side<0?.12:.088):name==='blep'?.073:.077;
    const h=name==='sparkle'?.12:name==='googly'?(side<0?.14:.097):name==='blep'?.079:.082;
    const y=name==='googly'?(side<0?.04:.00):.027;
    oval(root,'#fff8ed',x,y,.354,w,h,.034);
    const px=x+(name==='googly'?-side*.036:name==='blep'?side*.027:0),py=y+(name==='googly'?(side<0?-.022:.026):-.005);
    const pupil=name==='sparkle'?.071:cute?.050:name==='blep'?.016:.024;
    oval(root,cute?'#654532':ink,px,py,.389,pupil,cute?pupil*1.12:pupil,.014);
    if(cute){oval(root,'#ffffff',px-.019,py+.026,.405,name==='sparkle'?.023:.014,name==='sparkle'?.028:.018,.003);if(name==='sparkle')oval(root,'#ffffff',px+.028,py-.034,.404,.011,.013,.003);oval(root,'#e99389',side*.25,-.085,.319,.057,.028,.007)}
   }
   if(name==='googly'||name==='blep'){
    curve(root,ink,[[-.047,-.116,.364],[0,-.139,.381],[.049,-.115,.364]],.007);
    oval(root,'#e68f99',name==='googly'?.018:0,-.151,.385,.024,.036,.007);
   }else if(name==='gremlin'){
    curve(root,ink,[[-.085,-.102,.356],[-.04,-.148,.377],[.025,-.152,.377],[.09,-.10,.355]],.009);
    const tooth=new THREE.Shape();tooth.moveTo(-.016,0);tooth.lineTo(.016,0);tooth.lineTo(0,-.039);tooth.closePath();const t=new THREE.Mesh(new THREE.ShapeGeometry(tooth),material('#fff8ed'));t.position.set(.049,-.122,.382);root.add(t);
   }else{
    curve(root,ink,[[0,-.09,.376],[0,-.111,.379],[-.025,-.135,.375],[-.049,-.111,.366]],.006);
    curve(root,ink,[[0,-.111,.379],[.025,-.135,.375],[.049,-.111,.366]],.006);
   }
   continue;
  }
  for(const side of [-1,1]){
   const x=side*.155,eye=group(root,x,.027,.354);
   if(name==='happy'){
    curve(eye,ink,[[-.070,-.01,.022],[-.037,.034,.028],[0,.048,.031],[.037,.034,.028],[.070,-.01,.022]],.010);
   }else{
    // A gently lowered upper lid and fuller pupils keep the whites from reading as surprise.
    const height=name==='sleepy'?.044:name==='curious'?(side<0?.092:.067):.075;
    const shape=new THREE.Shape();shape.moveTo(-.095,.015);shape.quadraticCurveTo(0,height*.70,.095,.015);shape.bezierCurveTo(.10,-height,-.10,-height,-.095,.015);
    const white=new THREE.Mesh(new THREE.ExtrudeGeometry(shape,{depth:.017,bevelEnabled:true,bevelSize:.005,bevelThickness:.006,bevelSegments:3,steps:1,curveSegments:20}),material('#fff8ed'));eye.add(white);
    const py=name==='sleepy'?-.013:-.014,ph=name==='sleepy'?.024:.045;
    oval(eye,ink,name==='curious'?.018:-side*.004,py,.026,.044,ph,.012);
    oval(eye,'#ffffff',(name==='curious'?.018:-side*.004)-.011,py+.014,.037,.007,.008,.002);
    if(name==='curious')curve(root,ink,[[x-.055,.135,.33],[x,.15+(side<0?.025:0),.34],[x+.055,.14,.33]],.006);
   }
  }
  const smile=name==='happy'?.029:name==='relaxed'?.013:0;
  curve(root,ink,[[0,-.09,.376],[0,-.112,.368],[-.025,-.132,.364],[-.050,-.128+smile,.358]],.0045);
  curve(root,ink,[[0,-.112,.368],[.025,-.132,.364],[.050,-.128+smile,.358]],.0045);
 }
 const setExpression=name=>{const chosen=expressions.has(name)?name:'sparkle';expressions.forEach((g,id)=>g.visible=id===chosen)};setExpression('sparkle');return setExpression;
}
// Thin colour patches follow the head surface, so tabby markings never look like spikes.
function furPatch(head,color,cx,cy,rx,ry){const vertices=[],indices=[],segments=32,rings=6;for(let ring=0;ring<=rings;ring++){for(let i=0;i<=segments;i++){const a=i/segments*Math.PI*2,x=cx+Math.cos(a)*rx*ring/rings,y=cy+Math.sin(a)*ry*ring/rings;vertices.push(x,y,.375*Math.sqrt(Math.max(0,1-(x/.455)**2-(y/.375)**2))+.005);if(ring&&i){const n=ring*(segments+1)+i;indices.push(n,n-segments-1,n-1,n-1,n-segments-1,n-segments-2)}}}const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));geo.setIndex(indices);geo.computeVertexNormals();head.add(new THREE.Mesh(geo,material(color)))}
function catEar(parent,side){const ear=group(parent,side*.26,.19,-.055);ear.rotation.z=-side*.15;const s=new THREE.Shape();s.moveTo(-.12,0);s.quadraticCurveTo(-.12,.17,-.035,.245);s.quadraticCurveTo(0,.28,.04,.235);s.quadraticCurveTo(.14,.11,.12,0);s.closePath();const mesh=new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth:.16,bevelEnabled:true,bevelSegments:5,bevelSize:.025,bevelThickness:.025,steps:1,curveSegments:10}),material('#eea34b'));mesh.castShadow=true;ear.add(mesh);const inner=new THREE.Mesh(new THREE.ShapeGeometry(s,10),material('#df9781'));inner.scale.set(.58,.62,1);inner.position.set(0,.065,.187);ear.add(inner)}
// Thin cloth follows the capsule torso, with a little room at the lower hem.
function clothPoint(y,angle,offset=.008){const cap=Math.max(.55-y,0,y-.73),radius=Math.sqrt(Math.max(.001,.24*.24-cap*cap));const drape=y<.53?Math.max(radius,.205):radius;return[Math.sin(angle)*(drape*1.18+offset),y,Math.cos(angle)*(drape*.94+offset)]}
function clothPanel(parent,color,bottom,top,width,offset=.008){const positions=[],indices=[],rows=24,cols=32;for(let row=0;row<=rows;row++){const t=row/rows,y=bottom+(top-bottom)*t;for(let col=0;col<=cols;col++){const angle=(col/cols*2-1)*width(y);positions.push(...clothPoint(y,angle,offset));if(row&&col){const n=row*(cols+1)+col;indices.push(n,n-1,n-cols-1,n-1,n-cols-2,n-cols-1)}}}const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geometry.setIndex(indices);geometry.computeVertexNormals();const fabric=material(color).clone();fabric.side=THREE.DoubleSide;const mesh=new THREE.Mesh(geometry,fabric);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh}
export function createCatBarista(){const fur='#eea34b',stripe='#cd8038',apron='#ac604b';const r=rig(fur,'#414242','#414242',fur),{body}=r;
 const apronWidth=y=>y<.67?1.05:y>.80?.54:1.05-(y-.67)/.13*.51;
 clothPanel(body,apron,.405,.89,apronWidth);
 clothPanel(body,'#b96c52',.53,.635,()=>.36,.015);
 // Narrow seams and a soft pocket opening, all attached to the curved fabric.
 curve(body,'#cc8a6b',Array.from({length:17},(_,i)=>clothPoint(.636,-.36+i*.045,.016)),.003);
 curve(body,'#9c5442',Array.from({length:25},(_,i)=>clothPoint(.411,-1.05+i*2.1/24,.010)),.003);
 for(const side of [-1,1])curve(body,apron,[[side*.113,.86,.183],[side*.13,.935,.10],[side*.145,.89,-.12]],.018);
 curve(body,apron,[[-.27,.67,.06],[-.26,.67,-.11],[0,.67,-.233],[.26,.67,-.11],[.27,.67,.06]],.014);
 // Small embroidered badge sits against the bib rather than floating above it.
 const badge=group(body,0,.80,.225);oval(badge,'#f2c98a',0,0,0,.042,.033,.004);
 for(const side of [-1,1]){oval(badge,'#f2c98a',side*.028,.028,-.003,.014,.018,.004);oval(badge,ink,side*.014,.004,.005,.004,.006,.002)}
 // Keep fabric, pocket and stitching coordinated when the shop equips an apron colour.
 const fabricMaterials=new Map(),tones={'ac604b':1,'b96c52':1.10,'cc8a6b':1.25,'9c5442':.86};
 body.traverse(mesh=>{const tone=tones[mesh.material?.color?.getHexString()];if(tone!==undefined){if(!fabricMaterials.has(mesh.material))fabricMaterials.set(mesh.material,{material:mesh.material.clone(),tone});mesh.material=fabricMaterials.get(mesh.material).material}});
 r.setApronColor=color=>{for(const entry of fabricMaterials.values())entry.material.color.set(color).multiplyScalar(entry.tone*.72)};
 const head=group(body,0,1.27,0);oval(head,fur,0,0,0,.455,.375,.375).geometry=new THREE.SphereGeometry(1,48,32);furPatch(head,'#f8cf8c',0,-.145,.19,.105);r.setExpression=face(head,fur,true);
 for(const side of [-1,1]){catEar(head,side);for(const y of [-.025,-.105])furPatch(head,stripe,side*.367,y,.049,.018)}
 for(const x of [-.105,0,.105])furPatch(head,stripe,x,.277,.019,.061);
 const tail=group(body,0,.45,-.20);curve(tail,fur,[[0,0,0],[.12,.015,-.20],[.34,.13,-.30],[.43,.33,-.26],[.38,.46,-.19]],.105);oval(tail,fur,.38,.46,-.19,.105,.105,.105);
 for(const [x,y,z] of [[.25,.074,-.275],[.414,.26,-.282],[.411,.40,-.226]])oval(tail,stripe,x,y,z,.108,.038,.107);
 // Clone recolourable materials per cat, keeping customers and the preview independent.
 const palette=new Map();body.traverse(mesh=>{const key=mesh.material?.color?.getHexString();if(['eea34b','cd8038','f8cf8c'].includes(key)){if(!palette.has(mesh.material))palette.set(mesh.material,{material:mesh.material.clone(),key});mesh.material=palette.get(mesh.material).material}});
 r.setFurColors=colors=>{for(const entry of palette.values())entry.material.color.set(colors[entry.key==='eea34b'?0:entry.key==='cd8038'?1:2])};
 const shirts=new Set();for(const part of[body.children[0],r.limbs.leftArm,r.limbs.rightArm])part.traverse(mesh=>{if(mesh.material?.color?.getHexString()==='414242'){mesh.material=mesh.material.clone();shirts.add(mesh.material)}});
 r.setShirtColor=color=>shirts.forEach(m=>m.color.set(color));
 const pants=new Set();for(const leg of[r.limbs.leftLeg,r.limbs.rightLeg])leg.traverse(mesh=>{if(mesh.material?.color?.getHexString()==='414242'){mesh.material=mesh.material.clone();pants.add(mesh.material)}});
 r.setPantsColor=color=>pants.forEach(m=>m.color.set(color));
 // Shoes use independent materials so changing fur never recolours footwear.
 const shoes=new Set();for(const leg of[r.limbs.leftLeg,r.limbs.rightLeg])leg.traverse(mesh=>{if(mesh.material?.color?.getHexString()==='eea34b'){mesh.material=mesh.material.clone();shoes.add(mesh.material)}});
 r.setShoesColor=color=>shoes.forEach(m=>m.color.set(color));
 r.accessory=createCatAccessories(head);r.tail=tail;r.head=head;return r}
const people=[{skin:'#ebbd99',hair:'#624032',shirt:'#7b936c',pants:'#454843',style:0},{skin:'#a56f50',hair:'#352b29',shirt:'#d8ae63',pants:'#56506b',style:1},{skin:'#f0ceae',hair:'#ae7350',shirt:'#879cba',pants:'#4c565e',style:2},{skin:'#cd987a',hair:'#494044',shirt:'#bc7d79',pants:'#5a4d46',style:3}];
export function createHumanCustomer(index=0){const p=people[index%people.length],r=rig(p.skin,p.shirt,p.pants,'#f2dfbf'),head=group(r.body,0,1.27,0);
 oval(head,p.skin,0,0,0,.407,.365,.365);for(const side of [-1,1])oval(head,p.skin,side*.385,-.005,0,.059,.077,.064);
 oval(head,p.hair,0,.133,-.087,.415,.27,.315);
 if(p.style===0){for(const [x,y] of [[-.26,.23],[-.10,.29],[.09,.305]])oval(head,p.hair,x,y,.20,.15,.105,.105);oval(head,p.hair,.02,.40,-.15,.15,.14,.14)}
 if(p.style===1){for(const x of [-.26,-.13,0,.13,.26])oval(head,p.hair,x,.285+(.26-Math.abs(x))*.3,.15,.13,.13,.13)}
 if(p.style===2){for(const side of [-1,1])oval(head,p.hair,side*.33,.045,-.045,.11,.25,.225);oval(head,p.hair,0,.27,.17,.32,.10,.125)}
 if(p.style===3){oval(head,'#8d7186',0,.255,-.025,.43,.19,.345);oval(head,'#8d7186',0,.18,.28,.40,.04,.17)}
 face(head,p.skin);roundedPanel(r.body,p.shirt,0,.82,.232,.23,.11,.012,.03);
 // Taller human bodies keep the face round while bringing shoulders above the service counter.
 capsule(r.body,p.skin,0,1.00,0,.09,.12);
 r.body.scale.y=1.4;head.scale.y=1/1.4;head.position.y-=.045;
 r.head=head;return r}
