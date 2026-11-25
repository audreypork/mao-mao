import test from 'node:test';
import assert from 'node:assert/strict';
import {initialLayout} from '../dist/layout.js';
import {deliverFriendFridge} from '../dist/friend-gift.js';
import {inventoryItems} from '../dist/inventory.js';

test('the gifted fridge arrives in inventory only after round 2',()=>{
 const layout=initialLayout({includeFridge:false});
 assert.equal(layout.some(p=>p.kind==='fridge'),false);
 for(const round of [{number:1,phase:'finished'},{number:2,phase:'playing'}])assert.equal(deliverFriendFridge(layout,round).ok,false);
 assert.deepEqual(deliverFriendFridge(layout,{number:2,phase:'finished',earned:25}),{ok:true,delivered:true});
 assert.equal(inventoryItems(layout,{stations:[]}).find(i=>i.id==='fridge')?.title,'Fridge');
});

test('repeated or co-op acceptance cannot duplicate or move a fridge',()=>{
 const layout=initialLayout({includeFridge:false}),round={number:2,phase:'finished',earned:25};
 deliverFriendFridge(layout,round);const fridge=layout.find(p=>p.id==='fridge');
 fridge.stored=false;fridge.column=4;
 assert.deepEqual(deliverFriendFridge(layout,round),{ok:true,delivered:false});
 assert.equal(layout.filter(p=>p.kind==='fridge').length,1);
 assert.equal(fridge.stored,false);assert.equal(fridge.column,4);
});

test('gift unlocks one fridge, with ingredients available after placement',()=>{
 const layout=[],kitchen={},round={number:2,phase:'finished',earned:25};
 deliverFriendFridge(layout,round,kitchen);assert.equal(kitchen.fridgeUnlocked,true);assert.equal(kitchen.fridgePlaced,false);
 layout[0].stored=false;deliverFriendFridge(layout,round,kitchen);assert.equal(kitchen.fridgePlaced,true);assert.equal(layout.length,1);assert.equal(kitchen.groceryMilk,undefined);
});
