import test from 'node:test';
import assert from 'node:assert/strict';
import {initialLayout} from '../dist/layout.js';
import {deliverFriendFridge} from '../dist/friend-gift.js';
import {inventoryItems} from '../dist/inventory.js';

test('the gifted fridge arrives in inventory only after round 2',()=>{
 const layout=initialLayout({includeFridge:false});
 assert.equal(layout.some(p=>p.kind==='fridge'),false);
 for(const round of [{number:1,phase:'finished'},{number:2,phase:'playing'}])assert.equal(deliverFriendFridge(layout,round).ok,false);
 assert.deepEqual(deliverFriendFridge(layout,{number:2,phase:'finished'}),{ok:true,delivered:true});
 assert.equal(inventoryItems(layout,{stations:[]}).find(i=>i.id==='fridge')?.title,'Fridge');
});

test('repeated or co-op acceptance cannot duplicate or move a fridge',()=>{
 const layout=initialLayout({includeFridge:false}),round={number:2,phase:'finished'};
 deliverFriendFridge(layout,round);const fridge=layout.find(p=>p.id==='fridge');
 fridge.stored=false;fridge.column=4;
 assert.deepEqual(deliverFriendFridge(layout,round),{ok:true,delivered:false});
 assert.equal(layout.filter(p=>p.kind==='fridge').length,1);
 assert.equal(fridge.stored,false);assert.equal(fridge.column,4);
});

test('starter milk is free, additive, and awarded only once across repeated calls',()=>{
 const layout=initialLayout({includeFridge:false}),kitchen={groceryMilk:2},round={number:2,phase:'finished'};
 assert.equal(deliverFriendFridge(layout,{number:1,phase:'finished'},kitchen).ok,false);
 assert.equal(kitchen.groceryMilk,2);
 assert.equal(deliverFriendFridge(layout,round,kitchen).delivered,true);
 assert.equal(kitchen.groceryMilk,12);
 assert.equal(deliverFriendFridge(layout,round,kitchen).delivered,false);
 assert.equal(kitchen.groceryMilk,12);
});
