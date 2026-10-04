import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {createPhone} from '../dist/phone.js';
import {buySharedGroceries} from '../dist/shared-groceries.js';
const source=fs.readFileSync(new URL('../dist/game.js',import.meta.url),'utf8');
test('shared upgrades dismiss the local phone on host and guest',()=>{
 for(const role of ['host','guest']){
  const phone={active:true,close(){this.active=false}},shop={active:false,open(){this.active=true},close(){this.active=false},setTab(){},setVote(){}};
  const context=vm.createContext({phone,shop,planning:{},syncingPlanning:false,lastPlanningRevision:0,catCustomisation:null,round:{number:2},setArrange(){},clearInput(){},document:{body:{classList:{add(){}}}},refreshPlanning(){},voteLooks(){return{}}});
  const name=role==='host'?'function setSharedShop(':'function applyPlanning(';
  const end=role==='host'?'function planningCommand(':"$('openShop').onclick";
  vm.runInContext(source.slice(source.indexOf(name),source.indexOf(end)),context);
  vm.runInContext(role==='host'?'setSharedShop(true)':"applyPlanning({open:true,revision:1,tab:'Stations'})",context);
  assert.equal(phone.active,false);assert.equal(shop.active,true);
 }
});
test('players browse and checkout privately while sharing one cash balance',()=>{
 const saved=globalThis.document,orders={},wallet={money:15},kitchen={groceryMilk:0},round={number:2,phase:'finished'};
 const element=()=>({hidden:false,disabled:false,textContent:'',open:false,children:[],classList:{add(){},remove(){},toggle(){}},setAttribute(){},addEventListener(){},focus(){},showModal(){this.open=true},close(){this.open=false}});
 const phones=[];
 try{
  for(const role of ['host','guest']){
   const button=element(),dialog=element(),nodes=new Map();dialog.querySelector=s=>{if(!nodes.has(s))nodes.set(s,element());return nodes.get(s)};
   globalThis.document={getElementById:()=>button,createElement:()=>dialog,body:{append(){}},activeElement:button,hidden:false};
   const phone=createPhone({getState:()=>({round:2,phase:'finished',money:wallet.money,busy:false,upgradesDone:false}),onPause(){},onRing(){},onBuy:quantity=>buySharedGroceries(orders,kitchen,wallet,round,{id:1,round:2,quantity},role)});
   phones.push({phone,button,nodes});
  }
  const [host,guest]=phones;
  host.button.onclick();assert.equal(host.phone.active,true);assert.equal(guest.phone.active,false);
  guest.button.onclick();for(const {nodes} of phones){nodes.get('.phone-answer').onclick();nodes.get('.phone-gift').onclick()}host.nodes.get('.quantity-plus').onclick();guest.nodes.get('.quantity-plus').onclick();guest.nodes.get('.quantity-plus').onclick();
  assert.equal(host.nodes.get('.milk-quantity').textContent,'1');assert.equal(guest.nodes.get('.milk-quantity').textContent,'2');
  host.nodes.get('.checkout-button').onclick();host.nodes.get('.checkout-button').onclick();
  assert.equal(host.phone.active,false);assert.equal(guest.phone.active,true);assert.equal(wallet.money,10);assert.equal(kitchen.groceryMilk,10);
  guest.phone.update();guest.nodes.get('.checkout-button').onclick();guest.nodes.get('.checkout-button').onclick();
  assert.equal(wallet.money,0);assert.equal(kitchen.groceryMilk,30);assert.equal(guest.phone.active,false);
 }finally{for(const {phone} of phones)if(phone.active)phone.close();globalThis.document=saved}
});
