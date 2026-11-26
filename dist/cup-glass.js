// Lightweight glass: no transmission render pass on mobile.
export function cupGlass(THREE){return new THREE.MeshStandardMaterial({color:'#d7edf0',roughness:.12,metalness:.08,transparent:true,opacity:.42,depthWrite:false})}
