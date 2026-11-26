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

for(const kind of ['iced-latte','matcha-latte','iced-matcha-latte'])test(kind+' has no white foam dot',()=>{
 const colors=[];art.cup(false,true,kind).traverse(o=>{if(o.isMesh)colors.push(o.material.color.getHexString())});
 assert.ok(!colors.includes('f5e9cb'));assert.doesNotMatch(customerOrderArt(kind),/rx="7" ry="3.5"/);assert.doesNotMatch(outputArt(kind),/M16 15q5-4/);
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
