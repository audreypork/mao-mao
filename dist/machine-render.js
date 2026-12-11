import {visibleCup,cupLayers} from './cup-contents.js?v=mystery-cup1';
// Rendering consumes machine records; no production is advanced here.
export function renderMachineContents({kitchen,models,art,milkJug,items}){
 for(const machine of kitchen.stations){if(!machine.slots)continue;const model=models.get(machine.id);if(!model)continue;
  if(machine.milkSupply){const jug=milkJug();jug.scale.setScalar(.6);jug.userData.liquid.visible=(machine.milk?.amount??0)>0;jug.userData.foam.visible=!!machine.milk?.steamed;model.add(jug);jug.position.set(.46,.12,.27);items.push(jug);if(machine.milk?.remaining>0&&art.steam){const steam=art.steam();steam.position.set(.46,.37,.27);model.add(steam);items.push(steam)}}
  // auds (Dec 11): milk put on the matcha station before a cup waits there in its jug.
  if(machine.matchaMilk){const milk=machine.matchaMilk,jug=milkJug();jug.scale.setScalar(.6);jug.userData.liquid.visible=true;jug.userData.foam.visible=milk.remaining<=0;model.add(jug);jug.position.set(.46,.07,.25);items.push(jug);if(milk.remaining>0&&art.steam){const steam=art.steam();steam.position.set(.46,.32,.25);model.add(steam);items.push(steam)}}
  machine.slots.forEach((slot,i)=>{const p=slot.production;if(!p)return;const sink=machine.type==='sink',steaming=p.milkRemaining>0,ready=sink?p==='clean':machine.type==='coffee'?p.remaining===0:p.poured;
   if(steaming&&art.steam){const steam=art.steam();steam.position.set(.45,.29,.08);model.add(steam);items.push(steam)}
   const kind=sink?'clean':visibleCup(machine.type,p);const cup=art.cup(sink&&p==='dirty',!sink&&cupLayers(kind).length>0,kind);model.add(cup);const x=(i-(machine.slots.length-1)/2)*.32;
   cup.position.set(x,sink?-.155:machine.type==='coffee'?.22:.07,sink?-.12:.25);if(sink){cup.rotation.x=Math.PI/2;cup.rotation.z=.30}else cup.rotation.y=-Math.PI/2;
   cup.traverse(child=>child.userData.stationId=machine.id);items.push(cup);
  });
 }
}
export function createMachineTimers({kitchen,place,outputArt,hidden}){
 const elements=new Map();
 function update(){const alive=new Set();for(const m of kitchen.stations){if(!m.slots)continue;
  const slots=m.slots.map((s,i)=>({key:m.id+':'+i,index:i,production:s.production,remaining:s.remaining}));
  if(m.milk)slots.push({key:m.id+':milk',index:m.slots.length,production:m.milk,milk:true});
  if(m.matchaMilk)slots.push({key:m.id+':milk',index:m.slots.length,production:{remaining:m.matchaMilk.remaining,steamed:m.matchaMilk.remaining<=0},milk:true});
  for(const slot of slots){alive.add(slot.key);let el=elements.get(slot.key);if(!el){const template=document.getElementById(slot.milk?'milkTimer':m.type==='coffee'?'brewTimer':m.type==='sink'?'washTimer':'matchaTimer');el=template.cloneNode(false);el.removeAttribute('id');document.body.append(el);elements.set(slot.key,el)}
   const p=slot.production;let output=null,progress=0,active=!!p;
   if(slot.milk){output=p.steamed?'milk':null;progress=1-(p.remaining??3)/3}
   else if(m.type==='sink'){output=p==='clean'?'clean':null;progress=output?1:1-slot.remaining/2}
   else if(m.type==='coffee'){output=p&&!p.manual&&p.remaining<=0?(p.drink??'coffee'):null;progress=1-(p?.remaining??2.5)/2.5;active=!!p&&!p.manual&&!p.waiting}
   else{const steaming=p?.milkRemaining>0;output=p?.poured&&!steaming?(p.drink??'matcha'):null;progress=steaming?1-p.milkRemaining/3:p?.progress??0;active=!!p&&(p.automatic||p.poured||steaming)}
   el.hidden=hidden()||!m.counter||!active;if(el.hidden)continue;
   const visual=output==='clean'?null:output;el.classList.toggle('station-output',!!visual);el.classList.toggle('complete',output==='clean');el.classList.toggle('dual-output',m.slots.length>1);
   if(el.dataset.output!==(visual??'')){el.dataset.output=visual??'';el.innerHTML=visual?outputArt(visual):''}
   el.style.setProperty('--progress',Math.max(0,Math.min(1,progress))*100+'%');el.setAttribute('aria-label',m.id+' slot '+(slot.index+1)+': '+(output?'Ready':p?.milkRemaining>0?'Steaming milk to '+Math.round(p.milkTemperature)+'°C':'Preparing'));
   place(el,m.id,slot.index,m.slots.length+(m.milk||m.matchaMilk?1:0),1.1);
  }
 }for(const [key,el] of elements)if(!alive.has(key)){el.remove();elements.delete(key)}}
 return{update};
}
