import * as THREE from 'three';
export function createCatAccessories(head,ears=[]){
 const root=new THREE.Group();head.add(root);const items=new Map();let spinner=null,selected='none',time=0;
 const mat=color=>new THREE.MeshStandardMaterial({color,roughness:.85});
 function mesh(parent,geometry,color,x=0,y=0,z=0){const m=new THREE.Mesh(geometry,mat(color));m.position.set(x,y,z);m.castShadow=true;parent.add(m);return m}
 function oval(parent,color,x,y,z,a,b,c){const m=mesh(parent,new THREE.SphereGeometry(1,24,16),color,x,y,z);m.scale.set(a,b,c);return m}
 function item(id){const g=new THREE.Group();g.visible=false;root.add(g);items.set(id,g);return g}
 const bow=item('bow');bow.position.set(-.30,.30,.085);bow.rotation.z=.25;for(const s of [-1,1]){const loop=oval(bow,'#c96883',s*.09,0,0,.10,.069,.045);loop.rotation.z=s*.3;const end=mesh(bow,new THREE.CapsuleGeometry(.024,.09,4,12),'#b85874',s*.04,-.085,-.012);end.rotation.z=-s*.35}oval(bow,'#e79aab',0,0,.01,.04,.047,.046);
 const rainbow=item('spinner');const colors=['#dc6d70','#eaaa58','#e9cf68','#84ab80','#739ec0','#a789bc'];colors.forEach((color,i)=>{const m=mesh(rainbow,new THREE.SphereGeometry(.29,12,12,i*Math.PI/3,Math.PI/3,0,Math.PI/2),color,0,.30,-.025);m.scale.y=.56});mesh(rainbow,new THREE.CylinderGeometry(.018,.018,.12,12),'#e4c383',0,.51,-.025);spinner=new THREE.Group();spinner.position.set(0,.58,-.025);rainbow.add(spinner);oval(spinner,'#e3696b',-.09,0,0,.145,.012,.037);oval(spinner,'#73b4bc',.09,0,0,.145,.012,.037);oval(spinner,'#e8c876',0,.014,0,.023,.022,.023);
 const frog=item('frog');tube(frog,'#669d64',[[-.445,.12,.16],[-.42,.21,.16],[-.34,.31,.14],[-.23,.385,.10],[-.13,.405,.085],[0,.415,.075],[.13,.405,.085],[.23,.385,.10],[.34,.31,.14],[.42,.21,.16],[.445,.12,.16]],.034);for(const s of [-1,1])mesh(frog,new THREE.SphereGeometry(.034,16,12),'#669d64',s*.445,.12,.16);// rounded band ends
 for(const s of [-1,1]){oval(frog,'#81b16d',s*.14,.48,.12,.111,.106,.085);oval(frog,'#f1eed4',s*.14,.499,.187,.070,.073,.021);oval(frog,'#293b2b',s*.14,.512,.208,.031,.040,.012)}
 const beanie=item('beanie');const crown=mesh(beanie,new THREE.SphereGeometry(.255,32,16,0,Math.PI*2,0,Math.PI/2),'#9a7aab',0,.29,-.03);crown.scale.y=.72;const cuff=mesh(beanie,new THREE.CylinderGeometry(.259,.262,.075,32),'#826392',0,.295,-.03);for(let i=0;i<24;i++){const a=i/24*Math.PI*2;const rib=mesh(beanie,new THREE.CapsuleGeometry(.005,.06,3,6),'#ad8eba',Math.sin(a)*.262,.295,Math.cos(a)*.262-.03)}oval(beanie,'#ab8bbb',0,.49,-.03,.06,.05,.06);
 const cap=item('cap');const capCrown=mesh(cap,new THREE.SphereGeometry(.285,40,20,0,Math.PI*2,0,Math.PI/2),'#6e94a4',0,.285,-.03);capCrown.scale.y=.74;const band=mesh(cap,new THREE.TorusGeometry(.282,.02,10,48),'#5d8597',0,.287,-.03);band.rotation.x=Math.PI/2;const capButton=oval(cap,'#5d8597',0,.493,-.03,.03,.018,.03);const brim=mesh(cap,new THREE.SphereGeometry(1,32,12,0,Math.PI),'#5d8597',0,.292,.12);brim.scale.set(.25,.03,.34);brim.rotation.x=.16;const patch=new THREE.Group();patch.position.set(0,.39,.205);patch.rotation.x=-.55;cap.add(patch);oval(patch,'#e8d7b6',0,0,0,.046,.038,.01);for(const s of[-1,1]){const ear=mesh(patch,new THREE.ConeGeometry(.017,.03,16),'#e8d7b6',s*.03,.038,0);ear.rotation.z=-s*.35;ear.scale.z=.45}
 function tube(parent,color,points,radius){return mesh(parent,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p))),24,radius,16,false),color)}
 const kitten=item('kitten');kitten.position.set(0,.385,.045);kitten.scale.setScalar(.80);
 oval(kitten,'#c4b6ab',.045,.068,0,.205,.104,.145);
 const tinyHead=new THREE.Group();tinyHead.position.set(-.13,.10,.11);tinyHead.rotation.z=-.16;kitten.add(tinyHead);
 oval(tinyHead,'#c4b6ab',0,0,0,.113,.09,.091);
 for(const side of [-1,1]){const ear=mesh(tinyHead,new THREE.ConeGeometry(.047,.088,3),'#b1a196',side*.066,.087,-.008);ear.rotation.z=-side*.22;oval(tinyHead,'#e6b9b1',side*.066,.079,.023,.022,.030,.01);tube(tinyHead,'#514239',[[side*.046-.024,.007,.085],[side*.046,-.005,.092],[side*.046+.024,.007,.085]],.004)}
 oval(tinyHead,'#ad8279',0,-.031,.091,.010,.007,.007);
 for(const x of[-.075,.015])oval(kitten,'#e9ded0',x,.003,.135,.047,.026,.045);
 tube(kitten,'#a59489',[[.20,.085,-.01],[.23,.028,.10],[.12,.012,.16],[.045,.023,.16]],.038);
 // Keep the saved accessory ID so existing fishing selections become the new hat.
 const fishing=item('fishing'),danglers=[];fishing.position.y=.055;
 oval(fishing,'#c9a46c',0,.30,-.025,.65,.035,.54);
 const crownHat=mesh(fishing,new THREE.CylinderGeometry(.215,.27,.21,40),'#c9a46c',0,.414,-.025);crownHat.scale.z=.88;
 oval(fishing,'#d6b680',0,.523,-.025,.215,.036,.190);
 const hatBand=mesh(fishing,new THREE.CylinderGeometry(.261,.273,.060,40),'#79543d',0,.334,-.025);hatBand.scale.z=.88;
 oval(fishing,'#ddbe80',.0,.335,.219,.025,.019,.006);
 for(let i=0;i<6;i++){
  const a=Math.PI/6+i*Math.PI/3,length=.25+(i%2)*.035;
  const hanger=new THREE.Group();hanger.position.set(Math.sin(a)*.62,.285,Math.cos(a)*.51-.025);fishing.add(hanger);danglers.push(hanger);
  tube(hanger,'#e8dcc0',[[0,0,0],[0,-length*.5,0],[0,-length,0]],.0035);
  const fish=new THREE.Group();fish.position.y=-length-.072;fish.rotation.z=Math.PI/2;hanger.add(fish);
  oval(fish,i%2?'#8cb5a5':'#83bbc1',0,0,0,.072,.029,.024);
  const fin=mesh(fish,new THREE.ConeGeometry(.038,.046,3),'#669da7',-.086,0,0);fin.rotation.z=-Math.PI/2;
  for(const side of [-1,1]){oval(fish,'#c3dcce',.012,-.012,side*.018,.047,.014,.008);oval(fish,'#fff3da',.041,.008,side*.023,.014,.014,.004);oval(fish,'#303f42',.044,.009,side*.027,.006,.007,.002)}
  const dorsal=mesh(fish,new THREE.ConeGeometry(.024,.032,3),'#679eaa',-.01,.029,0);dorsal.scale.z=.45;
 }
 // Narrow crown hats sit between the ears; the ears poke through the fishing hat's brim.
 for(const hat of [rainbow,beanie,cap]){hat.scale.set(.70,1,.60);hat.position.set(0,.045,.01)}
 cap.position.y+=.025;
 // Staff wear the cap in their role colour; the crown takes the colour and the trims a shade darker, like the original cap.
 const capColor=color=>{capCrown.material.color.set(color);for(const m of[band,capButton,brim])m.material.color.set(color).multiplyScalar(.85)};
 return{setCapColor:capColor,set(id){selected=items.has(id)?id:'none';items.forEach((g,key)=>g.visible=key===selected);ears.forEach(ear=>ear.visible=true)},update(dt){time+=dt;if(selected==='spinner')spinner.rotation.y+=dt*9;if(selected==='kitten')kitten.scale.y=.80*(1+Math.sin(time*2)*.025);if(selected==='fishing')danglers.forEach((hanger,i)=>{hanger.rotation.z=Math.sin(time*2.4+i*.9)*.07;hanger.rotation.x=Math.sin(time*1.8+i)*.07})},get selected(){return selected}};
}
