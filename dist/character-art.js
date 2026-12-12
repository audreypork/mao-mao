import * as THREE from 'three';
import {indexTrousers} from './index-trousers.js';
import {createTrouserAnimation} from './trouser-animation.js';
import {createCatAccessories} from './cat-accessories.js?v=cat-customiser6';

// Shared rounded silhouettes and tiny facial features, sized for the existing kitchen.
const geometry=new THREE.SphereGeometry(1,40,28),materials=new Map();
function material(color){if(!materials.has(color))materials.set(color,new THREE.MeshStandardMaterial({color,roughness:.86}));return materials.get(color)}
function oval(parent,color,x,y,z,sx,sy,sz){const mesh=new THREE.Mesh(geometry,material(color));mesh.position.set(x,y,z);mesh.scale.set(sx,sy,sz);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh}
function group(parent,x=0,y=0,z=0){const g=new THREE.Group();g.position.set(x,y,z);parent.add(g);return g}
function curve(parent,color,points,radius){const path=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));const mesh=new THREE.Mesh(new THREE.TubeGeometry(path,24,radius,10,false),material(color));mesh.castShadow=true;parent.add(mesh);return mesh}
function roundedPanel(parent,color,x,y,z,width,height,depth,r=.035){const shape=new THREE.Shape(),w=width/2,h=height/2;shape.moveTo(-w+r,-h);shape.lineTo(w-r,-h);shape.quadraticCurveTo(w,-h,w,-h+r);shape.lineTo(w,h-r);shape.quadraticCurveTo(w,h,w-r,h);shape.lineTo(-w+r,h);shape.quadraticCurveTo(-w,h,-w,h-r);shape.lineTo(-w,-h+r);shape.quadraticCurveTo(-w,-h,-w+r,-h);const mesh=new THREE.Mesh(new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:true,bevelSegments:3,steps:1,bevelSize:.009,bevelThickness:.009,curveSegments:5}),material(color));mesh.position.set(x,y,z);mesh.castShadow=true;parent.add(mesh);return mesh}
function capsule(parent,color,x,y,z,r,length){const mesh=new THREE.Mesh(new THREE.CapsuleGeometry(r,length,12,32),material(color));mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh}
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
export const CAT_EXPRESSIONS=['relaxed','happy','curious','sleepy','button','sparkle','wink','googly','blep','gremlin','dead','sad'];
function face(head,skin,cat=false,customMuzzle=false){
 if(!cat){for(const side of [-1,1]){oval(head,ink,side*.15,.018,.34,.052,.068,.021);oval(head,'#f7e4cd',side*.15-.011,.041,.36,.009,.012,.004);oval(head,'#da9987',side*.24,-.075,.286,.036,.018,.008)}oval(head,skin,0,-.075,.364,.027,.018,.016);curve(head,ink,[[-.024,-.125,.344],[0,-.136,.342],[.024,-.125,.344]],.0045);return}
 for(const side of [-1,1])furPatch(head,'#e99389',side*.25,-.085,.040,.018);
 if(!customMuzzle)oval(head,'#9e634f',0,-.108,headSurface(0,-.108)+.006,.022,.018,.010);
 const expressions=new Map();
 for(const name of CAT_EXPRESSIONS){const root=group(head);expressions.set(name,root);
  if(['button','sparkle','wink','googly','blep','gremlin','dead'].includes(name)){
   for(const side of [-1,1]){
    // Cartoon "out cold" eyes: two crossed strokes hugging the face.
    if(name==='dead'){const cx=side*.16,cy=.035,r=.045;for(const d of [-1,1])curve(root,ink,[0,.5,1].map(t=>{const x=cx-r+2*r*t,y=cy+d*(r-2*r*t);return[x,y,headSurface(x,y)+.012]}),.011);continue}
    const cute=['button','sparkle','wink'].includes(name),x=side*(name==='button'?.19:name==='blep'?.205:.15);
    if(name==='wink'&&side>0){curve(root,ink,[[x-.06,.045,.365],[x,.006,.386],[x+.065,.035,.355]],.012);continue}
    if(name==='gremlin'){
     const shape=new THREE.Shape();shape.moveTo(-.10,.075);shape.lineTo(.095,.004);shape.quadraticCurveTo(.07,-.07,-.07,-.046);shape.closePath();const eye=new THREE.Mesh(new THREE.ShapeGeometry(shape),material('#fff8ed'));eye.position.set(x,.02,.374);eye.scale.x=-side;root.add(eye);oval(root,ink,x-side*.022,.012,.385,.025,.039,.008);continue
    }
    const w=name==='sparkle'?.074:name==='googly'?(side<0?.12:.088):name==='blep'?.073:.077;
    const h=name==='sparkle'?.102:name==='googly'?(side<0?.14:.097):name==='blep'?.079:.082;
    const y=name==='googly'?(side<0?.04:.00):.035;
    if(cute){
     const eye=group(root,x,y,0);eye.userData.blinkEye=true;
     surfaceOval(eye,ink,x,y,w,h,0,0,.003);
     surfaceOval(eye,'#ffffff',x,y,.033,.040,-.015,.022,.006);
     if(name==='sparkle')surfaceOval(eye,'#ffffff',x,y,.012,.014,.023,-.025,.006);

    }else{
     oval(root,'#fff8ed',x,y,.354,w,h,.034);
     const px=x+(name==='googly'?-side*.036:side*.027),py=y+(name==='googly'?(side<0?-.022:.026):-.005);
     oval(root,ink,px,py,.389,name==='blep'?.016:.024,name==='blep'?.016:.024,.014);
    }
   }
   if(customMuzzle)continue;
   if(name==='googly'||name==='blep'||name==='dead'){
    curve(root,ink,[[-.047,-.116,.364],[0,-.139,.381],[.049,-.115,.364]],.007);
    oval(root,'#e68f99',name==='googly'?.018:0,-.151,.385,.024,.036,.007);
   }else if(name==='gremlin'){
    curve(root,ink,[[-.085,-.102,.356],[-.04,-.148,.377],[.025,-.152,.377],[.09,-.10,.355]],.009);
    const tooth=new THREE.Shape();tooth.moveTo(-.016,0);tooth.lineTo(.016,0);tooth.lineTo(0,-.039);tooth.closePath();const t=new THREE.Mesh(new THREE.ShapeGeometry(tooth),material('#fff8ed'));t.position.set(.049,-.122,.382);root.add(t);
   }else{
    curve(root,ink,[[0,-.12],[0,-.14],[-.025,-.164],[-.049,-.14]].map(([x,y])=>[x,y,headSurface(x,y)+.010]),.006);
    curve(root,ink,[[0,-.14],[.025,-.164],[.049,-.14]].map(([x,y])=>[x,y,headSurface(x,y)+.010]),.006);
   }
   continue;
  }
  for(const side of [-1,1]){
   const x=side*.155,eye=group(root,x,.027,.354);
   if(name==='happy'){
    curve(eye,ink,[[-.070,-.01,.022],[-.037,.034,.028],[0,.048,.031],[.037,.034,.028],[.070,-.01,.022]],.010);
   }else{
    // A gently lowered upper lid and fuller pupils keep the whites from reading as surprise.
    const height=name==='sleepy'?.044:name==='sad'?.07:name==='curious'?(side<0?.092:.067):.075;
    const shape=new THREE.Shape();shape.moveTo(-.095,.015);shape.quadraticCurveTo(0,height*.70,.095,.015);shape.bezierCurveTo(.10,-height,-.10,-height,-.095,.015);
    const white=new THREE.Mesh(new THREE.ExtrudeGeometry(shape,{depth:.017,bevelEnabled:true,bevelSize:.005,bevelThickness:.006,bevelSegments:3,steps:1,curveSegments:20}),material('#fff8ed'));eye.add(white);
    const py=name==='sleepy'?-.013:-.014,ph=name==='sleepy'?.024:.045;
    oval(eye,ink,name==='curious'?.018:-side*.004,py,.026,.044,ph,.012);
    oval(eye,'#ffffff',(name==='curious'?.018:-side*.004)-.011,py+.014,.037,.007,.008,.002);
    // Sad eyes droop toward their outer corners instead of using brows.
    if(name==='sad')eye.rotation.z=-side*.22;
    if(name==='curious')curve(root,ink,[[x-.055,.135,.33],[x,.15+(side<0?.025:0),.34],[x+.055,.14,.33]],.006);
   }
  }
  if(customMuzzle)continue;
  const smile=name==='happy'?.029:name==='relaxed'?.013:name==='sad'?-.016:0;
  curve(root,ink,[[0,-.09,.376],[0,-.112,.368],[-.025,-.132,.364],[-.050,-.128+smile,.358]],.0045);
  curve(root,ink,[[0,-.112,.368],[.025,-.132,.364],[.050,-.128+smile,.358]],.0045);
 }
 const setExpression=name=>{const chosen=expressions.has(name)?name:'sparkle';expressions.forEach((g,id)=>g.visible=id===chosen)};setExpression('sparkle');
 let blinkTime=0,nextBlink=2.4+Math.random()*2;
 const eyes=[];head.traverse(o=>{if(o.userData.blinkEye)eyes.push(o)});
 setExpression.update=dt=>{blinkTime+=Math.max(0,Math.min(dt,.1));if(blinkTime<nextBlink)return;
  const phase=(blinkTime-nextBlink)/.20,open=phase<1?Math.max(.035,Math.abs(phase*2-1)):1;
  setOpen(open);
  if(phase>=1){blinkTime=0;nextBlink=2.6+Math.random()*2.4}
 };
 // Squash the cute eyes to a lid height: 1 is fully open. Callers that drive their own blink skip update().
 function setOpen(open){for(const eye of eyes)for(const mesh of eye.children){const a=mesh.geometry.attributes.position,base=mesh.userData.surface;for(let i=0;i<a.count;i++){const x=base[i*2],y=base[i*2+1]*open;a.setXYZ(i,x,y,headSurface(x+eye.position.x,y+eye.position.y)+mesh.userData.offset)}a.needsUpdate=true;mesh.geometry.computeVertexNormals()}}
 setExpression.setOpen=setOpen;return setExpression;
}
// A single head/neck skin: blend cross-sections so no separate neck rim exists.
function blendedHeadGeometry(roundness=2.35){
 const vertices=[],indices=[],rows=128,cols=96,bottom=.68,top=1.16+.375*.93;
 const smoothMax=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.max(a,b)+h*h*k*.25};
 for(let j=0;j<=rows;j++){
  const y=bottom+(top-bottom)*j/rows,latitude=(y-1.16)/(.375*.93),headRadius=Math.pow(Math.max(0,1-Math.abs(latitude)**roundness),1/roundness);
  const neckWeight=1-THREE.MathUtils.smoothstep(y,.91,1.02),neckX=(.15+4*(y-.85)**2)*neckWeight,neckZ=(.10+2.5*(y-.85)**2)*neckWeight;
  const rx=smoothMax(.455*1.10*headRadius,neckX,.045),rz=smoothMax(.375*1.04*headRadius,neckZ,.035);
  for(let i=0;i<=cols;i++){const a=i/cols*Math.PI*2,power=THREE.MathUtils.lerp(1,2/roundness,THREE.MathUtils.smoothstep(y,.90,1.02)),c=Math.cos(a),sn=Math.sin(a);vertices.push(Math.sign(c)*Math.abs(c)**power*rx/1.10,(y-1.16)/.93,Math.sign(sn)*Math.abs(sn)**power*rz/1.04);if(j&&i){const n=j*(cols+1)+i;indices.push(n,n-cols-1,n-1,n-1,n-cols-1,n-cols-2)}}
 }
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));geo.setIndex(indices);geo.computeVertexNormals();return geo;
}
function headSurface(x,y){return .375*Math.pow(Math.max(0,1-Math.abs(x/.455)**2.35-Math.abs(y/.375)**2.35),1/2.35)}
function surfaceOval(parent,color,cx,cy,rx,ry,dx=0,dy=0,offset=.003){
 const vertices=[],indices=[],segments=48,rings=10;
 for(let r=0;r<=rings;r++)for(let i=0;i<=segments;i++){const a=i/segments*Math.PI*2;vertices.push(Math.cos(a)*r/rings,Math.sin(a)*r/rings,0);if(r&&i){const n=r*(segments+1)+i;indices.push(n,n-segments-1,n-1,n-1,n-segments-1,n-segments-2)}}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));geo.setIndex(indices);const a=geo.attributes.position,base=[];
 for(let i=0;i<a.count;i++){const x=a.getX(i)*rx+dx,y=a.getY(i)*ry+dy;base.push(x,y);a.setXYZ(i,x,y,headSurface(cx+x,cy+y)+offset)}
 geo.computeVertexNormals();const mesh=new THREE.Mesh(geo,material(color));mesh.userData.surface=base;mesh.userData.offset=offset;parent.add(mesh);return mesh;
}
// Thin colour patches follow the head surface, so tabby markings never look like spikes.
function furPatch(head,color,cx,cy,rx,ry){const vertices=[],indices=[],segments=64,rings=14;for(let ring=0;ring<=rings;ring++){for(let i=0;i<=segments;i++){const a=i/segments*Math.PI*2,x=cx+Math.cos(a)*rx*ring/rings,y=cy+Math.sin(a)*ry*ring/rings;vertices.push(x,y,headSurface(x,y)+.005);if(ring&&i){const n=ring*(segments+1)+i;indices.push(n,n-segments-1,n-1,n-1,n-segments-1,n-segments-2)}}}const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));geo.setIndex(indices);geo.computeVertexNormals();head.add(new THREE.Mesh(geo,material(color)))}
function catEar(parent,side){
 const ear=group(parent,side*.26,.125,-.035);ear.rotation.z=-side*.30;
 // Rounded triangular pyramid: broad base, solid sloping front, narrow apex.
 const positions=[],indices=[],rows=24,cols=48;
 for(let j=0;j<=rows;j++){const t=j/rows,r=Math.pow(1-t,.55),y=t*.40;
  for(let i=0;i<=cols;i++){const a=i/cols*Math.PI*2;positions.push(Math.cos(a)*.175*r,y,Math.sin(a)*.115*r);if(j&&i){const n=j*(cols+1)+i;indices.push(n,n-cols-1,n-1,n-1,n-cols-1,n-cols-2)}}}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geo.setIndex(indices);geo.computeVertexNormals();const mesh=new THREE.Mesh(geo,material('#eea34b'));mesh.castShadow=true;ear.add(mesh);
 const pink=[],tri=[],steps=18;
 for(let j=0;j<=steps;j++){const t=j/steps,y=.105+t*.23,r=Math.pow(1-y/.40,.55),width=.105*(1-t);
  for(let i=0;i<=steps;i++){const x=(i/steps*2-1)*width;pink.push(x,y,.115*r*Math.sqrt(Math.max(0,1-(x/(.175*r))**2))+.0015);if(j&&i){const n=j*(steps+1)+i;tri.push(n,n-1,n-steps-1,n-1,n-steps-2,n-steps-1)}}}
 const inner=new THREE.BufferGeometry();inner.setAttribute('position',new THREE.Float32BufferAttribute(pink,3));inner.setIndex(tri);inner.computeVertexNormals();ear.add(new THREE.Mesh(inner,material('#df9781')));return ear;
}
// Cloth follows the upper belly, then hangs vertically below its widest point.
function clothPoint(y,angle,offset=.008){const radius=shirtRadius((Math.max(y,.64)-.64)/.335);return[Math.sin(angle)*(.25*radius+offset),y,Math.cos(angle)*(.22*radius+offset)]}
function clothPanel(parent,color,bottom,top,width,offset=.008,hemLift=0){const positions=[],indices=[],rows=24,cols=32;for(let row=0;row<=rows;row++){const t=row/rows,y=bottom+(top-bottom)*t;for(let col=0;col<=cols;col++){const u=col/cols*2-1,angle=u*width(y),drapedY=y+hemLift*Math.pow(Math.abs(u),4)*(1-t);positions.push(...clothPoint(drapedY,angle,offset));if(row&&col){const n=row*(cols+1)+col;indices.push(n,n-1,n-cols-1,n-1,n-cols-2,n-cols-1)}}}const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geometry.setIndex(indices);geometry.computeVertexNormals();const fabric=material(color).clone();fabric.side=THREE.DoubleSide;const mesh=new THREE.Mesh(geometry,fabric);mesh.castShadow=true;mesh.receiveShadow=false;parent.add(mesh);return mesh}
function shirtRadius(y){const shoulder=Math.sqrt(Math.max(0,1-y*y)),drape=.97+.06*y,blend=THREE.MathUtils.smoothstep(y,.02,.35);return THREE.MathUtils.lerp(drape,shoulder,blend)}
function looseShirtGeometry(){
 const positions=[],indices=[],rows=80,cols=80;
 // A hanging garment profile, with a level hem and nearly vertical lower sides.
 for(let j=0;j<=rows;j++){
  const y=-.55+1.55*j/rows,shoulder=Math.sqrt(Math.max(0,1-y*y)),drape=.97+.06*y,blend=THREE.MathUtils.smoothstep(y,.02,.35),radius=THREE.MathUtils.lerp(drape,shoulder,blend);
  for(let i=0;i<=cols;i++){const a=i/cols*Math.PI*2,fold=.007*Math.cos(3*a+.3)*(1-THREE.MathUtils.smoothstep(y,-.4,.3)),r=radius+fold;positions.push(Math.cos(a)*r,y,Math.sin(a)*r);if(j&&i){const n=j*(cols+1)+i;indices.push(n,n-cols-1,n-1,n-1,n-cols-1,n-cols-2)}}
 }
 // Turn the hem inward to give it a real edge without a separate floating ring.
 const firstInner=positions.length/3;
 for(let i=0;i<=cols;i++){const x=positions[i*3],z=positions[i*3+2];positions.push(x*.975,-.53,z*.975);if(i){const a=i-1,b=i,c=firstInner+i-1,d=firstInner+i;indices.push(a,b,c,b,d,c)}}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geo.setIndex(indices);geo.computeVertexNormals();return geo;
}
let trouserGeometry;
function continuousTrouserGeometry(){
 if(trouserGeometry)return trouserGeometry.clone();
 const field=(x,y,z)=>{
  // Straight outer silhouette; carve the leg opening out of one continuous volume.
  const qx=Math.abs(x)-.189,qz=Math.abs(z)-.049;
  const side=Math.hypot(Math.max(qx,0),Math.max(qz,0))+Math.min(Math.max(qx,qz),0)-.09,vertical=Math.abs(y-.265)-.172;
  const outer=Math.hypot(Math.max(side,0),Math.max(vertical,0))+Math.min(Math.max(side,vertical),0)-.018;
  const gap=.003+.011*(1-THREE.MathUtils.smoothstep(y,.09,.205));
  const crotch=Math.max(Math.abs(x)-gap,y-.21);
  const h=Math.max(.006-Math.abs(outer+crotch),0)/.006;
  return Math.max(outer,-crotch)+h*h*.0015;
 };
 const vertices=[],normals=[],step=.012,origin=[-.36,.025,-.216],nx=60,ny=38,nz=36;
 const at=(i,j,k)=>[origin[0]+i*step,origin[1]+j*step,origin[2]+k*step];
 const offsets=[[0,0,0],[1,0,0],[1,1,0],[0,1,0],[0,0,1],[1,0,1],[1,1,1],[0,1,1]],tets=[[0,5,1,6],[0,1,2,6],[0,2,3,6],[0,3,7,6],[0,7,4,6],[0,4,5,6]];
 const normal=p=>{const e=.0005;return new THREE.Vector3(field(p[0]+e,p[1],p[2])-field(p[0]-e,p[1],p[2]),field(p[0],p[1]+e,p[2])-field(p[0],p[1]-e,p[2]),field(p[0],p[1],p[2]+e)-field(p[0],p[1],p[2]-e)).normalize()};
 const triangle=(a,b,c)=>{const n=normal(a),ab=new THREE.Vector3(...b).sub(new THREE.Vector3(...a)),ac=new THREE.Vector3(...c).sub(new THREE.Vector3(...a));if(ab.cross(ac).dot(n)<0)[b,c]=[c,b];for(const p of[a,b,c]){vertices.push(...p);normals.push(...normal(p).toArray())}};
 for(let i=0;i<nx;i++)for(let j=0;j<ny;j++)for(let k=0;k<nz;k++){
  const p=offsets.map(([x,y,z])=>at(i+x,j+y,k+z)),v=p.map(q=>field(...q));if(v.every(x=>x>=0)||v.every(x=>x<0))continue;
  const edge=(a,b)=>{const t=v[a]/(v[a]-v[b]);return p[a].map((x,c)=>x+(p[b][c]-x)*t)};
  for(const tet of tets){const inside=tet.filter(a=>v[a]<0),outside=tet.filter(a=>v[a]>=0);if(!inside.length||!outside.length)continue;
   if(inside.length===1){const a=inside[0];triangle(...outside.map(b=>edge(a,b)))}
   else if(inside.length===3){const a=outside[0];triangle(...inside.map(b=>edge(a,b)))}
   else{const[a,b]=inside,[c,d]=outside,A=edge(a,c),B=edge(a,d),C=edge(b,c),D=edge(b,d);triangle(A,B,C);triangle(B,D,C)}
  }
 }
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));trouserGeometry=indexTrousers(THREE,geo);return trouserGeometry.clone();
}
function animateTrousers(mesh,limbs){return createTrouserAnimation(THREE,mesh,limbs)}
export function createCatBarista(){return createBarista(false)}
export function createDogBarista(){return createBarista(true)}
function createBarista(dog,business=null){const fur='#eea34b',stripe='#cd8038',apron='#ac604b';const r=rig(fur,'#414242','#416c91','#e9d8b8'),{body}=r;
 // Loose shirt and apron share coordinates while keeping independent silhouettes.
 const torso=body.children[0],garment=group(body);garment.add(torso);torso.geometry=looseShirtGeometry();torso.scale.set(.25,.335,.22);
 garment.scale.set(1.55,1.05,1.15);garment.position.y=-.20;
 for(const side of [-1,1]){
  const leg=r.limbs[side<0?'leftLeg':'rightLeg'];leg.position.set(side*.16,.18,0);leg.scale.set(1.15,.55,1.1);
  leg.remove(leg.children[0]);

  const arm=r.limbs[side<0?'leftArm':'rightArm'];arm.position.set(side*.22,.74,0);arm.clear();
  // One continuous arm surface. The sleeve is a colour region, not a shoulder ball.
  const vertices=[],straight=[],indices=[],rows=64,cols=40;
  for(let j=0;j<=rows;j++){
   const t=j/rows,radius=.092*Math.pow(Math.sin(Math.PI*t),.40)*(1+.08*Math.exp(-(((t-.23)/.14)**2))),cx=side*.20*Math.pow(Math.sin(t*Math.PI/2),.90),cy=-.39*t,cz=.025*t;
   for(let i=0;i<=cols;i++){const a=i/cols*Math.PI*2,rx=Math.cos(a)*(radius+(j<=32?.012:0)),rz=Math.sin(a)*(radius+(j<=32?.015:0));vertices.push(cx+rx,cy,cz+rz);straight.push(side*.36*t+rx,-.50*t,cz+rz);if(j&&i){const n=j*(cols+1)+i;indices.push(n,n-1,n-cols-1,n-1,n-cols-2,n-cols-1)}}
  }
  const armGeometry=new THREE.BufferGeometry();armGeometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));armGeometry.setIndex(indices);armGeometry.computeVertexNormals();
  // A straightened, outstretched copy of the same arm for raised poses, so a lifted paw does not droop at the elbow.
  const straightGeometry=new THREE.BufferGeometry();straightGeometry.setAttribute('position',new THREE.Float32BufferAttribute(straight,3));straightGeometry.setIndex(indices);straightGeometry.computeVertexNormals();
  armGeometry.morphAttributes.position=[straightGeometry.attributes.position];armGeometry.morphAttributes.normal=[straightGeometry.attributes.normal];
  const cuff=32*cols*6;armGeometry.addGroup(0,cuff,0);armGeometry.addGroup(cuff,indices.length-cuff,1);
  const armMesh=new THREE.Mesh(armGeometry,[material('#414242'),material(fur)]);armMesh.castShadow=true;arm.add(armMesh);arm.userData.straighten=amount=>{armMesh.morphTargetInfluences[0]=amount};
 }
 const jeans=group(body),trousers=new THREE.Mesh(continuousTrouserGeometry(),material('#416c91'));trousers.castShadow=true;jeans.add(trousers);r.trousers=trousers;const updateTrousers=animateTrousers(trousers,r.limbs);
 const shirtDetails=group(body);

 if(!business){
 const apronWidth=()=>1.02;
 const apronPanel=clothPanel(garment,apron,.35,.96,apronWidth,.008,.075);
 // A draped copy for lying down: the skirt below the shirt hem settles onto the trousers instead of standing off like a lid.
 {const a=apronPanel.geometry.attributes.position,draped=a.clone();for(let i=0;i<a.count;i++){const fall=THREE.MathUtils.smoothstep(.45-a.getY(i),0,.09);draped.setXYZ(i,a.getX(i)*(1-.12*fall),a.getY(i),a.getZ(i)*(1-.42*fall))}
  const settled=apronPanel.geometry.clone();settled.setAttribute('position',draped);settled.computeVertexNormals();
  apronPanel.geometry.morphAttributes.position=[draped];apronPanel.geometry.morphAttributes.normal=[settled.attributes.normal];apronPanel.updateMorphTargets();
  // The loose shirt hem tucks in the same way, so its open edge doesn't ring the trousers.
  const t=torso.geometry.attributes.position,tucked=t.clone();for(let i=0;i<t.count;i++){const tuck=1-.16*THREE.MathUtils.smoothstep(-.25-t.getY(i),0,.3);tucked.setXYZ(i,t.getX(i)*tuck,t.getY(i),t.getZ(i)*tuck)}
  const tuckedShirt=torso.geometry.clone();tuckedShirt.setAttribute('position',tucked);tuckedShirt.computeVertexNormals();
  torso.geometry.morphAttributes.position=[tucked];torso.geometry.morphAttributes.normal=[tuckedShirt.attributes.normal];torso.updateMorphTargets();
  r.setApronDrape=amount=>{apronPanel.morphTargetInfluences[0]=amount;torso.morphTargetInfluences[0]=amount}}
 clothPanel(garment,'#b96c52',.47,.635,()=>.40,.012,.035);
 // One quiet pocket lip; no decorative hem or extra shoulder pieces.
 curve(garment,'#cc8a6b',Array.from({length:25},(_,i)=>clothPoint(.636,-.40+i*.80/24,.014)),.0025);
 // The waist band is a colour region of the shirt itself: zero protrusion.
 const shirtMaterial=torso.material,waistMaterial=material(apron).clone();
 torso.geometry=torso.geometry.clone();torso.geometry.clearGroups();
 const positions=torso.geometry.attributes.position,index=torso.geometry.index;
 let start=0,last=-1;
 for(let i=0;i<index.count;i+=6){const y=(positions.getY(index.getX(i))+positions.getY(index.getX(i+1))+positions.getY(index.getX(i+2)))/3,slot=y>.06&&y<.22?1:0;if(slot!==last){if(last>=0)torso.geometry.addGroup(start,i-start,last);start=i;last=slot}}
 torso.geometry.addGroup(start,index.count-start,last);torso.material=[shirtMaterial,waistMaterial];
 // Embroidery conforms to the curved bib instead of sinking into it.
 const badge=group(garment,0,.80,0),badgeShape=new THREE.Shape();
 badgeShape.moveTo(-.040,.014);badgeShape.lineTo(-.040,.038);badgeShape.quadraticCurveTo(-.039,.045,-.030,.040);badgeShape.lineTo(-.014,.030);badgeShape.quadraticCurveTo(0,.034,.014,.030);badgeShape.lineTo(.030,.040);badgeShape.quadraticCurveTo(.039,.045,.040,.038);badgeShape.lineTo(.040,-.005);badgeShape.quadraticCurveTo(.040,-.034,0,-.034);badgeShape.quadraticCurveTo(-.040,-.034,-.040,-.005);badgeShape.closePath();
 badge.add(new THREE.Mesh(new THREE.ShapeGeometry(badgeShape,24),material('#f2c98a')));
 for(const side of [-1,1])oval(badge,'#795238',side*.014,.003,.002,.0035,.008,.001);
 for(const mesh of badge.children){mesh.geometry=mesh.geometry.clone();const a=mesh.geometry.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i)*mesh.scale.x+mesh.position.x,y=a.getY(i)*mesh.scale.y+mesh.position.y+.80,z=.22*Math.sqrt(Math.max(0,shirtRadius((y-.64)/.335)**2-(x/.25)**2))+.017+mesh.position.z+a.getZ(i)*mesh.scale.z;a.setXYZ(i,x,y-.80,z)}mesh.position.set(0,0,0);mesh.scale.set(1,1,1);mesh.geometry.computeVertexNormals()}
 }else{
  clothPanel(garment,'#f6e7ce',.61,.95,()=>.25,.012);
  for(const side of [-1,1]){
   const lapel=roundedPanel(garment,business.suit,side*.075,.80,.195,.055,.23,.012,.01);lapel.rotation.z=side*.26;
  }
  const tie=clothPanel(garment,business.tie,.64,.90,()=>.065,.025);tie.name='business-tie';
  oval(garment,business.tie,0,.91,.16,.025,.024,.018);
  for(const y of [.56,.48])oval(garment,'#d8c7a5',0,y,.231,.009,.009,.006);
 }
 // Keep fabric, pocket and stitching coordinated when the shop equips an apron colour.
 const fabricMaterials=new Map(),tones={'ac604b':1,'b96c52':1.10,'cc8a6b':1.25,'9c5442':.86};
 body.traverse(mesh=>{if(!mesh.material)return;const tint=mat=>{const tone=tones[mat.color?.getHexString()];if(tone===undefined)return mat;if(!fabricMaterials.has(mat))fabricMaterials.set(mat,{material:mat.clone(),tone});return fabricMaterials.get(mat).material};mesh.material=Array.isArray(mesh.material)?mesh.material.map(tint):tint(mesh.material)});
 r.setApronColor=color=>{for(const entry of fabricMaterials.values())entry.material.color.set(color).multiplyScalar(entry.tone)};
 // Head and neck share one flowing surface, buried inside the shirt at the base.
 const head=group(body,0,1.1512,0);head.scale.set(1.012,.8556,.80);const headSkin=oval(head,fur,0,0,0,1,1,1);headSkin.geometry=blendedHeadGeometry(business?2:2.35);if(!dog&&!business)furPatch(head,'#f8cf8c',0,-.16,.145,.095);r.setExpression=face(head,fur,true,dog||!!business);
 if(business){
  // Round cheeks share the barista head height and short neck.
  r.setExpression('relaxed');
  const snout=group(head,0,-.09,.36);snout.name='mouse-snout';
  oval(snout,fur,0,0,.055,.135,.095,.19);
  oval(snout,'#bd8582',0,.014,.235,.035,.025,.024);
  curve(snout,ink,[[-.047,-.040,.205],[0,-.057,.224],[.047,-.040,.205]],.004);
  // Matching lifted brows and half-lidded eyes keep the discerning expression symmetrical.
  for(const side of [-1,1])curve(head,ink,[[side*.105,.14,.345],[side*.15,.168,.345],[side*.205,.14,.332]],.005);
 }
 const ears=[-1,1].map(side=>{
  if(business){const ear=group(head,side*.33,.29,-.025);ear.name='mouse-ear';oval(ear,fur,0,0,0,.205,.215,.09);oval(ear,'#d9a79d',0,0,.075,.145,.155,.025);return ear}
  if(!dog)return catEar(head,side);
  const ear=group(head,side*.39,.16,-.015);ear.name='dog-ear';ear.rotation.z=side*.18;
  oval(ear,stripe,0,-.16,0,.14,.29,.105);
  oval(ear,'#df9781',0,-.20,.087,.075,.16,.025);return ear;
 });
 if(dog){
  const muzzle=group(head,0,-.13,.36);muzzle.name='dog-muzzle';
  oval(muzzle,'#f8cf8c',0,0,0,.17,.085,.070);
  oval(muzzle,ink,0,.04,.065,.048,.032,.027);
  curve(muzzle,ink,[[-.045,-.020,.065],[0,-.035,.065],[.045,-.020,.065]],.0045);
 }
 // Three flat tapered forehead markings, each with a slightly different sweep.
 for(const [cx,bottom,top,width,bend] of ((dog||business)?[]:[[-.108,.225,.35,.023,-.012],[0,.195,.367,.028,.009],[.111,.235,.348,.021,.014]])){
  const vertices=[],indices=[],rows=32,cols=12;
  for(let j=0;j<=rows;j++){const t=j/rows,y=bottom+(top-bottom)*t,w=width*Math.pow(Math.sin(t*Math.PI/2),.65)*(1+.07*Math.sin(t*8)),center=cx+bend*Math.sin(t*Math.PI);
   for(let i=0;i<=cols;i++){const x=center+(i/cols*2-1)*w;vertices.push(x,y,headSurface(x,y)+.003);if(j&&i){const n=j*(cols+1)+i;indices.push(n,n-1,n-cols-1,n-1,n-cols-2,n-cols-1)}}}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));geo.setIndex(indices);geo.computeVertexNormals();head.add(new THREE.Mesh(geo,material(stripe)));
 }
 // Reference whiskers: three fine, shallow curves fanning down each cheek.
 for(const side of [-1,1]){
  const whiskers=[[[.32,-.080,.270],[.415,-.066,.275],[.51,-.100,.260]],[[.315,-.120,.260],[.410,-.123,.270],[.50,-.160,.260]],[[.30,-.160,.250],[.390,-.170,.265],[.47,-.215,.255]]];
  if(business){
   // Fine tapered whiskers emerge from the snout, in a mirrored fan of varied lengths.
   for(const [y,tipX,tipY,tipZ] of [[-.075,.32,-.045,.54],[-.105,.30,-.135,.53]]){
    const path=new THREE.QuadraticBezierCurve3(new THREE.Vector3(side*.105,y,.53),new THREE.Vector3(side*tipX*.65,y,tipZ+.045),new THREE.Vector3(side*tipX,tipY,tipZ));
    const geo=new THREE.TubeGeometry(path,24,.005,10,false),a=geo.attributes.position;
    for(let row=0;row<=24;row++){const center=path.getPointAt(row/24),taper=1-.25*row/24;for(let col=0;col<=10;col++){const i=row*11+col;a.setXYZ(i,center.x+(a.getX(i)-center.x)*taper,center.y+(a.getY(i)-center.y)*taper,center.z+(a.getZ(i)-center.z)*taper)}}
    geo.computeVertexNormals();const whisker=new THREE.Mesh(geo,material(ink));whisker.name='mouse-whisker';head.add(whisker);
   }
  }
  for(const points of ((dog||business)?[]:whiskers)){
   const [start,control,end]=points.map(([x,y,z],i)=>new THREE.Vector3(side*x,y,i===0?headSurface(x,y)+.005:z));
   const path=new THREE.QuadraticBezierCurve3(start,control,end);
   const mesh=new THREE.Mesh(new THREE.TubeGeometry(path,48,.0045,12,false),material(ink));mesh.castShadow=true;head.add(mesh);
   for(const point of [start,end])oval(head,ink,point.x,point.y,point.z,.0045,.0045,.0045);
  }
 }
 if(business){
  // A subtle, uniform face narrowing; leave the short neck untouched.
  head.updateMatrixWorld(true);const toHead=head.matrixWorld.clone().invert(),point=new THREE.Vector3();
  head.traverse(mesh=>{if(!mesh.isMesh)return;const intoHead=new THREE.Matrix4().multiplyMatrices(toHead,mesh.matrixWorld),back=intoHead.clone().invert();mesh.geometry=mesh.geometry.clone();const a=mesh.geometry.attributes.position;
   for(let i=0;i<a.count;i++){point.fromBufferAttribute(a,i).applyMatrix4(intoHead);point.x*=1-.06*THREE.MathUtils.smoothstep(point.y,-.48,-.27);point.applyMatrix4(back);a.setXYZ(i,point.x,point.y,point.z)}
   mesh.geometry.computeVertexNormals();
  });
 }
 const tail=group(body,0,.36,-.15);
 if(business){curve(tail,'#cfaaa0',[[0,0,0],[.12,-.10,-.19],[.34,-.17,-.26],[.45,-.12,-.18]],.022)}else{
 const tailPath=new THREE.CatmullRomCurve3((dog?[[0,0,0],[0,.06,-.15],[.06,.20,-.23],[.09,.30,-.20]]:[[0,0,0],[.12,.015,-.20],[.34,.13,-.30],[.43,.33,-.26],[.38,.46,-.19]]).map(p=>new THREE.Vector3(...p)));
 // Stripe colours share one continuous skin; no rings or overlay geometry.
 const tailGeometry=new THREE.TubeGeometry(tailPath,96,.105,32,false);tailGeometry.clearGroups();
 for(let i=0;i<96;i++){const t=(i+.5)/96,band=!dog&&[.40,.64,.84].some(start=>t>=start&&t<start+.055);tailGeometry.addGroup(i*32*6,32*6,band?1:0)}
 const tailMesh=new THREE.Mesh(tailGeometry,[material(fur),material(stripe)]);tailMesh.castShadow=true;tail.add(tailMesh);
 oval(tail,fur,...(dog?[.09,.30,-.20]:[.38,.46,-.19]),.105,.105,.105);
 }
 r.model.userData.species=business?'mouse':dog?'dog':'cat';
 // Clone recolourable materials per cat, keeping customers and the preview independent.
 const palette=new Map();body.traverse(mesh=>{if(!mesh.material)return;const recolor=mat=>{const key=mat.color?.getHexString();if(!['eea34b','cd8038','f8cf8c'].includes(key))return mat;if(!palette.has(mat))palette.set(mat,{material:mat.clone(),key});return palette.get(mat).material};mesh.material=Array.isArray(mesh.material)?mesh.material.map(recolor):recolor(mesh.material)});
 r.setFurColors=colors=>{for(const entry of palette.values())entry.material.color.set(colors[entry.key==='eea34b'?0:entry.key==='cd8038'?1:2])};
 const shirts=new Set();for(const part of[torso,shirtDetails,r.limbs.leftArm,r.limbs.rightArm])part.traverse(mesh=>{if(Array.isArray(mesh.material)){mesh.material=mesh.material.map(mat=>{if(mat.color?.getHexString()!=='414242')return mat;const copy=mat.clone();shirts.add(copy);return copy})}else if(mesh.material?.color?.getHexString()==='414242'){mesh.material=mesh.material.clone();shirts.add(mesh.material)}});
 r.setShirtColor=color=>shirts.forEach(m=>m.color.set(color));
 const pants=new Set();for(const leg of[jeans,r.limbs.leftLeg,r.limbs.rightLeg])leg.traverse(mesh=>{if(mesh.material?.color?.getHexString()==='416c91'){mesh.material=mesh.material.clone();pants.add(mesh.material)}});
 r.setPantsColor=color=>pants.forEach(m=>m.color.set(color));
 // Shoes use independent materials so changing fur never recolours footwear.
 const shoes=new Set();for(const leg of[r.limbs.leftLeg,r.limbs.rightLeg])leg.traverse(mesh=>{if(mesh.material?.color?.getHexString()==='e9d8b8'){mesh.material=mesh.material.clone();shoes.add(mesh.material)}});
 r.setShoesColor=color=>shoes.forEach(m=>m.color.set(color));
 body.traverse(mesh=>{if(mesh.isMesh)mesh.receiveShadow=false});
 // Scale the dressed body as one unit so sleeves, apron, waistband and jeans stay fitted.
 // Head and accessories retain the approved proportions; 50 is the original body.
 const physique=group(body);physique.name='cat-physique';
 for(const part of [...body.children])if(part!==head&&part!==physique)physique.add(part);
 // The neck flares out below the collar; it slims and widens with the body so a slim cat's neck never pokes through its shirt.
 const neckSkin=headSkin.geometry.attributes.position,neckBase=neckSkin.array.slice();
 r.setBodySize=value=>{const size=typeof value==='number'&&Number.isFinite(value)?THREE.MathUtils.clamp(value,0,100):50,amount=(size-50)/50;physique.scale.set(1+amount*.20,1,1+amount*.14);
  for(let i=0;i<neckSkin.count;i++){const y=neckBase[i*3+1],w=1-THREE.MathUtils.smoothstep(y,-.40,-.22);neckSkin.setXYZ(i,neckBase[i*3]*(1+amount*.20*w),y,neckBase[i*3+2]*(1+amount*.14*w))}
  neckSkin.needsUpdate=true;headSkin.geometry.computeVertexNormals();headSkin.geometry.computeBoundingSphere()};
 r.setBodySize(50);
 r.update=dt=>{r.setExpression.update(dt);updateTrousers()};r.accessory=createCatAccessories(head,ears);r.tail=tail;r.head=head;r.ears=ears;return r}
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

// Business customers share the barista silhouette and animation joints.
const businessMice=[
 {fur:'#b3a69a',suit:'#535f70',tie:'#ac604b'},
 {fur:'#b18b70',suit:'#65755d',tie:'#d8ae63'},
 {fur:'#ddd1bb',suit:'#776574',tie:'#879cba'},
 {fur:'#858b94',suit:'#806b5e',tie:'#bc7d79'}
];
export function createBusinessMouseCustomer(index=0){
 const p=businessMice[((index%4)+4)%4],r=createBarista(false,p);
 r.setFurColors([p.fur,p.fur,'#ead8c2']);r.setShirtColor(p.suit);r.setPantsColor(p.suit);r.setShoesColor('#493b32');
 return r;
}
