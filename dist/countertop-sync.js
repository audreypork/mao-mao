// Check live transforms so drag previews and remote layout edits both invalidate.
export function createCountertopSync() {
 let previous=[];
 return function sync(counters,size) {
  const unchanged=previous.length===counters.length&&counters.every((model,i)=>{
   const old=previous[i],p=model.position;
   return old.model===model&&old.x===p.x&&old.y===p.y&&old.z===p.z&&old.angle===model.rotation.y&&old.size===size;
  });
  if(unchanged)return false;
  previous=counters.map(model=>({model,x:model.position.x,y:model.position.y,z:model.position.z,angle:model.rotation.y,size}));
  for(const model of counters){
   let left=.745,right=.745,back=.745,front=.745;
   const angle=model.rotation.y,cos=Math.cos(angle),sin=Math.sin(angle);
   for(const other of counters){
    if(other===model||Math.abs(other.position.y-model.position.y)>.001)continue;
    const wx=other.position.x-model.position.x,wz=other.position.z-model.position.z;
    const dx=wx*cos-wz*sin,dz=wx*sin+wz*cos;
    if(Math.abs(dz)<.001&&Math.abs(Math.abs(dx)-size)<.001){if(dx<0)left=size/2;else right=size/2}
    if(Math.abs(dx)<.001&&Math.abs(Math.abs(dz)-size)<.001){if(dz<0)back=size/2;else front=size/2}
   }
   // Rounded counters rebuild their own geometry so joined edges stay flush and only outer edges are soft.
   if(model.userData.reshape){model.userData.reshape({left,right,back,front,joined:{left:left!==.745,right:right!==.745,back:back!==.745,front:front!==.745}});continue}
   const top=model.userData.top;
   top.scale.set((left+right)/1.49,1,(back+front)/1.49);
   top.position.set((right-left)/2,top.position.y,(front-back)/2);
   const l=left>.745?left:.73,r=right>.745?right:.73,b=back>.745?back:.70,f=front>.745?front:.70;
   const cabinet=model.userData.cabinet;
   cabinet.scale.set((l+r)/1.46,1,(b+f)/1.40);
   cabinet.position.set((r-l)/2,cabinet.position.y,(f-b)/2);
  }
  return true;
 };
}
