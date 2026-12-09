import {cupGlass} from './cup-glass.js?v=barista-handoff1';
// The café's round glass mug. Every cup in the game (counter, carried, customers,
// machine close-ups, sink) uses this one shape, in "cup units" (0.18 tall).
// Station art scales it by 1.25; close-ups scale it up to their own size.
export const CUP={outer:[[0,0],[.058,0],[.07,.008],[.092,.04],[.102,.08],[.1,.12],[.092,.165],[.088,.18]],wall:.009,base:.024,height:.18};
const lerpProfile=(points,y)=>{for(let i=1;i<points.length;i++){const [r0,y0]=points[i-1],[r1,y1]=points[i];if(y<=y1)return r0+(r1-r0)*((y-y0)/((y1-y0)||1))}return points.at(-1)[0]};
export const cupOuterRadius=y=>lerpProfile(CUP.outer,y);
// Inside wall radius, nudged in so liquid never pokes through the glass.
export const cupInnerRadius=y=>cupOuterRadius(y)-CUP.wall-.0015;
export const CUP_INSIDE={bottom:CUP.base,top:CUP.height};

export function createCupShell(THREE,material=cupGlass(THREE)){
 const g=new THREE.Group(),{outer,wall,base,height}=CUP,top=outer.at(-1);
 // Closed profile: outside up, soft rounded lip, inside down, flat inner floor.
 const profile=[...outer];
 for(let i=1;i<=6;i++){const a=Math.PI*i/6;profile.push([top[0]-wall/2+Math.cos(a)*wall/2,top[1]+Math.sin(a)*wall*.5])}
 profile.push(...outer.filter(([,y])=>y>=base).map(([r,y])=>[r-wall,y]).reverse(),[outer.find(([,y])=>y>=base)[0]-wall-.004,base],[0,base]);
 const shell=new THREE.Mesh(new THREE.LatheGeometry(profile.map(([x,y])=>new THREE.Vector2(x,y)),48),material);shell.userData.cupShell=true;g.add(shell);
 const handleY=height*.55,handle=new THREE.Mesh(new THREE.TorusGeometry(height*.27,.013,12,28,Math.PI),material);
 handle.position.set(cupOuterRadius(handleY)-.006,handleY,0);handle.rotation.z=-Math.PI/2;handle.userData.cupHandle=true;g.add(handle);
 return g;
}

// Used-cup residue: a soft milky-brown film in the lower half, a puddle and a few
// smudges. No hard rim ring. setResidue(0..1) fades it while washing.
export function createCupDirt(THREE){
 const g=new THREE.Group(),{bottom,top}=CUP_INSIDE,line=bottom+(top-bottom)*.5;
 const film=new THREE.MeshStandardMaterial({color:'#76563f',roughness:.8,transparent:true,opacity:.34,depthWrite:false,side:THREE.DoubleSide});
 const puddle=new THREE.MeshStandardMaterial({color:'#5e3d27',roughness:.55,transparent:true,opacity:.7,depthWrite:false});
 // Draw after the glass in a fixed order: transparent layers that share a centre
 // otherwise swap sort order as the cup moves and flicker.
 const add=(geometry,material,order=1)=>{const m=new THREE.Mesh(geometry,material);m.renderOrder=order;g.add(m);return m};
 // Film on the inside wall whose top edge wobbles, so it reads as a drained drink.
 const segments=48,rows=8,positions=[],index=[];
 for(let j=0;j<=rows;j++)for(let i=0;i<=segments;i++){const a=i/segments*Math.PI*2,edge=line+(Math.sin(a*3)*.5+Math.sin(a*5+1)*.3)*.018,y=bottom+(edge-bottom)*j/rows,r=cupInnerRadius(y)-.0005;positions.push(Math.cos(a)*r,y,Math.sin(a)*r)}
 for(let j=0;j<rows;j++)for(let i=0;i<segments;i++){const k=j*(segments+1)+i;index.push(k,k+segments+1,k+1,k+1,k+segments+1,k+segments+2)}
 const wall=new THREE.BufferGeometry();wall.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));wall.setIndex(index);wall.computeVertexNormals();
 add(wall,film).userData.dirtFilm=true;
 const floor=add(new THREE.CircleGeometry(cupInnerRadius(bottom),40),film);floor.rotation.x=-Math.PI/2;floor.position.y=bottom+.0015;
 const pool=add(new THREE.CircleGeometry(cupInnerRadius(bottom)*.72,32),puddle,2);pool.rotation.x=-Math.PI/2;pool.position.y=bottom+.004;pool.userData.dirtPuddle=true;
 g.userData.dirt=true;g.userData.puddle=pool;
 g.setResidue=amount=>{g.visible=amount>0;film.opacity=.34*amount;puddle.opacity=.7*amount};
 return g;
}
