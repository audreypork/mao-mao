import test from 'node:test';
import assert from 'node:assert/strict';
import {affordableUpgrades} from '../dist/machine-shop.js';
import {createMachine} from '../dist/machines.js';

test('affordable upgrades only count owned machines you can pay for', () => {
 const kitchen={stations:[createMachine('coffee','coffee'),{id:'cups',rotation:0,counter:'c',cups:3}],upgrades:{},loose:{}};
 assert.deepEqual(affordableUpgrades(kitchen,10).map(i=>i.id),[]);
 assert.deepEqual(affordableUpgrades(kitchen,25).map(i=>i.id),['machine:upgrade:coffee']);
 assert.equal(affordableUpgrades(kitchen,30).length,2);
 kitchen.stations[0].level=5;kitchen.upgrades.cups=5;
 assert.equal(affordableUpgrades(kitchen,1000).length,0,'maxed machines never nudge');
});
