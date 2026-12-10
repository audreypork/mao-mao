import test from 'node:test';
import assert from 'node:assert/strict';
import {facingPiece} from '../dist/interaction-target.js';
import {centerOf,GRID} from '../dist/layout.js';

// Three counters in a row along the top wall; the cat stands in front of the middle one.
const row=[0,1,2].map(column=>({id:`c${column}`,kind:'counter',column,row:0,rotation:0}));
const mid=centerOf(1,0),front={x:mid.x,z:mid.z+.75+.3};
const facing=(angle,at=front)=>facingPiece(row,{...at,angle})?.id;
// angle 0 faces +z; counters sit at -z, so straight at them is PI.
test('F targets the counter straight ahead',()=>assert.equal(facing(Math.PI),'c1'));
test('turning towards a neighbouring counter targets that one, not the one in front',()=>{
 assert.equal(facing(Math.PI+Math.PI/4),'c0');
 assert.equal(facing(Math.PI-Math.PI/4),'c2');
 assert.equal(facing(Math.PI+Math.PI/2),'c0');
 assert.equal(facing(Math.PI-Math.PI/2),'c2');
 assert.equal(facing(Math.PI+.3),'c1');
});
test('turning away targets nothing',()=>{assert.equal(facing(0),undefined);assert.equal(facing(Math.PI/2-1),undefined)});
test('out of reach targets nothing',()=>assert.equal(facing(Math.PI,{x:front.x,z:front.z+1}),undefined));
test('standing between two counters picks the one you face',()=>{
 const gap={x:mid.x+GRID.size/2,z:front.z};
 assert.equal(facing(Math.PI+.4,gap),'c1');
 assert.equal(facing(Math.PI-.4,gap),'c2');
});
test('stored pieces and other kinds are ignored',()=>{
 assert.equal(facingPiece([{...row[1],stored:true}],{...front,angle:Math.PI}),null);
 assert.equal(facingPiece([{...row[1],kind:'table'}],{...front,angle:Math.PI}),null);
});
