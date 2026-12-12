import test from 'node:test';
import assert from 'node:assert/strict';
import {initialCustomers,tickCustomers,BASE_CUSTOMER_SPOTS} from '../dist/customers.js';
import {customerRoute,avoidCustomers,CUSTOMER_GAP} from '../dist/customer-paths.js';

// auds (Dec 12): rats waiting to hand back a mug at a full hatch must never stop new customers ordering.
function shift({cups,clearEvery,seconds=180}){
 const kitchen={loose:{},returns:[],upgrades:{}},customers=initialCustomers(kitchen,1);
 let t=0,last=0,empty=0,longest=0,clean=cups,most=0;
 while(t<seconds){const a=customers.people[customers.active];
  if(a?.phase==='waiting'&&a.elapsed>=2&&!kitchen.loose['order-counter']&&clean>0){clean--;kitchen.loose['order-counter']=a.items?.[0]??a.order}
  tickCustomers(customers,kitchen,.05);
  if(t-last>=clearEvery&&kitchen.returns.length){kitchen.returns.shift();clean++;last=t}
  most=Math.max(most,customers.people.length);
  if(customers.people.some(p=>['arriving','waiting'].includes(p.phase)))empty=0;else{empty+=.05;longest=Math.max(longest,empty)}
  t+=.05}
 return {customers,longest,most};
}

test('a full hatch with nobody emptying it never empties the order window',()=>{
 const {customers,longest,most}=shift({cups:10,clearEvery:Infinity});
 assert.ok(longest<3,`window sat empty for ${longest.toFixed(1)}s`);
 assert.equal(customers.served,10); // every cup gets used
 assert.ok(most>BASE_CUSTOMER_SPOTS);
});

test('extra garden spots go away again once the hatch line clears',()=>{
 const {customers,longest}=shift({cups:10,clearEvery:3});
 assert.ok(longest<3);
 assert.equal(customers.people.length,BASE_CUSTOMER_SPOTS);
});

test('a long hatch line starts a second row instead of reaching the start spot',()=>{
 const sipSpot=i=>[-6.65,-1.8+i*.95];
 const routes=Array.from({length:6},(_,i)=>customerRoute({phase:'returning',elapsed:10-i},i,{laneX:-5.4,sipSpot}));
 const offsets=routes.map(()=>[0,0]);let spots;
 for(let f=0;f<200;f++)spots=avoidCustomers(routes,offsets,1/60,-5.4);
 for(let i=0;i<spots.length;i++)for(let j=i+1;j<spots.length;j++)assert.ok(Math.hypot(spots[i][0]-spots[j][0],spots[i][1]-spots[j][1])>=CUSTOMER_GAP-.01);
 assert.ok(Math.max(...spots.map(s=>s[1]))<3.42-CUSTOMER_GAP);
});
