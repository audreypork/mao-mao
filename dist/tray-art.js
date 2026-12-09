// The serving tray, shared by the café (carried by the cat) and the Upgrades picture.
// A soft rounded wooden tray with a rim all the way round.
export function trayArt(THREE,{wood,rim,width=1.1,depth=.62}){
 const g=new THREE.Group();
 const rounded=(w,d,r,path=new THREE.Shape())=>{const x=-w/2,y=-d/2;path.moveTo(x+r,y);path.lineTo(x+w-r,y);path.quadraticCurveTo(x+w,y,x+w,y+r);path.lineTo(x+w,y+d-r);path.quadraticCurveTo(x+w,y+d,x+w-r,y+d);path.lineTo(x+r,y+d);path.quadraticCurveTo(x,y+d,x,y+d-r);path.lineTo(x,y+r);path.quadraticCurveTo(x,y,x+r,y);return path};
 const flat=(shape,height,material,y)=>{const geometry=new THREE.ExtrudeGeometry(shape,{depth:height,bevelEnabled:true,bevelSize:.008,bevelThickness:.008,bevelSegments:3,curveSegments:10});geometry.rotateX(-Math.PI/2);const mesh=new THREE.Mesh(geometry,material);mesh.position.y=y;g.add(mesh);return mesh};
 flat(rounded(width,depth,.07),.025,wood,0);
 const wall=rounded(width,depth,.07),inner=.02;
 const hole=rounded(width-inner*2,depth-inner*2,.05,new THREE.Path());wall.holes.push(hole);
 flat(wall,.035,rim,.02);
 return g;
}
