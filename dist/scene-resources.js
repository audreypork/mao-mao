// Call only for retired models. Materials supplied by the scene stay alive.
export function disposeModel(root,sharedMaterials=new Set()) {
 const geometries=new Set(),materials=new Set(),textures=new Set();
 root.removeFromParent();
 root.traverse(object=>{
  if(object.geometry)geometries.add(object.geometry);
  for(const material of object.material?(Array.isArray(object.material)?object.material:[object.material]):[]){
   if(!sharedMaterials.has(material))materials.add(material);
  }
 });
 for(const material of materials){
  for(const value of Object.values(material))if(value?.isTexture)textures.add(value);
 }
 // A private material can still reference a texture owned by the scene.
 for(const material of sharedMaterials)for(const value of Object.values(material))if(value?.isTexture)textures.delete(value);
 for(const geometry of geometries)geometry.dispose();
 for(const texture of textures)texture.dispose();
 for(const material of materials)material.dispose();
}
