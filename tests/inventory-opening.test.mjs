import test from 'node:test';
import assert from 'node:assert/strict';
import {createInventoryAutoOpen} from '../dist/inventory.js';
const waiting={number:1,phase:'finished',doneRound:1,available:true,hasItems:true};
test('inventory opens once per round only after upgrades and arrival in the waiting room',()=>{
 const open=createInventoryAutoOpen();
 assert.equal(open({...waiting,number:0,phase:'ready',doneRound:0}),false);
 assert.equal(open({...waiting,phase:'playing'}),false);
 assert.equal(open({...waiting,doneRound:0}),false);
 assert.equal(open({...waiting,available:false}),false);
 assert.equal(open(waiting),true);
 assert.equal(open(waiting),false);
 assert.equal(open({...waiting,available:false}),false);
 assert.equal(open(waiting),false);
 assert.equal(open({...waiting,number:2,doneRound:2}),true);
});
test('empty inventory consumes the first visit so later upgrade visits cannot trigger an opening',()=>{
 const open=createInventoryAutoOpen();
 assert.equal(open({...waiting,hasItems:false}),false);
 assert.equal(open(waiting),false);
 assert.equal(open({...waiting,number:2,doneRound:2}),true);
});
