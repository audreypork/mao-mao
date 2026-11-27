import {ingredients,cupFromIngredients,isColdMilkCup} from './recipes.js?v=barista-handoff1';
import {drinkColor,hasEspressoMatcha,hasMilk,hasFoam} from './drinks.js?v=barista-handoff1';
// Production records describe the eventual drink. While a station is preparing
// its ingredient, show the ingredients that are physically already in the cup.
export function visibleCup(type,production){
 if(!production)return 'clean';
 const ready=type==='coffee'?!production.manual&&production.remaining<=0:!!production.poured;
 if(ready)return production.drink??type;
 const input=ingredients(production.inputCup)??[],final=ingredients(production.drink)??[type];
 const present=final.filter(i=>i!==type||input.includes(i));
 const kind=cupFromIngredients(present)??'clean';
 return present.includes('milk')&&!present.includes('ice')&&(isColdMilkCup(production.inputCup)||isColdMilkCup(production.drink))?'cold:'+kind:kind;
}
export function cupLayers(kind){
 if(kind==='clean'||!kind)return [];
 if(kind==='milk'||kind==='cold:milk')return[{bottom:0,top:1,color:'#f5e9cb'}];
 if(!ingredients(kind))return [];
 if(hasEspressoMatcha(kind))return hasMilk(kind)?[{bottom:0,top:.33,color:'#f5e9cb'},{bottom:.33,top:.75,color:'#90b34d'},{bottom:.75,top:1,color:'#58301c'}]:[{bottom:0,top:.75,color:'#42672c'},{bottom:.75,top:1,color:'#58301c'}];
 return[{bottom:0,top:1,color:drinkColor(kind)}];
}
// Shared liquid geometry for station and close-up cups. No per-frame rebuilding.
export function createCupContents(THREE,{bottom=.05,top=.168,radiusBottom=.065,radiusTop=.083}={}){
 const group=new THREE.Group();let current;
 const material=color=>new THREE.MeshStandardMaterial({color,roughness:.65});
 function mesh(geometry,color,x,y,z){const m=new THREE.Mesh(geometry,material(color));m.position.set(x,y,z);group.add(m);return m}
 group.setCup=kind=>{if(kind===current)return;current=kind;
  for(const m of [...group.children]){group.remove(m);m.geometry.dispose();m.material.dispose()}
  group.userData.cup=kind;const layers=cupLayers(kind),height=top-bottom;group.visible=layers.length>0;if(!layers.length)return;
  const radius=t=>radiusBottom+(radiusTop-radiusBottom)*t;
  for(const layer of layers){const low=bottom+height*layer.bottom,high=bottom+height*layer.top;const body=mesh(new THREE.CylinderGeometry(radius(layer.top),radius(layer.bottom),high-low,40),layer.color,0,(low+high)/2,0);body.userData.ingredientLayer=true}
  const surfaceColor=kind==='milk'||kind==='cold:milk'?'#f5e9cb':drinkColor(kind);
  const surface=mesh(new THREE.CylinderGeometry(radiusTop,radiusTop,height*.04,40),surfaceColor,0,top,0);surface.userData.drinkSurface=true;
  if(hasEspressoMatcha(kind)){const espresso=mesh(new THREE.CircleGeometry(radiusTop*.98,32,0,Math.PI),'#58301c',0,top+height*.07,0);espresso.rotation.x=-Math.PI/2}
  if(hasFoam(kind))mesh(new THREE.CylinderGeometry(radiusTop*.42,radiusTop*.42,height*.025,32),'#fff1d3',0,top+height*.05,0);
  if(ingredients(kind)?.includes('ice'))for(const [x,z] of [[-.42,.18],[.30,-.30]]){const ice=mesh(new THREE.BoxGeometry(radiusTop*.54,height*.21,radiusTop*.54),'#d4edf1',x*radiusTop,top+height*.14,z*radiusTop);ice.userData.ice=true}
 };
 return group;
}
