import {createCupContents} from './cup-contents.js?v=mystery-cup1';
import {createCupShell,createCupDirt} from './cup-model.js?v=mystery-cup1';
import {createSteam} from './drink-steam.js?v=barista-handoff1';
import {cupGlass} from './cup-glass.js?v=barista-handoff1';
import {isHotDrink} from './drinks.js?v=barista-handoff1';
export function stationArt({THREE,group,box,cylinder,torus,pipe,M,mat,label}){
 const steel=mat('stationSteel','#aab8b5',.27,.65),dark=mat('basin','#536b69',.35,.3);
 // Soft rounded edges for the coffee machine and grinder, matching the coffee close-up.
 function softBox(w,h,d,r){r=Math.min(r,w*.45,h*.45,d*.45);const b=r*.55,c=Math.max(.0005,Math.min(r-b,(w-2*b)*.49,(h-2*b)*.49)),x=w/2-b,y=h/2-b,sh=new THREE.Shape();
  sh.moveTo(-x+c,-y);sh.lineTo(x-c,-y);sh.quadraticCurveTo(x,-y,x,-y+c);sh.lineTo(x,y-c);sh.quadraticCurveTo(x,y,x-c,y);sh.lineTo(-x+c,y);sh.quadraticCurveTo(-x,y,-x,y-c);sh.lineTo(-x,-y+c);sh.quadraticCurveTo(-x,-y,-x+c,-y);
  const geo=new THREE.ExtrudeGeometry(sh,{depth:Math.max(.0005,d-2*b),bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:3,curveSegments:4});geo.translate(0,0,-(d-2*b)/2);geo.computeVertexNormals();return geo}
 function softCyl(r1,r2,h,r){r=Math.min(r,r1*.6,r2*.6,h*.45);const pts=[new THREE.Vector2(0,-h/2)],arc=(cx,cy,a0)=>{for(let i=0;i<=4;i++){const a=a0+i/4*Math.PI/2;pts.push(new THREE.Vector2(cx+Math.cos(a)*r,cy+Math.sin(a)*r))}};
  arc(r2-r,-h/2+r,-Math.PI/2);arc(r1-r,h/2-r,0);pts.push(new THREE.Vector2(0,h/2));return new THREE.LatheGeometry(pts,28)}
 const rbox=(w,h,d,m,x,y,z,p,r)=>{const o=box(w,h,d,m,x,y,z,p);o.geometry.dispose();o.geometry=softBox(w,h,d,r);return o};
 const rcyl=(r1,r2,h,m,x,y,z,p,r)=>{const o=cylinder(r1,r2,h,m,x,y,z,p);o.geometry.dispose();o.geometry=softCyl(r1,r2,h,r);return o};
 const matchaGreen=mat('matchaDrink','#90b34d',.65);
 const cupBlue=cupGlass(THREE);
 function cup(dirty=false,filled=false,kind='coffee'){const g=group();g.scale.setScalar(1.25);
 g.add(createCupShell(THREE,cupBlue));
 if(filled){const contents=createCupContents(THREE);contents.setCup(kind);g.userData.cupContents=contents;g.add(contents)}
 if(!filled&&dirty)g.add(createCupDirt(THREE));
 if(filled&&!dirty&&isHotDrink(kind)){const steam=createSteam(THREE);steam.position.y=.19;g.add(steam)}
 return g}

 function tray(g){box(1.12,.04,.94,steel,0,.025,0,g);for(const x of [-.55,.55])box(.025,.045,.94,steel,x,.065,0,g);for(const z of [-.46,.46])box(1.12,.045,.025,steel,0,.065,z,g)}
 function station(id){const g=group();if(id==='coffee'){
  // Same machine as the close-up (coffee-closeup.js): soft rounded edges, flat round top, red plinth under a steel drip tray.
  rbox(.98,.09,.90,steel,0,.065,0,g,.025);rbox(.864,.78,.367,M.red,0,.50,-.20,g,.04);rcyl(.34,.34,.08,M.red,0,.92,-.16,g,.025);
  rbox(.78,.05,.35,M.redDark,0,.15,.205,g,.018);rbox(.72,.02,.30,steel,0,.185,.205,g,.008);for(let i=0;i<12;i++)rbox(.024,.011,.26,dark,-.31+i*.057,.2,.205,g,.004);
  rcyl(.124,.124,.092,steel,-.12,.749,.151,g,.025);rbox(.243,.097,.216,steel,-.12,.803,.07,g,.03);g.userData.manualHandle=rbox(.086,.06,.35,M.black,-.12,.70,.33,g,.025);
  pipe([[.33,.80,-.02],[.45,.61,.16],[.43,.35,.28]],.019,steel,g);
  const gauge=rcyl(.085,.085,.022,M.cream,-.33,.79,.0,g,.008);gauge.rotation.x=Math.PI/2;const needle=box(.014,.065,.014,M.black,-.33,.80,.017,g);needle.rotation.z=.5;
  const light=new THREE.Mesh(new THREE.SphereGeometry(.03,16,12),mat('machineLight','#98bd7d'));light.position.set(.32,.80,.0);g.add(light)}
 if(id==='coffee'){rbox(.24,.035,.37,steel,-.61,.025,-.14,g,.012);rbox(.21,.40,.23,M.olive,-.61,.24,-.23,g,.035);rcyl(.115,.075,.20,steel,-.61,.54,-.23,g,.02);rcyl(.12,.12,.025,M.black,-.61,.65,-.23,g,.01);rbox(.10,.10,.12,steel,-.61,.35,-.075,g,.025);rbox(.11,.025,.17,M.black,-.61,.15,-.055,g,.01)}
 if(id==='cups'){box(1.05,.07,.70,M.wood,0,.04,0,g)}
 if(id==='matcha'){tray(g);box(.39,.065,.39,M.cream,-.27,.095,.12,g);box(.17,.01,.075,dark,-.27,.131,.25,g);cylinder(.18,.115,.14,M.oliveLight,-.27,.205,.10,g);cylinder(.16,.16,.008,M.green,-.27,.279,.10,g);cylinder(.14,.14,.29,M.olive,.28,.205,-.22,g);cylinder(.15,.15,.04,M.brass,.28,.37,-.22,g);const sign=label('MATCHA',.26);sign.position.set(.28,.22,-.071);g.add(sign);cylinder(.04,.045,.18,M.wood,.29,.15,.21,g);for(let i=0;i<10;i++){const a=i*Math.PI/5;pipe([[.29,.22,.21],[.29+Math.cos(a)*.11,.33,.21+Math.sin(a)*.11],[.29+Math.cos(a)*.065,.40,.21+Math.sin(a)*.065]],.008,M.cream,g)}}
 if(id==='matcha'){box(.18,.34,.19,M.cream,.48,.25,-.22,g);cylinder(.055,.055,.035,dark,.48,.44,-.22,g);pipe([[.48,.40,-.12],[.48,.40,.02],[.45,.24,.08]],.018,steel,g);cylinder(.085,.065,.12,steel,.45,.13,.08,g);const steamLabel=label('MILK',.18);steamLabel.position.set(.48,.28,-.115);g.add(steamLabel)}
 if(id==='matcha'){const automatic=group();g.add(automatic);g.userData.automatic=automatic;automatic.visible=false;box(.30,.62,.25,M.olive,-.27,.40,-.26,automatic);box(.36,.10,.58,steel,-.27,.74,-.06,automatic);cylinder(.025,.025,.42,steel,-.27,.50,.10,automatic);const sign=label('AUTO',.23);sign.position.set(-.27,.49,-.12);automatic.add(sign)}
 if(id==='sink'){
 g.userData.sink=true;
 // Thin flush rim with a real basin below countertop height.
 // One soft rounded steel rim (like the sink close-up) instead of four hard strips.
 {const rr=(sh,w,c)=>{const x=w/2;sh.moveTo(-x+c,-x);sh.lineTo(x-c,-x);sh.quadraticCurveTo(x,-x,x,-x+c);sh.lineTo(x,x-c);sh.quadraticCurveTo(x,x,x-c,x);sh.lineTo(-x+c,x);sh.quadraticCurveTo(-x,x,-x,x-c);sh.lineTo(-x,-x+c);sh.quadraticCurveTo(-x,-x,-x+c,-x);return sh};
  const rim=rr(new THREE.Shape(),1.11,.07);rim.holes.push(rr(new THREE.Path(),.91,.03));const geo=new THREE.ExtrudeGeometry(rim,{depth:.005,bevelEnabled:true,bevelThickness:.01,bevelSize:.01,bevelSegments:3,curveSegments:8});geo.rotateX(-Math.PI/2);
  const m=new THREE.Mesh(geo,steel);m.position.y=.003;m.castShadow=m.receiveShadow=true;g.add(m)}
 for(const x of [-.455,.455])rbox(.035,.29,.94,steel,x,-.15,0,g,.012);
 for(const z of [-.455,.455])rbox(.88,.29,.035,steel,0,-.15,z,g,.012);
 box(.89,.025,.89,dark,0,-.295,0,g);
 const water=mat('sinkWater','#268fba',.18,.12);
 water.transparent=true;water.opacity=.48;water.depthWrite=false;box(.875,.012,.875,water,0,-.065,0,g).userData.keepColor=true;
 rcyl(.06,.07,.035,steel,0,.033,-.51,g,.012);
 pipe([[0,.045,-.51],[0,.43,-.51],[0,.54,-.43],[0,.54,-.13],[0,.43,.01]],.026,steel,g);
 }
 if(id==='coffee'||id==='sink'){
  const automatic=group(),dual=group();g.add(automatic,dual);g.userData.automatic=automatic;g.userData.dual=dual;automatic.visible=dual.visible=false;
  if(id==='coffee'){
   rbox(.20,.08,.03,M.black,.15,.80,.0,automatic,.012);for(let i=0;i<3;i++)rbox(.04,.02,.012,M.oliveLight,.09+i*.06,.80,.016,automatic,.005);
   pipe([[-.60,.31,-.08],[-.50,.62,.05],[-.24,.80,.07]],.032,M.brass,automatic);
   rcyl(.10,.10,.092,steel,.18,.749,.151,dual,.022);rbox(.07,.05,.30,M.black,.18,.70,.31,dual,.02);
  }else{
   box(.27,.32,.21,M.olive,-.35,.18,-.55,automatic);box(.17,.07,.015,M.oliveLight,-.35,.24,-.437,automatic);
   pipe([[-.35,.32,-.49],[-.35,.43,-.22],[-.23,.43,.04],[-.23,.22,.04]],.035,M.brass,automatic);
   box(.035,.27,.88,steel,0,-.135,0,dual);
   pipe([[-.35,.32,-.49],[.23,.43,-.22],[.23,.43,.04],[.23,.22,.04]],.035,M.brass,dual);
   for(const x of [-.23,.23]){box(.32,.025,.52,steel,x,-.26,0,dual);for(let z=-.2;z<=.2;z+=.1)box(.28,.012,.018,dark,x,-.242,z,dual)}
   const triple=group();g.add(triple);g.userData.triple=triple;triple.visible=false;
   for(const x of [-.15,.15])box(.025,.27,.88,steel,x,-.135,0,triple);
   for(const x of [-.30,0,.30]){pipe([[-.35,.32,-.49],[x,.43,-.22],[x,.43,.04],[x,.22,.04]],.025,M.brass,triple);box(.23,.025,.52,steel,x,-.26,0,triple);for(let z=-.2;z<=.2;z+=.1)box(.21,.012,.018,dark,x,-.242,z,triple)}
  }
 }
 return g}
 function setLevel(model,level=0){if(model.userData.automatic)model.userData.automatic.visible=level>=1;if(model.userData.dual)model.userData.dual.visible=model.userData.sink?level===3:level>=2;if(model.userData.triple)model.userData.triple.visible=level>=4;if(model.userData.manualHandle)model.userData.manualHandle.visible=level<1}
 return{steam:()=>createSteam(THREE),cup,station,setLevel};
}
