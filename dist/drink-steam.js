// Lightweight rising wisps, shared by cups and station steamers.
export function createSteam(THREE,{height=.42,width=.10,count=5}={}){
 const root=new THREE.Group();root.userData.steam={height,width};
 const geometry=new THREE.SphereGeometry(.025,7,5);
 for(let i=0;i<count;i++){const material=new THREE.MeshBasicMaterial({color:'#fffaf0',transparent:true,opacity:0,depthWrite:false});const puff=new THREE.Mesh(geometry,material);puff.userData.steamOffset=i/count;root.add(puff)}return root;
}
export function animateSteam(root,time){root.traverseVisible(node=>{const settings=node.userData.steam;if(!settings)return;for(const puff of node.children){const t=(time*.5+puff.userData.steamOffset)%1;puff.position.set(Math.sin(t*5+puff.userData.steamOffset*9)*settings.width*.45,t*settings.height,Math.cos(t*4+puff.userData.steamOffset*6)*settings.width*.3);puff.scale.set(1+t*1.8,1.5+t*2,1+t*1.8);puff.material.opacity=Math.sin(t*Math.PI)*.42}})}
