import {test} from 'node:test';
import assert from 'node:assert/strict';
import {freshMilk,tickAutoMilk} from '../dist/milk.js';
import {initialStations,interactCup,tickCoffee} from '../dist/stations.js';
import {initialCustomers,tickCustomers} from '../dist/customers.js';
import {resetRoundCups} from '../dist/rounds.js';
// Milk is always steamed automatically; a steamed jug pours into the waiting coffee by itself.
function advance(state,seconds){for(let i=0;i<seconds*20;i++)tickAutoMilk(state,.05)}
test('milk coffee can be picked up, served, paid for and returned dirty',()=>{const s=initialStations();s.milkSupply=true;s.milk={...freshMilk(),amount:1,steamed:true};s.brew={remaining:0,manual:false};advance(s,2);assert.equal(s.brew.drink,'latte');interactCup(s,'counter-1');assert.equal(s.held,'latte');interactCup(s,'order-counter');const customers=initialCustomers();customers.people[0].order='latte';tickCustomers(customers,s,1.8);assert.equal(customers.money,7);for(const dt of [1.3,3.1,1.4])tickCustomers(customers,s,dt);assert.deepEqual(s.returns,['dirty'])});
test('cartons cannot be served or washed, coffee can be emptied, rounds reset milk',()=>{const s=initialStations();s.held='milk';assert.equal(interactCup(s,'order-counter'),false);assert.equal(interactCup(s,'return-counter'),false);assert.equal(interactCup(s,'counter-6'),false);s.held='latte';assert.equal(interactCup(s,'bin'),true);assert.equal(s.held,'dirty');s.milkSupply=true;s.milk=freshMilk();resetRoundCups(s);assert.equal(s.milkSupply,false);assert.equal(s.milk,null)});
