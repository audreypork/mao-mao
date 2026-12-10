import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../dist/vendor/three.module.js';
import {stationArt} from '../dist/station-art.js';
import {customerOrderArt} from '../dist/customer-order-art.js';
import {outputArt} from '../dist/station-output.js';
const mat=(_name,color)=>new THREE.MeshStandardMaterial({color});
const mesh=(geometry,m,x,y,z,parent)=>{const o=new THREE.Mesh(geometry,m);o.position.set(x,y,z);parent.add(o);return o};
const art=stationArt({THREE,group:()=>new THREE.Group(),mat,M:{cream:mat('cream','#f5e9cb')},
 cylinder:(a,b,h,m,x,y,z,p)=>mesh(new THREE.CylinderGeometry(a,b,h),m,x,y,z,p),
 torus:(r,t,m,x,y,z,p)=>mesh(new THREE.TorusGeometry(r,t),m,x,y,z,p),
 box:(w,h,d,m,x,y,z,p)=>mesh(new THREE.BoxGeometry(w,h,d),m,x,y,z,p)});
for(const kind of ['coffee+matcha','coffee+matcha+ice','dirty-matcha-latte','dirty-iced-matcha-latte'])test('milk layer follows the ingredients in '+kind,()=>{
 const milk=kind.startsWith('dirty-'),colors=[];art.cup(false,true,kind).traverse(o=>{if(o.isMesh)colors.push(o.material.color.getHexString())});
 assert.equal(colors.includes('f5e9cb'),milk);assert.ok(colors.includes(milk?'90b34d':'42672c'));assert.ok(colors.includes('58301c'));
 for(const render of [customerOrderArt,outputArt])assert.equal(render(kind).includes('fill="#f5e9cb"'),milk);
});

for(const kind of ['iced-latte','iced-matcha-latte','dirty-iced-matcha-latte'])test(kind+' has no white foam dot or latte art',()=>{
 let art3d=false;art.cup(false,true,kind).traverse(o=>{if(o.userData.latteArt)art3d=true});
 assert.equal(art3d,false);assert.doesNotMatch(customerOrderArt(kind),/rx="7" ry="3.5"/);assert.doesNotMatch(outputArt(kind),/M16 15q5-4/);
});
test('plain matcha is dark green and milk matcha uses the original matcha green',()=>{
 for(const [kind,color] of [['matcha','42672c'],['matcha-latte','90b34d'],['iced-matcha-latte','90b34d']]){
  const colors=[];art.cup(false,true,kind).traverse(o=>{if(o.isMesh)colors.push(o.material.color.getHexString())});assert.ok(colors.includes(color));
 }
});

test('iced matcha order icons distinguish plain dark green from milk light green',()=>{
 const plain=customerOrderArt('iced-matcha'),milk=customerOrderArt('iced-matcha-latte');
 assert.match(plain,/fill="#274d24"/);assert.doesNotMatch(plain,/#90b34d/);
 assert.match(milk,/fill="#90b34d"/);assert.doesNotMatch(milk,/#274d24/);
 for(const svg of [plain,milk]){assert.match(svg,/#e4f7ff/);assert.doesNotMatch(svg,/rx="7" ry="3.5"/)}
});

test('hot latte gets latte art, iced drinks get ice and a straw, and the dirty cup has no rim ring',()=>{
 const find=(cup,key)=>{let n=0;cup.traverse(o=>{if(o.userData[key])n++});return n};
 assert.equal(find(art.cup(false,true,'latte'),'latteArt'),1);assert.equal(find(art.cup(false,true,'matcha-latte'),'latteArt'),1);assert.equal(find(art.cup(false,true,'matcha'),'latteArt'),0);assert.equal(find(art.cup(false,true,'dirty-matcha-latte'),'latteArt'),1);assert.equal(find(art.cup(false,true,'coffee'),'latteArt'),0);
 assert.equal(find(art.cup(false,true,'iced-coffee'),'straw'),1);assert.equal(find(art.cup(false,true,'latte'),'straw'),0);
 const dirty=art.cup(true);assert.equal(find(dirty,'dirt'),1);let torus=0;dirty.traverse(o=>{if(o.geometry?.type==='TorusGeometry'&&!o.userData.cupHandle)torus++});assert.equal(torus,0);
});

test('the mystery drink is murky, has its own colour and never steams',()=>{
 const cup=art.cup(false,true,'mystery'),colors=[];let steam=false,mystery=false;
 cup.traverse(o=>{if(o.userData.steam)steam=true;if(o.userData.mystery)mystery=true;if(o.isMesh)colors.push(o.material.color.getHexString())});
 assert.equal(steam,false);assert.equal(mystery,true);
 for(const kind of ['coffee','latte','matcha','matcha-latte']){const other=[];art.cup(false,true,kind).traverse(o=>{if(o.userData.ingredientLayer)other.push(o.material.color.getHexString())});assert.ok(!other.includes('7a7155'))}
 assert.ok(colors.includes('7a7155'));
});
test('dirty cup layers draw after the glass so they cannot flicker',()=>{
 art.cup(true).traverse(o=>{if(o.isMesh&&o.parent?.userData.dirt)assert.ok(o.renderOrder>=1)});
});
