import * as THREE from 'three';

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
function face(head,skin,cat=false){const z=cat?.354:.34;for(const side of [-1,1]){oval(head,ink,side*.15,.018,z,.052,.068,.021);oval(head,'#f7e4cd',side*.15-.011,.041,z+.020,.009,.012,.004);oval(head,cat?'#efab83':'#da9987',side*.24,-.075,cat?.310:.286,.036,.018,.008)}oval(head,cat?'#9e634f':skin,0,-.075,.364,cat?.022:.027,.018,.016);if(cat){curve(head,ink,[[0,-.09,.376],[0,-.112,.368],[-.022,-.128,.364]],.0045);curve(head,ink,[[0,-.112,.368],[.022,-.128,.364]],.0045)}else curve(head,ink,[[-.024,-.125,.344],[0,-.136,.342],[.024,-.125,.344]],.0045)}
// Thin colour patches follow the head surface, so tabby markings never look like spikes.
function furPatch(head,color,cx,cy,rx,ry){const vertices=[],indices=[],segments=32,rings=6;for(let ring=0;ring<=rings;ring++){for(let i=0;i<=segments;i++){const a=i/segments*Math.PI*2,x=cx+Math.cos(a)*rx*ring/rings,y=cy+Math.sin(a)*ry*ring/rings;vertices.push(x,y,.375*Math.sqrt(Math.max(0,1-(x/.455)**2-(y/.375)**2))+.005);if(ring&&i){const n=ring*(segments+1)+i;indices.push(n,n-segments-1,n-1,n-1,n-segments-1,n-segments-2)}}}const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));geo.setIndex(indices);geo.computeVertexNormals();head.add(new THREE.Mesh(geo,material(color)))}
function catEar(parent,side){const ear=group(parent,side*.26,.19,-.055);ear.rotation.z=-side*.15;const s=new THREE.Shape();s.moveTo(-.12,0);s.quadraticCurveTo(-.12,.17,-.035,.245);s.quadraticCurveTo(0,.28,.04,.235);s.quadraticCurveTo(.14,.11,.12,0);s.closePath();const mesh=new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth:.16,bevelEnabled:true,bevelSegments:5,bevelSize:.025,bevelThickness:.025,steps:1,curveSegments:10}),material('#eea34b'));mesh.castShadow=true;ear.add(mesh);const inner=new THREE.Mesh(new THREE.ShapeGeometry(s,10),material('#df9781'));inner.scale.set(.58,.62,1);inner.position.set(0,.065,.187);ear.add(inner)}
export function createCatBarista(){const fur='#eea34b',stripe='#cd8038',apron='#ac604b';const r=rig(fur,'#414242','#414242',fur),{body}=r;
 roundedPanel(body,apron,0,.60,.225,.47,.40,.035,.065);roundedPanel(body,apron,0,.86,.192,.30,.25,.03,.055);roundedPanel(body,'#bf7358',0,.59,.27,.21,.115,.012,.025);
 for(const side of [-1,1])curve(body,apron,[[side*.12,.85,.235],[side*.17,.95,.10],[side*.16,.88,-.19]],.025);
 // Tiny cat-face badge on the bib, large enough to read without texture assets.
 oval(body,'#f2c98a',0,.85,.239,.052,.044,.008);for(const side of [-1,1]){oval(body,'#f2c98a',side*.036,.886,.24,.018,.024,.009);oval(body,ink,side*.018,.855,.25,.005,.007,.003)}
 const head=group(body,0,1.27,0);oval(head,fur,0,0,0,.455,.375,.375).geometry=new THREE.SphereGeometry(1,48,32);furPatch(head,'#f8cf8c',0,-.145,.19,.105);face(head,fur,true);
 for(const side of [-1,1]){catEar(head,side);for(const y of [-.025,-.105])furPatch(head,stripe,side*.367,y,.049,.018)}
 for(const x of [-.105,0,.105])furPatch(head,stripe,x,.277,.019,.061);
 const tail=group(body,0,.45,-.20);curve(tail,fur,[[0,0,0],[.12,.015,-.20],[.34,.13,-.30],[.43,.33,-.26],[.38,.46,-.19]],.105);oval(tail,fur,.38,.46,-.19,.105,.105,.105);
 for(const [x,y,z] of [[.25,.074,-.275],[.414,.26,-.282],[.411,.40,-.226]])oval(tail,stripe,x,y,z,.108,.038,.107);
 r.tail=tail;r.head=head;return r}
const people=[{skin:'#ebbd99',hair:'#624032',shirt:'#7b936c',pants:'#454843',style:0},{skin:'#a56f50',hair:'#352b29',shirt:'#d8ae63',pants:'#56506b',style:1},{skin:'#f0ceae',hair:'#ae7350',shirt:'#879cba',pants:'#4c565e',style:2},{skin:'#cd987a',hair:'#494044',shirt:'#bc7d79',pants:'#5a4d46',style:3}];
export function createHumanCustomer(index=0){const p=people[index%people.length],r=rig(p.skin,p.shirt,p.pants,'#f2dfbf'),head=group(r.body,0,1.27,0);
 oval(head,p.skin,0,0,0,.407,.365,.365);for(const side of [-1,1])oval(head,p.skin,side*.385,-.005,0,.059,.077,.064);
 oval(head,p.hair,0,.133,-.087,.415,.27,.315);
 if(p.style===0){for(const [x,y] of [[-.26,.23],[-.10,.29],[.09,.305]])oval(head,p.hair,x,y,.20,.15,.105,.105);oval(head,p.hair,.02,.40,-.15,.15,.14,.14)}
 if(p.style===1){for(const x of [-.26,-.13,0,.13,.26])oval(head,p.hair,x,.285+(.26-Math.abs(x))*.3,.15,.13,.13,.13)}
 if(p.style===2){for(const side of [-1,1])oval(head,p.hair,side*.33,.045,-.045,.11,.25,.225);oval(head,p.hair,0,.27,.17,.32,.10,.125)}
 if(p.style===3){oval(head,'#8d7186',0,.255,-.025,.43,.19,.345);oval(head,'#8d7186',0,.18,.28,.40,.04,.17)}
 face(head,p.skin);roundedPanel(r.body,p.shirt,0,.82,.232,.23,.11,.012,.03);
 r.head=head;return r}
