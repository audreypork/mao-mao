// Renders the café's real 3D glass mug (with the ordered drink inside) into a
// small transparent picture for the customer's order bubble. One shared
// renderer, one cached picture per drink kind.
const pictures=new Map();
let renderer;
export function orderDrinkPortrait(THREE,makeCup,kind,size=192){
 if(pictures.has(kind))return pictures.get(kind);
 renderer??=new THREE.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});
 renderer.setSize(size,size);renderer.setPixelRatio(1);renderer.setClearColor(0,0);
 renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1;
 const scene=new THREE.Scene();
 scene.add(new THREE.HemisphereLight('#fff4df','#b9a99a',2.4));
 const key=new THREE.DirectionalLight('#fff4e6',2.6);key.position.set(-2,4,5);scene.add(key);
 const fill=new THREE.DirectionalLight('#dbe8ff',1);fill.position.set(4,2,-2);scene.add(fill);
 const cup=makeCup(kind);cup.rotation.y=-.5;scene.add(cup);
 // Steam puffs read as a ghost blob at icon size, and would skew the framing.
 const steam=[];cup.traverse(node=>{if(node.userData.steam)steam.push(node)});for(const node of steam)node.parent.remove(node);
 cup.updateMatrixWorld(true);
 const box=new THREE.Box3().setFromObject(cup),centre=box.getCenter(new THREE.Vector3()),extent=box.getSize(new THREE.Vector3());
 const distance=Math.max(extent.x,extent.y,extent.z)*2.55,pitch=.5;centre.y+=extent.y*.08;
 const camera=new THREE.PerspectiveCamera(24,1,.01,20);camera.position.set(centre.x,centre.y+Math.sin(pitch)*distance,centre.z+Math.cos(pitch)*distance);camera.lookAt(centre);
 // Keep the picture's alpha correct where see-through glass sits over the drink.
 const restore=[];cup.traverse(node=>{for(const material of [node.material].flat()){if(!material?.transparent)continue;restore.push([material,material.blending,material.blendSrc,material.blendDst,material.blendSrcAlpha,material.blendDstAlpha]);Object.assign(material,{blending:THREE.CustomBlending,blendSrc:THREE.SrcAlphaFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.OneFactor,blendDstAlpha:THREE.OneMinusSrcAlphaFactor});material.needsUpdate=true}});
 renderer.render(scene,camera);
 for(const [material,blending,blendSrc,blendDst,blendSrcAlpha,blendDstAlpha] of restore){Object.assign(material,{blending,blendSrc,blendDst,blendSrcAlpha,blendDstAlpha});material.needsUpdate=true}
 const url=renderer.domElement.toDataURL('image/png');
 pictures.set(kind,url);return url;
}
