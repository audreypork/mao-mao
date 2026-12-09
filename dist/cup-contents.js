import {ingredients,cupFromIngredients,isColdMilkCup} from './recipes.js?v=barista-handoff1';
import {drinkColor,hasFoam} from './drinks.js?v=barista-handoff1';
import {cupInnerRadius,CUP_INSIDE} from './cup-model.js?v=mystery-cup1';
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
const COLORS={milk:'#f5e9cb',espresso:'#58301c',coffee:'#65412b',latte:'#bd8b57',icedLatte:'#bd8b57',matcha:'#42672c',matchaMilk:'#90b34d',ice:'#d4edf1',foam:'#fff1d3',straw:'#dc8f69'};
// Darker tops: the gameplay camera looks down, so the surface is what reads.
const SURFACE={'#65412b':'#3f2315','#58301c':'#3f2315','#bd8b57':'#6e4126','#42672c':'#3c5f25','#90b34d':'#728e3a','#f5e9cb':'#efe3c4'};
const cupIngredients=kind=>kind==='milk'||kind==='cold:milk'?['milk']:ingredients(kind)??[];
// Layers from the bottom of the drink up, as fractions of the fill height.
// The tutorial's abandoned "mystery drink": murky and a bit gross, never steaming.
export const MYSTERY={body:'#7a7155',top:'#5a5538',bits:'#4f4a2a',bubble:'#d9d6b4'};
export function cupLayers(kind){
 if(kind==='clean'||!kind)return [];
 if(kind==='mystery')return [{bottom:0,top:1,color:MYSTERY.body}];
 const list=cupIngredients(kind);if(!list.length)return [];
 const has=i=>list.includes(i),stack=(parts)=>{const total=parts.reduce((a,[,w])=>a+w,0);let at=0;return parts.map(([color,w])=>{const layer={bottom:at/total,top:(at+w)/total,color};at+=w;return layer})};
 const matcha=has('milk')?COLORS.matchaMilk:COLORS.matcha;
 if(has('ice')){const parts=[];if(has('milk'))parts.push([COLORS.milk,.42]);if(has('matcha'))parts.push([matcha,has('coffee')?.3:.58]);if(has('coffee'))parts.push([has('matcha')?COLORS.espresso:has('milk')?COLORS.icedLatte:COLORS.coffee,has('milk')||has('matcha')?.28:.58]);return stack(parts)}
 if(has('coffee')&&has('matcha'))return stack([...(has('milk')?[[COLORS.milk,.3]]:[]),[matcha,.45],[COLORS.espresso,.25]]);
 if(has('matcha'))return stack([[matcha,1]]);
 if(has('coffee'))return stack([[drinkColor(kind),1]]);
 return stack([[COLORS.milk,1]]);
}
function heartGeometry(THREE,k){const s=new THREE.Shape();s.moveTo(0,-k*.9);s.bezierCurveTo(k*.15,-k*.6,k*1.05,-k*.25,k*.9,k*.3);s.bezierCurveTo(k*.8,k*.8,k*.2,k*.85,0,k*.35);s.bezierCurveTo(-k*.2,k*.85,-k*.8,k*.8,-k*.9,k*.3);s.bezierCurveTo(-k*1.05,-k*.25,-k*.15,-k*.6,0,-k*.9);return new THREE.ShapeGeometry(s,16)}
function softCube(THREE,size){const g=new THREE.BoxGeometry(size,size*.9,size,4,4,4),p=g.attributes.position,v=new THREE.Vector3();
 for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);v.lerp(v.clone().normalize().multiplyScalar(size*.62),.35);p.setXYZ(i,v.x,v.y,v.z)}g.computeVertexNormals();return g}
// Shared liquid for every cup, sized to the round glass mug in cup units.
// No per-frame rebuilding: setCup only rebuilds when the drink changes.
export function createCupContents(THREE){
 const group=new THREE.Group();let current;
 const material=(color,roughness=.6,extra={})=>new THREE.MeshStandardMaterial({color,roughness,...extra});
 function mesh(geometry,m,x=0,y=0,z=0){const o=new THREE.Mesh(geometry,m);o.position.set(x,y,z);group.add(o);return o}
 group.setCup=kind=>{if(kind===current)return;current=kind;
  for(const m of [...group.children]){group.remove(m);m.geometry.dispose();m.material.dispose()}
  group.userData.cup=kind;const layers=cupLayers(kind);group.visible=layers.length>0;if(!layers.length)return;
  const mystery=kind==='mystery',list=mystery?[]:cupIngredients(kind),iced=list.includes('ice'),{bottom,top}=CUP_INSIDE,fill=bottom+(top-bottom)*(iced?.84:.8);
  for(const layer of layers){const low=bottom+(fill-bottom)*layer.bottom,high=bottom+(fill-bottom)*layer.top;const body=mesh(new THREE.CylinderGeometry(cupInnerRadius(high),cupInnerRadius(low),high-low,40),material(layer.color),0,(low+high)/2,0);body.userData.ingredientLayer=true}
  const topColor=layers.at(-1).color,surface=mesh(new THREE.CircleGeometry(cupInnerRadius(fill),40),material(mystery?MYSTERY.top:iced?topColor:SURFACE[topColor]??topColor,mystery?.35:.7),0,fill+.0005,0);surface.rotation.x=-Math.PI/2;surface.userData.drinkSurface=true;
  if(!isColdMilkCup(kind)&&hasFoam(kind)){const art=mesh(heartGeometry(THREE,cupInnerRadius(fill)*.62),material(COLORS.foam,.8),0,fill+.0015,.004);art.rotation.set(-Math.PI/2,0,Math.PI/2);art.userData.latteArt=true}
  group.userData.mystery=mystery;if(mystery){
   for(const [x,z,s] of [[-.03,.018,1],[.022,-.028,.8],[.035,.03,.6],[-.008,-.04,.7]]){const bit=mesh(new THREE.SphereGeometry(.009*s,10,6),material(MYSTERY.bits,.9),x,fill+.001,z);bit.scale.set(1.4,.35,1)}
   for(const [x,z,s] of [[.01,.012,1],[-.036,-.016,.7],[.04,-.006,.55]]){const bubble=mesh(new THREE.SphereGeometry(.0065*s,10,8),material(MYSTERY.bubble,.25),x,fill+.002,z);bubble.scale.y=.7}}
  if(iced){const ice=material(COLORS.ice,.15,{transparent:true,opacity:.85});
   for(const [x,z,ry,dy] of [[-.03,.02,.4,0],[.028,.026,1.1,-.004],[.004,-.034,.2,.003]]){const cube=mesh(softCube(THREE,.042),ice.clone(),x,fill+.006+dy,z);cube.rotation.set(.25,ry,.15);cube.renderOrder=1;cube.userData.ice=true}
   const straw=mesh(new THREE.CylinderGeometry(.008,.008,.2,12),material(COLORS.straw,.5),.03,bottom+.105,-.02);straw.rotation.set(.12,0,-.22);straw.userData.straw=true}
 };
 return group;
}
