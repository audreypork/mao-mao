// Café "vibe" pass (Dec 12): renders the scene to an offscreen buffer, then one fullscreen
// shader adds soft contact shadows (depth AO), tone maps, and colour-grades it brighter and
// juicier. Inspired by bright co-op party games; the café palette itself stays the same.
export const VIBE_PRESETS=Object.freeze({
 off:null,
 pop:{ao:0,aoRadius:0,saturation:1.04,vibrance:.55,contrast:1.12,lift:0,warmth:0,vignette:.1,shadowTint:[0,0,0]},
 soft:{ao:1,aoRadius:30,saturation:1.04,vibrance:.55,contrast:1.12,lift:0,warmth:0,vignette:.1,shadowTint:[-.015,-.005,.04]},
 sunny:{ao:1,aoRadius:30,saturation:1.04,vibrance:.55,contrast:1.1,lift:0,warmth:0,vignette:.1,shadowTint:[-.015,-.005,.04]}
});

const vertexShader=`varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`;
const fragmentShader=`
uniform sampler2D tColor;uniform sampler2D tDepth;uniform vec2 resolution;uniform mat4 projInv;
uniform float ao;uniform float aoRadius;uniform float saturation;uniform float vibrance;uniform float contrast;
uniform float lift;uniform float warmth;uniform float vignette;uniform vec3 shadowTint;
varying vec2 vUv;
vec3 viewPos(vec2 uv){float d=texture2D(tDepth,uv).x;vec4 p=projInv*vec4(vec3(uv,d)*2.-1.,1.);return p.xyz/p.w;}
// Normal-aware screen-space AO (SAO-style): flat floors and walls don't darken themselves,
// only creases, corners and the ground right under things do.
float occlusion(vec3 P,vec3 N){
 float occ=0.;
 for(int ring=1;ring<=3;ring++){float r=aoRadius*float(ring)/3.;
  for(int i=0;i<8;i++){float a=(float(i)+float(ring)*.37)*0.785398;vec2 suv=vUv+vec2(cos(a),sin(a))*r/resolution;
   if(texture2D(tDepth,suv).x>=.9999)continue;
   vec3 v=viewPos(suv)-P;float dist=max(length(v),1e-4);
   occ+=max(0.,dot(N,v/dist)-.12)*(1.-smoothstep(.35,.9,dist));}}
 return clamp(occ/24.*2.2,0.,1.);
}
void main(){
 vec4 tex=texture2D(tColor,vUv);vec3 c=tex.rgb;
 float o=0.;
 if(ao>0.&&texture2D(tDepth,vUv).x<.9999){vec3 P=viewPos(vUv);vec3 N=normalize(cross(dFdx(P),dFdy(P)));o=occlusion(P,N);}
 c*=1.-ao*o;
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 c=gl_FragColor.rgb;
 float l=dot(c,vec3(.2126,.7152,.0722));
 // cool, slightly purple shadows; warm highlights
 c+=shadowTint*(1.-smoothstep(.15,.7,l))+shadowTint*o*1.5;
 c+=vec3(warmth,warmth*.4,-warmth)*smoothstep(.4,1.,l);
 // boost colours that are already colourful; keep creams and whites clean
 float mx=max(c.r,max(c.g,c.b)),mn=min(c.r,min(c.g,c.b));float sat=(mx-mn)/max(mx,1e-3);
 c=mix(vec3(l),c,saturation+vibrance*smoothstep(.08,.45,sat));
 // deepen mids and shadows without blowing out the whites
 c=pow(max(c,0.),vec3(contrast))+lift;
 vec2 v=vUv-.5;c*=1.-vignette*smoothstep(.35,.85,length(v*vec2(1.15,1.)));
 gl_FragColor=vec4(clamp(c,0.,1.),1.);
}`;

export function createVibe({THREE,renderer,preset='soft'}){
 let params=VIBE_PRESETS[preset]??null,target=null,size=new THREE.Vector2();
 const material=new THREE.ShaderMaterial({vertexShader,fragmentShader,depthTest:false,depthWrite:false,uniforms:{
  tColor:{value:null},tDepth:{value:null},resolution:{value:new THREE.Vector2()},projInv:{value:new THREE.Matrix4()},
  ao:{value:0},aoRadius:{value:0},saturation:{value:1},vibrance:{value:0},contrast:{value:1},lift:{value:0},warmth:{value:0},vignette:{value:0},shadowTint:{value:new THREE.Vector3()}}});
 const quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2),material);quad.frustumCulled=false;
 const postScene=new THREE.Scene();postScene.add(quad);const postCamera=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
 function ensureTarget(){
  renderer.getDrawingBufferSize(size);
  if(target&&target.width===size.x&&target.height===size.y)return;
  target?.dispose();
  target=new THREE.WebGLRenderTarget(size.x,size.y,{type:THREE.HalfFloatType,samples:4,depthTexture:new THREE.DepthTexture(size.x,size.y)});
  material.uniforms.resolution.value.copy(size);
 }
 function apply(p){const u=material.uniforms;for(const k of Object.keys(p)){if(k==='shadowTint')u.shadowTint.value.set(...p[k]);else if(u[k])u[k].value=p[k]}}
 return{
  get preset(){return preset},
  set(name){preset=name;params=VIBE_PRESETS[name]??null},
  render(scene,camera){
   if(!params){renderer.render(scene,camera);return}
   ensureTarget();apply(params);
   renderer.setRenderTarget(target);renderer.render(scene,camera);renderer.setRenderTarget(null);
   const u=material.uniforms;u.tColor.value=target.texture;u.tDepth.value=target.depthTexture;
   u.projInv.value.copy(camera.projectionMatrixInverse);
   renderer.render(postScene,postCamera);
  }
 };
}
