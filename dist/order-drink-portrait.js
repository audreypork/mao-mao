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
 const distance=Math.max(extent.x,extent.y,extent.z)*2.9,pitch=.5;centre.y+=extent.y*.08;
 const camera=new THREE.PerspectiveCamera(24,1,.01,20);camera.position.set(centre.x,centre.y+Math.sin(pitch)*distance,centre.z+Math.cos(pitch)*distance);camera.lookAt(centre);
 // Keep the picture's alpha correct where see-through glass sits over the drink.
 const restore=[];cup.traverse(node=>{for(const material of [node.material].flat()){if(!material?.transparent)continue;restore.push([material,material.blending,material.blendSrc,material.blendDst,material.blendSrcAlpha,material.blendDstAlpha]);Object.assign(material,{blending:THREE.CustomBlending,blendSrc:THREE.SrcAlphaFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.OneFactor,blendDstAlpha:THREE.OneMinusSrcAlphaFactor});material.needsUpdate=true}});
 renderer.render(scene,camera);
 for(const [material,blending,blendSrc,blendDst,blendSrcAlpha,blendDstAlpha] of restore){Object.assign(material,{blending,blendSrc,blendDst,blendSrcAlpha,blendDstAlpha});material.needsUpdate=true}
 const url=cropToDrink(renderer.domElement);
 pictures.set(kind,url);return url;
}

// Trim the transparent edges so the bubble's padding alone sets the spacing.
function cropToDrink(source){
 const {width,height}=source,scratch=document.createElement('canvas');scratch.width=width;scratch.height=height;
 const context=scratch.getContext('2d');context.drawImage(source,0,0);
 const alpha=context.getImageData(0,0,width,height).data;let left=width,top=height,right=-1,bottom=-1;
 for(let y=0;y<height;y++)for(let x=0;x<width;x++)if(alpha[(y*width+x)*4+3]>8){if(x<left)left=x;if(x>right)right=x;if(y<top)top=y;if(y>bottom)bottom=y}
 if(right<0)return source.toDataURL('image/png');
 const trimmed=document.createElement('canvas');trimmed.width=right-left+1;trimmed.height=bottom-top+1;
 trimmed.getContext('2d').drawImage(source,left,top,trimmed.width,trimmed.height,0,0,trimmed.width,trimmed.height);
 return trimmed.toDataURL('image/png');
}
