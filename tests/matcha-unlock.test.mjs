import test from 'node:test';
import assert from 'node:assert/strict';
import {createMatchaUnlock,isMatchaUnlock} from '../dist/matcha-unlock.js';
import {initialStations} from '../dist/stations.js';
import {initialCustomers,tickCustomers} from '../dist/customers.js';

test('matcha celebration requires passing round 3, never failure or another round',()=>{
 for(const number of [1,2,3,4,5])for(const result of ['passed','failed',null]){
  assert.equal(isMatchaUnlock({number,result,phase:'finished'}),number===3&&result==='passed');
 }
 assert.equal(isMatchaUnlock({number:3,result:'passed',phase:'playing'}),false);
});
test('unlock dialog shows once while open, announces earnings and closes on Continue',()=>{
 const old=globalThis.document,button={},img={};let celebrations=0;
 const dialog={open:false,setAttribute(){},querySelector:s=>s==='button'?button:img,showModal(){this.open=true},close(){this.open=false}};
 globalThis.document={createElement:()=>dialog,body:{append(){}}};
 try{
  const ui=createMatchaUnlock({portrait:()=>'/matcha.png',onCelebrate:()=>celebrations++});
  assert.equal(ui.show({number:3,result:'failed',phase:'finished'}),false);
  const passed={number:3,result:'passed',phase:'finished'};
  assert.equal(ui.show(passed),true);assert.equal(ui.active,true);assert.equal(img.src,'/matcha.png');
  assert.match(dialog.innerHTML,/Matcha sells for <strong>\$10/);
  assert.equal(ui.show(passed),false);assert.equal(celebrations,1);
  button.onclick();assert.equal(ui.active,false);
 }finally{if(old===undefined)delete globalThis.document;else globalThis.document=old}
});
test('matcha earns $10 at every served mood, with the existing milk bonus',()=>{
 for(const drink of ['matcha','iced-matcha','matcha-latte','iced-matcha-latte'])for(const elapsed of [0,20,35]){
  const kitchen=initialStations(),customers=initialCustomers();kitchen.upgrades={matchaAuto:true};
  customers.people=[{phase:'waiting',elapsed,order:drink,patience:45}];
  kitchen.loose['order-counter']=drink;tickCustomers(customers,kitchen,0);
  assert.equal(customers.money,drink.includes('latte')?11:10);
  assert.equal(customers.served,1);
 }
});
