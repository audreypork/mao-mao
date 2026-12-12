// Soft rounded-edge shapes shared by the station close-ups (same look as the coffee and sink close-ups).
export function roundRect(s,w,h,c){const x=w/2,y=h/2;s.moveTo(-x+c,-y);s.lineTo(x-c,-y);s.quadraticCurveTo(x,-y,x,-y+c);s.lineTo(x,y-c);s.quadraticCurveTo(x,y,x-c,y);s.lineTo(-x+c,y);s.quadraticCurveTo(-x,y,-x,y-c);s.lineTo(-x,-y+c);s.quadraticCurveTo(-x,-y,-x+c,-y);return s}
// A box with rounded corners and bevelled edges, centred like BoxGeometry.
export function softBox(THREE,w,h,d,r){r=Math.min(r,w*.45,h*.45,d*.45);const b=r*.55,c=Math.max(.001,Math.min(r-b,(w-2*b)*.49,(h-2*b)*.49));
 const g=new THREE.ExtrudeGeometry(roundRect(new THREE.Shape(),w-2*b,h-2*b,c),{depth:Math.max(.0005,d-2*b),bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:4,curveSegments:6});g.translate(0,0,-(d-2*b)/2);g.computeVertexNormals();return g}
// A cylinder (r1 top, r2 bottom) with rounded rims instead of razor edges, centred like CylinderGeometry.
export function softCyl(THREE,r1,r2,h,r,segments=40){r=Math.min(r,r1*.6,r2*.6,h*.45);const pts=[new THREE.Vector2(0,-h/2)],arc=(cx,cy,a0)=>{for(let i=0;i<=6;i++){const a=a0+i/6*Math.PI/2;pts.push(new THREE.Vector2(cx+Math.cos(a)*r,cy+Math.sin(a)*r))}};
 arc(r2-r,-h/2+r,-Math.PI/2);arc(r1-r,h/2-r,0);pts.push(new THREE.Vector2(0,h/2));return new THREE.LatheGeometry(pts,segments)}
// A rounded slab spanning x∈[x0,x1], z∈[z0,z1], height h (centred on y=0) whose sides can be "joined":
// a joined side runs a little past its edge into the neighbour, so two touching counters read as one smooth surface
// (the neighbour's flat top hides this slab's bevel) and only the outer edges and outer corners are rounded.
export function softSlab(THREE,x0,x1,z0,z1,h,b,corner,joined={}){
 // Joined caps end exactly on the shared edge: their bevels tuck under the neighbour, so no overlapping flat tops flicker as a seam.
 const ex=0,L=joined.left?x0-ex:x0+b,R=joined.right?x1+ex:x1-b,B=joined.back?z0-ex:z0+b,F=joined.front?z1+ex:z1-b;
 const rad=(a,c)=>a&&c?Math.max(.001,Math.min(corner,(R-L)*.45,(F-B)*.45)):.001;
 // Corners in plan, going round: back-left, back-right, front-right, front-left. Shape y = -z.
 const bl=rad(!joined.left,!joined.back),br=rad(!joined.right,!joined.back),fr=rad(!joined.right,!joined.front),fl=rad(!joined.left,!joined.front);
 const s=new THREE.Shape();s.moveTo(L+fl,-F);s.lineTo(R-fr,-F);s.quadraticCurveTo(R,-F,R,-F+fr);s.lineTo(R,-B-br);s.quadraticCurveTo(R,-B,R-br,-B);s.lineTo(L+bl,-B);s.quadraticCurveTo(L,-B,L,-B-bl);s.lineTo(L,-F+fl);s.quadraticCurveTo(L,-F,L+fl,-F);
 const g=new THREE.ExtrudeGeometry(s,{depth:Math.max(.0005,h-2*b),bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:4,curveSegments:6});
 g.rotateX(-Math.PI/2);g.translate(0,-(h/2-b),0);g.computeVertexNormals();return g}
