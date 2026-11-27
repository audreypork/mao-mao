import {createSteam} from './drink-steam.js?v=hot-steam1';
import {cupGlass} from './cup-glass.js';
import {containsIngredient} from './recipes.js';
import {drinkColor,hasMilk,hasEspressoMatcha,hasFoam,isHotDrink} from './drinks.js?v=hot-steam1';
export function stationArt({THREE,group,box,cylinder,torus,pipe,M,mat,label}){
 const steel=mat('stationSteel','#aab8b5',.27,.65),dark=mat('basin','#536b69',.35,.3);
 const matchaGreen=mat('matchaDrink','#90b34d',.65);
 const cupBlue=cupGlass(THREE),cupStain=mat('cupStain','#95532d',.88);
 function cup(dirty=false,filled=false,kind='coffee'){const g=group();g.scale.setScalar(1.25);
 const profile=[[0,.01],[.082,.01],[.105,.19],[.094,.20],[.082,.185],[.064,.045],[0,.045]].map(([x,y])=>new THREE.Vector2(x,y));
 const shell=new THREE.Mesh(new THREE.LatheGeometry(profile,32),cupBlue);shell.castShadow=false;shell.receiveShadow=false;g.add(shell);
 torus(.094,.010,cupBlue,0,.195,0,g).rotation.x=Math.PI/2;
 torus(.056,.015,cupBlue,.118,.11,0,g);
 if(filled){
 const layered=hasEspressoMatcha(kind);
 const layers=layered?(hasMilk(kind)?[[.05,.09,'#f5e9cb'],[.09,.14,'#90b34d'],[.14,.17,'#58301c']]:[[.05,.14,'#42672c'],[.14,.17,'#58301c']]):[[.05,.168,drinkColor(kind)]];
 for(const [bottom,top,color] of layers){const radius=y=>.064+(y-.045)*.15;const body=cylinder(radius(top),radius(bottom),top-bottom,mat('cupLiquid-'+color,color,.65),0,(top+bottom)/2,0,g);if(!layered)body.userData.drinkSurface=true}
 const liquid=cylinder(.083,.083,.006,mat('drink-'+kind,drinkColor(kind),.65),0,.168,0,g);liquid.userData.drinkSurface=true;if(hasFoam(kind))cylinder(.035,.035,.003,M.cream,0,.174,0,g)}
 if(filled&&hasEspressoMatcha(kind)){
 // A broad espresso half-top remains visible beside green matcha and ice.
 const espresso=new THREE.Mesh(new THREE.CircleGeometry(.081,32,0,Math.PI),mat('dirtyMatchaEspresso','#58301c',.65));
 espresso.rotation.x=-Math.PI/2;espresso.position.y=.179;g.add(espresso);
 }
 if(filled&&containsIngredient(kind,'ice')){for(const [x,z] of [[-.035,.015],[.025,-.025]])box(.045,.025,.045,mat('ice','#d4edf1',.2),x,.185,z,g)}
 else if(dirty){
 // Broad residue stays legible from the isometric gameplay camera.
 torus(.094,.016,cupStain,0,.197,0,g).rotation.x=Math.PI/2;
 const stainedInside=new THREE.Mesh(new THREE.LatheGeometry([[.080,.18],[.065,.05]].map(([x,y])=>new THREE.Vector2(x,y)),32),cupStain);g.add(stainedInside);
 torus(.045,.011,M.coffee,0,.052,0,g).rotation.x=Math.PI/2;
 cylinder(.035,.035,.003,M.coffee,.012,.052,-.01,g);
 for(const [angle,end] of [[.5,.09],[2.4,.12],[4.5,.075]]){const points=[[.108,.192],[.105,.16],[.095,end]].map(([r,y])=>[Math.cos(angle)*r,y,Math.sin(angle)*r]);pipe(points,.013,cupStain,g)}
 }
 if(filled&&!dirty&&isHotDrink(kind)){const steam=createSteam(THREE);steam.position.y=.20;g.add(steam)}
 return g}

 function tray(g){box(1.12,.04,.94,steel,0,.025,0,g);for(const x of [-.55,.55])box(.025,.045,.94,steel,x,.065,0,g);for(const z of [-.46,.46])box(1.12,.045,.025,steel,0,.065,z,g)}
 function station(id){const g=group();if(id==='coffee'){box(.98,.10,.90,steel,0,.07,0,g);box(.84,.62,.34,M.red,0,.43,-.23,g);cylinder(.26,.26,.47,M.red,0,.58,-.22,g);box(.82,.08,.78,M.redDark,0,.14,.02,g);box(.63,.025,.38,steel,0,.20,.22,g);for(let x=-.24;x<.3;x+=.08)box(.015,.007,.30,dark,x,.217,.22,g);cylinder(.12,.12,.13,steel,-.12,.44,.06,g);g.userData.manualHandle=box(.08,.065,.35,M.black,-.12,.40,.24,g);pipe([[.30,.56,-.02],[.40,.44,.13],[.40,.25,.23]],.022,steel,g);const gauge=cylinder(.077,.077,.025,M.cream,.23,.66,-.04,g);gauge.rotation.x=Math.PI/2;box(.012,.06,.012,M.black,.23,.68,-.02,g)}
 if(id==='coffee'){box(.24,.035,.37,steel,-.61,.025,-.14,g);box(.21,.40,.23,M.olive,-.61,.24,-.23,g);cylinder(.115,.075,.20,steel,-.61,.54,-.23,g);cylinder(.12,.12,.025,M.black,-.61,.65,-.23,g);box(.10,.10,.12,steel,-.61,.35,-.075,g);box(.11,.025,.17,M.black,-.61,.15,-.055,g)}
 if(id==='cups'){box(1.05,.07,.70,M.wood,0,.04,0,g)}
 if(id==='matcha'){tray(g);box(.39,.065,.39,M.cream,-.27,.095,.12,g);box(.17,.01,.075,dark,-.27,.131,.25,g);cylinder(.18,.115,.14,M.oliveLight,-.27,.205,.10,g);cylinder(.16,.16,.008,M.green,-.27,.279,.10,g);cylinder(.14,.14,.29,M.olive,.28,.205,-.22,g);cylinder(.15,.15,.04,M.brass,.28,.37,-.22,g);const sign=label('MATCHA',.26);sign.position.set(.28,.22,-.071);g.add(sign);cylinder(.04,.045,.18,M.wood,.29,.15,.21,g);for(let i=0;i<10;i++){const a=i*Math.PI/5;pipe([[.29,.22,.21],[.29+Math.cos(a)*.11,.33,.21+Math.sin(a)*.11],[.29+Math.cos(a)*.065,.40,.21+Math.sin(a)*.065]],.008,M.cream,g)}}
 if(id==='matcha'){box(.18,.34,.19,M.cream,.48,.25,-.22,g);cylinder(.055,.055,.035,dark,.48,.44,-.22,g);pipe([[.48,.40,-.12],[.48,.40,.02],[.45,.24,.08]],.018,steel,g);cylinder(.085,.065,.12,steel,.45,.13,.08,g);const steamLabel=label('MILK',.18);steamLabel.position.set(.48,.28,-.115);g.add(steamLabel)}
 if(id==='matcha'){const automatic=group();g.add(automatic);g.userData.automatic=automatic;automatic.visible=false;box(.30,.62,.25,M.olive,-.27,.40,-.26,automatic);box(.36,.10,.58,steel,-.27,.74,-.06,automatic);cylinder(.025,.025,.42,steel,-.27,.50,.10,automatic);const sign=label('AUTO',.23);sign.position.set(-.27,.49,-.12);automatic.add(sign)}
 if(id==='sink'){
 g.userData.sink=true;
 // Thin flush rim with a real basin below countertop height.
 for(const x of [-.505,.505])box(.12,.025,1.13,steel,x,.005,0,g);
 for(const z of [-.505,.505])box(.89,.025,.12,steel,0,.005,z,g);
 for(const x of [-.455,.455])box(.035,.29,.94,steel,x,-.15,0,g);
 for(const z of [-.455,.455])box(.88,.29,.035,steel,0,-.15,z,g);
 box(.89,.025,.89,dark,0,-.295,0,g);
 const water=mat('sinkWater','#268fba',.18,.12);
 water.transparent=true;water.opacity=.48;water.depthWrite=false;box(.875,.012,.875,water,0,-.065,0,g);
 cylinder(.06,.06,.035,steel,0,.033,-.51,g);
 pipe([[0,.045,-.51],[0,.43,-.51],[0,.54,-.43],[0,.54,-.13],[0,.43,.01]],.026,steel,g);
 }
 if(id==='coffee'||id==='sink'){
  const automatic=group(),dual=group();g.add(automatic,dual);g.userData.automatic=automatic;g.userData.dual=dual;automatic.visible=dual.visible=false;
  if(id==='coffee'){
   box(.48,.18,.045,M.black,0,.66,-.03,automatic);for(let i=0;i<3;i++)box(.075,.035,.012,M.oliveLight,-.12+i*.12,.66,0,automatic);
   pipe([[-.60,.31,-.08],[-.48,.50,.08],[-.13,.50,.08]],.032,M.brass,automatic);
   cylinder(.10,.10,.13,steel,.22,.44,.06,dual);box(.09,.04,.12,M.black,.22,.355,.12,dual);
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
