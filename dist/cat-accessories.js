import * as THREE from 'three';
export function createCatAccessories(head){
 const root=new THREE.Group();head.add(root);const items=new Map();let spinner=null,selected='none';
 const mat=color=>new THREE.MeshStandardMaterial({color,roughness:.85});
 function mesh(parent,geometry,color,x=0,y=0,z=0){const m=new THREE.Mesh(geometry,mat(color));m.position.set(x,y,z);m.castShadow=true;parent.add(m);return m}
 function oval(parent,color,x,y,z,a,b,c){const m=mesh(parent,new THREE.SphereGeometry(1,24,16),color,x,y,z);m.scale.set(a,b,c);return m}
 function item(id){const g=new THREE.Group();g.visible=false;root.add(g);items.set(id,g);return g}
 const bow=item('bow');bow.position.set(-.22,.34,.12);bow.rotation.z=.25;for(const s of [-1,1]){const loop=oval(bow,'#c96883',s*.09,0,0,.10,.069,.045);loop.rotation.z=s*.3;const end=mesh(bow,new THREE.CapsuleGeometry(.024,.09,4,12),'#b85874',s*.04,-.085,-.012);end.rotation.z=-s*.35}oval(bow,'#e79aab',0,0,.01,.04,.047,.046);
 const rainbow=item('spinner');const colors=['#dc6d70','#eaaa58','#e9cf68','#84ab80','#739ec0','#a789bc'];colors.forEach((color,i)=>{const m=mesh(rainbow,new THREE.SphereGeometry(.29,12,12,i*Math.PI/3,Math.PI/3,0,Math.PI/2),color,0,.30,-.025);m.scale.y=.56});mesh(rainbow,new THREE.CylinderGeometry(.018,.018,.12,12),'#e4c383',0,.51,-.025);spinner=new THREE.Group();spinner.position.set(0,.58,-.025);rainbow.add(spinner);oval(spinner,'#e3696b',-.09,0,0,.145,.012,.037);oval(spinner,'#73b4bc',.09,0,0,.145,.012,.037);oval(spinner,'#e8c876',0,.014,0,.023,.022,.023);
 const frog=item('frog');const band=mesh(frog,new THREE.TorusGeometry(.31,.023,8,40,Math.PI),'#669d64',0,.20,-.02);for(const s of [-1,1]){oval(frog,'#81b16d',s*.18,.41,.075,.094,.09,.072);oval(frog,'#f1eed4',s*.18,.426,.132,.059,.062,.018);oval(frog,'#293b2b',s*.18,.437,.150,.026,.034,.01)}
 const beanie=item('beanie');const crown=mesh(beanie,new THREE.SphereGeometry(.255,32,16,0,Math.PI*2,0,Math.PI/2),'#9a7aab',0,.29,-.03);crown.scale.y=.72;const cuff=mesh(beanie,new THREE.CylinderGeometry(.259,.262,.075,32),'#826392',0,.295,-.03);for(let i=0;i<24;i++){const a=i/24*Math.PI*2;const rib=mesh(beanie,new THREE.CapsuleGeometry(.005,.06,3,6),'#ad8eba',Math.sin(a)*.262,.295,Math.cos(a)*.262-.03)}oval(beanie,'#ab8bbb',0,.49,-.03,.06,.05,.06);
 const cap=item('cap');const top=mesh(cap,new THREE.SphereGeometry(.27,32,16,0,Math.PI*2,0,Math.PI/2),'#6e94a4',0,.29,-.035);top.scale.y=.58;oval(cap,'#527b8d',0,.288,.205,.27,.025,.18);oval(cap,'#e8d7b6',0,.35,.221,.042,.037,.008);for(const s of[-1,1])oval(cap,'#e8d7b6',s*.029,.378,.216,.015,.017,.008);
 return{set(id){selected=items.has(id)?id:'none';items.forEach((g,key)=>g.visible=key===selected)},update(dt){if(selected==='spinner')spinner.rotation.y+=dt*9},get selected(){return selected}};
}
