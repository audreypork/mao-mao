import * as THREE from 'three';
import {GRID,centerOf,occupied} from './layout.js?v=barista-handoff1';
import {areaTiles} from './staff-area.js?v=worker-area1';
export function createStaffRangeArt({scene,canvas,getCamera,getWorkers,getArea,getLayout,getOccluders=()=>[]}){
 const root=new THREE.Group();root.visible=false;scene.add(root);
 const fill=new THREE.MeshBasicMaterial({color:'#89b5a1',transparent:true,opacity:.30,depthWrite:false,side:THREE.DoubleSide});
 const blocked=new THREE.MeshBasicMaterial({color:'#c9aa7c',transparent:true,opacity:.22,depthWrite:false,side:THREE.DoubleSide});
 const edge=new THREE.LineBasicMaterial({color:'#416e59',transparent:true,opacity:.9,depthWrite:false});
 const geo=new THREE.PlaneGeometry(GRID.size-.055,GRID.size-.055),edges=new THREE.EdgesGeometry(geo);
 const cells=Array.from({length:49},()=>{const cell=new THREE.Group(),mesh=new THREE.Mesh(geo,fill),outline=new THREE.LineSegments(edges,edge);cell.add(mesh,outline);cell.rotation.x=-Math.PI/2;root.add(cell);return{cell,mesh}});
 const caption=document.createElement('div');caption.hidden=true;caption.style.cssText='position:fixed;pointer-events:none;z-index:20;padding:8px 12px;border-radius:10px;background:#fff9eb;color:#385444;font:var(--weight-body) 14px var(--font-body);box-shadow:0 2px 8px #0002';document.body.append(caption);
 const broadPhase=new THREE.Sphere(new THREE.Vector3(),1.1);
 const ray=new THREE.Raycaster(),pointer=new THREE.Vector2();let cursor=null;
 canvas.addEventListener('pointermove',e=>{cursor={x:e.clientX,y:e.clientY}});
 canvas.addEventListener('pointerleave',()=>{cursor=null;root.visible=false;caption.hidden=true});
 window.addEventListener('blur',()=>{cursor=null;root.visible=false;caption.hidden=true});
 return{update(enabled){
  root.visible=false;caption.hidden=true;if(!enabled||(!cursor&&document.pointerLockElement!==canvas))return;
  const rect=canvas.getBoundingClientRect();
  pointer.set(document.pointerLockElement===canvas?0:(cursor.x-rect.left)/rect.width*2-1,document.pointerLockElement===canvas?0:1-(cursor.y-rect.top)/rect.height*2);
  ray.setFromCamera(pointer,getCamera());
  let selected=null,nearest=Infinity;
  const workers=getWorkers();for(const worker of workers){
   broadPhase.center.copy(worker.model.position);broadPhase.center.y+=.8;if(!ray.ray.intersectsSphere(broadPhase))continue;
   // Visible meshes only: hidden expression variants must not intercept hover.
   const meshes=[];worker.model.updateWorldMatrix(true,true);worker.model.traverseVisible(o=>{if(o.isMesh)meshes.push(o)});
   const hit=ray.intersectObjects(meshes,false)[0];if(hit&&hit.distance<nearest){nearest=hit.distance;selected=worker.id}
  }
  if(!selected)return;const obstruction=ray.intersectObjects(getOccluders(),true)[0];if(obstruction&&obstruction.distance<nearest)return;const area=getArea(selected),tiles=areaTiles(area),layout=getLayout();root.visible=tiles.length>0;
  if(root.visible){caption.hidden=false;caption.textContent=(workers.find(w=>w.id===selected)?.name??'Barista')+' · '+area.size+'×'+area.size+' movement area';caption.style.left=Math.max(8,Math.min(innerWidth-250,(document.pointerLockElement===canvas?rect.left+rect.width/2:cursor.x)+16))+'px';caption.style.top=Math.max(8,Math.min(innerHeight-50,(document.pointerLockElement===canvas?rect.top+rect.height/2:cursor.y)+16))+'px'}
  cells.forEach(({cell,mesh},i)=>{const tile=tiles[i];cell.visible=!!tile;if(!tile)return;const at=centerOf(tile.column,tile.row);cell.position.set(at.x,.113,at.z);mesh.material=occupied(layout,tile.column,tile.row)?blocked:fill});
 }};
}
