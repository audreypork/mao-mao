import test from 'node:test';
import assert from 'node:assert/strict';
import {createMatchaUnlock,isMatchaUnlock} from '../dist/matcha-unlock.js';
import {initialStations} from '../dist/stations.js';
import {initialCustomers,tickCustomers} from '../dist/customers.js';

test('matcha celebration uses a $60 profit shift regardless of day or goal result',()=>{
 for(const number of [1,3,10])for(const earned of [59,60,100])assert.equal(isMatchaUnlock({number,earned,phase:'finished'}),earned>=60);
 assert.equal(isMatchaUnlock({earned:100,phase:'playing'}),false);
});
test('unlock dialog shows once while open, shows NEW UNLOCK and closes on Continue',()=>{
 const old=globalThis.document,button={},img={};let celebrations=0;
 const dialog={open:false,dataset:{},querySelectorAll:()=>[],setAttribute(){},querySelector:s=>s==='button'?button:img,showModal(){this.open=true},close(){this.open=false}};
 globalThis.document={createElement:()=>dialog,body:{append(){}}};
 try{
  const ui=createMatchaUnlock({portrait:()=>'/matcha.png',onCelebrate:()=>celebrations++});
  assert.equal(ui.show({number:3,result:'failed',phase:'finished'}),false);
  const passed={number:3,result:'passed',phase:'finished',earned:60,fridgeUnlockShown:true};
  assert.equal(ui.show(passed),true);assert.equal(ui.active,true);assert.equal(img.src,'/matcha.png');
  assert.match(dialog.innerHTML,/NEW UNLOCK/);assert.doesNotMatch(dialog.innerHTML,/<p[ >]/);
  assert.equal(ui.show(passed),false);assert.equal(celebrations,1);
  button.onclick();assert.equal(ui.active,false);
 }finally{if(old===undefined)delete globalThis.document;else globalThis.document=old}
});
test('matcha earns $10 and matcha lattes earn $12 at every served mood',()=>{
 for(const drink of ['matcha','iced-matcha','matcha-latte','iced-matcha-latte'])for(const elapsed of [0,20,35]){
  const kitchen=initialStations(),customers=initialCustomers();kitchen.upgrades={matchaAuto:true};
  customers.people=[{phase:'waiting',elapsed,order:drink,patience:45}];
  kitchen.loose['order-counter']=drink;tickCustomers(customers,kitchen,0);
  assert.equal(customers.money,drink.includes('latte')?12:10);
  assert.equal(customers.served,1);
 }
});

test('each unlock uses its own artwork and announces each free machine',()=>{
 const old=globalThis.document,nodes=new Map(),seen=[];
 const dialog={open:false,dataset:{},querySelectorAll:()=>[],setAttribute(){},querySelector(key){if(!nodes.has(key))nodes.set(key,{});return nodes.get(key)},showModal(){this.open=true},close(){this.open=false}};
 globalThis.document={createElement:()=>dialog,body:{append(){}}};
 try{
  const ui=createMatchaUnlock({portrait:id=>{seen.push(id);return '/'+id+'.png'}}),round={phase:'finished',earned:80,shiftCosts:0,fridgeUnlockShown:true};
  assert.equal(ui.show(round),true);assert.equal(nodes.get('img').src,'/matcha.png');assert.equal(nodes.get('#matcha-unlock-title').textContent,'Matcha station!');
  nodes.get('button').onclick();assert.equal(nodes.get('img').src,'/ice-dispenser.png');assert.equal(nodes.get('img').alt,'Ice dispenser');assert.equal(nodes.get('#matcha-unlock-title').textContent,'Ice dispenser!');
  nodes.get('button').onclick();assert.equal(ui.active,false);assert.equal(ui.show(round),false);assert.deepEqual(seen,['matcha','ice-dispenser']);
 }finally{globalThis.document=old}
});

test('fridge is announced as a placement reward once without a phone call',()=>{
 const old=globalThis.document,nodes=new Map();
 const dialog={open:false,dataset:{},querySelectorAll:()=>[],setAttribute(){},querySelector(key){if(!nodes.has(key))nodes.set(key,{});return nodes.get(key)},showModal(){this.open=true},close(){this.open=false}};
 globalThis.document={createElement:()=>dialog,body:{append(){}}};
 try{const ui=createMatchaUnlock({portrait:id=>'/'+id+'.png'}),round={phase:'finished',earned:25};
 assert.equal(ui.show(round),true);assert.equal(nodes.get('img').src,'/fridge.png');assert.equal(nodes.get('#matcha-unlock-title').textContent,'Fridge!');
 nodes.get('button').onclick();assert.equal(ui.active,false);assert.equal(ui.show(round),false);
 }finally{globalThis.document=old}
});

test('replayed rounds skip gifts already owned or previously claimed, but announce a newly delivered gift once',()=>{
 const old=globalThis.document,nodes=new Map();
 const dialog={open:false,dataset:{},querySelectorAll:()=>[],setAttribute(){},querySelector(key){if(!nodes.has(key))nodes.set(key,{});return nodes.get(key)},showModal(){this.open=true},close(){this.open=false}};
 globalThis.document={createElement:()=>dialog,body:{append(){}}};
 try{
  const ui=createMatchaUnlock({portrait:id=>id,ownsMachine:()=>true});
  const replay={phase:'finished',number:8,earned:100};assert.equal(ui.show(replay),false);assert.equal(replay.fridgeUnlockShown,true);assert.equal(replay.matchaUnlockShown,true);assert.equal(replay.iceUnlockShown,true);
  const fresh={phase:'finished',earned:25,fridgeGiftClaimed:true,pendingMachineGifts:{fridge:true}};assert.equal(ui.show(fresh),true);assert.equal(nodes.get('img').src,'fridge');nodes.get('button').onclick();
  assert.equal(ui.show(JSON.parse(JSON.stringify(fresh))),false);
  const sold=createMatchaUnlock({portrait:id=>id,ownsMachine:()=>false});assert.equal(sold.show({phase:'finished',earned:25,fridgeGiftClaimed:true}),false);
 }finally{globalThis.document=old}
});
test('an unlock shows the machine first, then the recipes it adds on the next Continue',()=>{
 const old=globalThis.document,nodes=new Map();
 const el=()=>({style:{},append(){},replaceChildren(){},setAttribute(){},querySelector(){return el()}});
 const dialog={open:false,dataset:{},querySelectorAll:()=>[],setAttribute(){},querySelector(key){if(!nodes.has(key))nodes.set(key,el());return nodes.get(key)},showModal(){this.open=true},close(){this.open=false}};
 let made=0;globalThis.document={createElement:()=>made++?el():dialog,body:{append(){}}};
 try{
  const ui=createMatchaUnlock({portrait:id=>id,ownsMachine:()=>false,drinkPortrait:k=>k,onDone(){}});
  assert.equal(ui.show({number:2,phase:'finished',earned:25,pendingMachineGifts:{fridge:true}}),true);
  assert.equal(dialog.dataset.step,'unlock');assert.equal(nodes.get('.unlock-recipes').hidden,true);
  nodes.get('button').onclick();
  assert.equal(dialog.dataset.step,'recipes');assert.equal(nodes.get('.unlock-recipes').hidden,false);assert.equal(ui.active,true);
  nodes.get('button').onclick();assert.equal(ui.active,false);
 }finally{if(old===undefined)delete globalThis.document;else globalThis.document=old}
});
