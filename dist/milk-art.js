import {applyCanvasFont} from './fonts.js?v=fonts1';
import * as THREE from 'three';
import {softBox} from './soft-shapes.js?v=soft1';
// Soft rounded carton (like the coffee and sink close-ups): rounded body, bevelled gable roof and cap, no hard box edges.
export function milkCarton(){
 const g=new THREE.Group(),cream=new THREE.MeshStandardMaterial({color:'#fff6de',roughness:.6}),blue=new THREE.MeshStandardMaterial({color:'#568dad',roughness:.6});
 const add=(geometry,m,x,y,z)=>{const a=new THREE.Mesh(geometry,m);a.position.set(x,y,z);a.castShadow=true;a.receiveShadow=true;g.add(a);return a};
 add(softBox(THREE,.25,.39,.22,.035),cream,0,.195,0);add(softBox(THREE,.256,.14,.226,.03),blue,0,.15,0);
 // Gable roof with soft bevelled edges, sitting snug on the rounded body.
 const triangle=new THREE.Shape();triangle.moveTo(-.112,.372);triangle.lineTo(0,.488);triangle.lineTo(.112,.372);triangle.closePath();
 const roofGeometry=new THREE.ExtrudeGeometry(triangle,{depth:.19,bevelEnabled:true,bevelThickness:.012,bevelSize:.012,bevelSegments:4,curveSegments:4});roofGeometry.translate(0,0,-.095);roofGeometry.computeVertexNormals();add(roofGeometry,cream,0,0,0);
 add(softBox(THREE,.03,.04,.2,.014),blue,0,.505,0);
 const c=document.createElement('canvas');c.width=256;c.height=256;const ctx=c.getContext('2d');ctx.fillStyle='#568dad';ctx.fillRect(0,0,256,256);ctx.fillStyle='#fff6de';ctx.textAlign='center';applyCanvasFont(ctx,'heading',48);ctx.fillText('MILK',128,111);applyCanvasFont(ctx,'body',28);ctx.fillText('REGULAR',128,160);const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;
 const label=new THREE.Mesh(new THREE.PlaneGeometry(.215,.125),new THREE.MeshBasicMaterial({map:tex}));label.position.set(0,.15,.1145);g.add(label);g.userData.labelTexture=tex;return g;
}
export function milkJug(){const g=new THREE.Group(),steel=new THREE.MeshStandardMaterial({color:'#b8c9c7',metalness:.65,roughness:.25});
 const profile=[[0,0],[.19,0],[.24,.40],[.22,.42],[.20,.39],[.16,.04],[0,.04]].map(p=>new THREE.Vector2(...p));g.add(new THREE.Mesh(new THREE.LatheGeometry(profile,40),steel));
 const handle=new THREE.Mesh(new THREE.TorusGeometry(.16,.027,12,30),steel);handle.position.set(.29,.23,0);g.add(handle);
 const spout=new THREE.Mesh(new THREE.ConeGeometry(.1,.18,3),steel);spout.rotation.z=-Math.PI/2;spout.position.set(-.23,.39,0);g.add(spout);
 const liquid=new THREE.Mesh(new THREE.CylinderGeometry(.195,.195,.012,40),new THREE.MeshStandardMaterial({color:'#fff6df',roughness:.38}));liquid.position.y=.2;g.add(liquid);g.userData.liquid=liquid;
 const fillLine=new THREE.Mesh(new THREE.TorusGeometry(.195,.007,8,40),new THREE.MeshStandardMaterial({color:'#d2ac67'}));fillLine.rotation.x=Math.PI/2;fillLine.position.y=.30;g.add(fillLine);
 const foam=new THREE.Group();liquid.add(foam);for(let i=0;i<9;i++){const bubble=new THREE.Mesh(new THREE.SphereGeometry(.016,10,8),new THREE.MeshStandardMaterial({color:'#fffdf1'}));const a=i*2.4,r=.04+(i%3)*.045;bubble.position.set(Math.sin(a)*r,.01,Math.cos(a)*r);bubble.scale.y=.25;foam.add(bubble)}g.userData.foam=foam;g.traverse(m=>{if(m.isMesh)m.castShadow=true});return g;
}
