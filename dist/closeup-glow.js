// Close-up hint glow: lights up the item to grab or the spot to drop on, instead of a dashed ring.
// A soft golden tint plus a bright diagonal shine that sweeps across the item every 1.5s.
// Each glowing object gets its own copies of its materials, so the glow never leaks onto other parts that share a paint.
const SWEEP_MS=1500,BAND=.16;
export function createCloseupGlow(THREE,color='#ffc95a'){
 const tracked=new Map(),glow=new THREE.Color(color),box=new THREE.Box3();
 function materials(target){
  if(!tracked.has(target)){const list=[],u={uSweepMin:{value:new THREE.Vector3()},uSweepMax:{value:new THREE.Vector3(1,1,1)},uSweepPhase:{value:-1},uSweepStrength:{value:0},uSweepColor:{value:new THREE.Color('#fff2c2')}};
   for(const obj of [].concat(target))obj.traverse(m=>{if(!m.isMesh||m.userData.noGlow)return;m.material=m.material.clone();if(!m.material.emissive)return;
    m.material.onBeforeCompile=shader=>{Object.assign(shader.uniforms,u);
     shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vSweepWorld;').replace('#include <project_vertex>','#include <project_vertex>\nvSweepWorld=(modelMatrix*vec4(transformed,1.0)).xyz;');
     shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vSweepWorld;uniform vec3 uSweepMin,uSweepMax,uSweepColor;uniform float uSweepPhase,uSweepStrength;')
      .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
       {vec3 n=clamp((vSweepWorld-uSweepMin)/max(uSweepMax-uSweepMin,vec3(1e-3)),0.0,1.0);float t=(n.x+n.y*1.3+(1.0-n.z)*.5)/2.8;
        totalEmissiveRadiance+=uSweepColor*uSweepStrength*smoothstep(${BAND.toFixed(2)},0.0,abs(t-uSweepPhase));}`)};
    m.material.customProgramCacheKey=()=>'closeup-sweep';m.material.needsUpdate=true;list.push({m:m.material,base:m.material.emissive.clone()})});
   tracked.set(target,{list,u})}
  return tracked.get(target);
 }
 // lit: [[target, strength 0..1], ...]; everything else that has glowed before is turned back off.
 function update(lit,now){
  const on=new Map(lit.filter(([t])=>t).map(([t,s])=>[t,s])),phase=-BAND+(now%SWEEP_MS)/SWEEP_MS*(1+2*BAND);
  for(const target of new Set([...tracked.keys(),...on.keys()])){const s=on.get(target)??0,{list,u}=materials(target);
   for(const {m,base} of list)m.emissive.copy(base).lerp(glow,Math.min(.55,s*.45));
   u.uSweepStrength.value=s?.55+.45*s:0;u.uSweepPhase.value=phase;
   if(s){box.makeEmpty();for(const obj of [].concat(target))box.expandByObject(obj);u.uSweepMin.value.copy(box.min);u.uSweepMax.value.copy(box.max)}}
 }
 return {update};
}
