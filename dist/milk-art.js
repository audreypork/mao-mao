import {applyCanvasFont} from './fonts.js?v=fonts1';
import * as THREE from 'three';
export function milkCarton(){
 const g=new THREE.Group(),cream=new THREE.MeshStandardMaterial({color:'#fff6de'}),blue=new THREE.MeshStandardMaterial({color:'#568dad'});
 const add=(w,h,d,m,x,y,z)=>{const a=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);a.position.set(x,y,z);a.castShadow=true;g.add(a);return a};
 add(.25,.39,.22,cream,0,.195,0);add(.254,.14,.224,blue,0,.15,0);
 const triangle=new THREE.Shape();triangle.moveTo(-.125,.39);triangle.lineTo(0,.51);triangle.lineTo(.125,.39);triangle.closePath();const roofGeometry=new THREE.ExtrudeGeometry(triangle,{depth:.22,bevelEnabled:false});roofGeometry.translate(0,0,-.11);g.add(new THREE.Mesh(roofGeometry,cream));
 add(.025,.035,.23,blue,0,.515,0);
 const c=document.createElement('canvas');c.width=256;c.height=256;const ctx=c.getContext('2d');ctx.fillStyle='#568dad';ctx.fillRect(0,0,256,256);ctx.fillStyle='#fff6de';ctx.textAlign='center';applyCanvasFont(ctx,'heading',48);ctx.fillText('MILK',128,111);applyCanvasFont(ctx,'body',28);ctx.fillText('REGULAR',128,160);const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;
 const label=new THREE.Mesh(new THREE.PlaneGeometry(.23,.14),new THREE.MeshBasicMaterial({map:tex}));label.position.set(0,.15,.114);g.add(label);g.userData.labelTexture=tex;return g;
}
export function milkJug(){const g=new THREE.Group(),steel=new THREE.MeshStandardMaterial({color:'#b8c9c7',metalness:.65,roughness:.25});
 const profile=[[0,0],[.19,0],[.24,.40],[.22,.42],[.20,.39],[.16,.04],[0,.04]].map(p=>new THREE.Vector2(...p));g.add(new THREE.Mesh(new THREE.LatheGeometry(profile,40),steel));
 const handle=new THREE.Mesh(new THREE.TorusGeometry(.16,.027,12,30),steel);handle.position.set(.29,.23,0);g.add(handle);
 const spout=new THREE.Mesh(new THREE.ConeGeometry(.1,.18,3),steel);spout.rotation.z=-Math.PI/2;spout.position.set(-.23,.39,0);g.add(spout);
 const liquid=new THREE.Mesh(new THREE.CylinderGeometry(.195,.195,.012,40),new THREE.MeshStandardMaterial({color:'#fff6df',roughness:.38}));liquid.position.y=.2;g.add(liquid);g.userData.liquid=liquid;
 const fillLine=new THREE.Mesh(new THREE.TorusGeometry(.195,.007,8,40),new THREE.MeshStandardMaterial({color:'#d2ac67'}));fillLine.rotation.x=Math.PI/2;fillLine.position.y=.30;g.add(fillLine);
 const foam=new THREE.Group();liquid.add(foam);for(let i=0;i<9;i++){const bubble=new THREE.Mesh(new THREE.SphereGeometry(.016,10,8),new THREE.MeshStandardMaterial({color:'#fffdf1'}));const a=i*2.4,r=.04+(i%3)*.045;bubble.position.set(Math.sin(a)*r,.01,Math.cos(a)*r);bubble.scale.y=.25;foam.add(bubble)}g.userData.foam=foam;g.traverse(m=>{if(m.isMesh)m.castShadow=true});return g;
}
