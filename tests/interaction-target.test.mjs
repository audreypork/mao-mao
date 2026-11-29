import test from 'node:test';
import assert from 'node:assert/strict';
import {interactionTarget} from '../dist/interaction-target.js';
import {centerOf} from '../dist/layout.js';
import {createMachine} from '../dist/machines.js';
import {useStation} from '../dist/station-actions.js';
const piece={id:'counter-1',kind:'counter',column:2,row:0};
function setup(type='coffee'){
 const machine=createMachine(type,type,{counter:piece.id});
 machine.slots[0].production=type==='coffee'?{manual:false,remaining:0,drink:'coffee'}:{poured:true,drink:'matcha'};
 const c=centerOf(2,0);
 return {kitchen:{stations:[machine],held:null,loose:{},upgrades:{}},player:{x:c.x,z:c.z+1.9,angle:Math.PI}};
}
for(const type of ['coffee','matcha'])test(`collect ${type} from behind a staff member`,()=>{
 const {kitchen,player}=setup(type),target=interactionTarget([piece],player,kitchen);
 assert.equal(target,piece);useStation(kitchen,target);assert.equal(kitchen.held,type);
});
test('extended reach requires a finished drink and empty hands',()=>{
 const {kitchen,player}=setup();kitchen.held='clean';assert.equal(interactionTarget([piece],player,kitchen),null);
 kitchen.held=null;kitchen.stations[0].slots[0].production.remaining=1;assert.equal(interactionTarget([piece],player,kitchen),null);
});
test('cannot collect through another counter or while facing away',()=>{
 const {kitchen,player}=setup();
 assert.notEqual(interactionTarget([piece,{id:'block',kind:'counter',column:2,row:1}],player,kitchen)?.id,piece.id);
 player.angle=0;assert.equal(interactionTarget([piece],player,kitchen),null);
});
test('ready espresso is collected before starting another manual slot',()=>{
 const {kitchen}=setup();const m=kitchen.stations[0];m.level=4;
 m.slots.unshift({production:{manual:true,waiting:true,remaining:2.5},input:'clean',remaining:2});
 useStation(kitchen,piece);assert.equal(kitchen.held,'coffee');assert.equal(m.slots[0].production.waiting,true);
});
