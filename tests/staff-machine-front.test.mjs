import test from 'node:test';
import assert from 'node:assert/strict';
import {staffMachineFront} from '../dist/staff.js';
import {centerOf} from '../dist/layout.js';
import {moveCharacter} from '../dist/player-movement.js';
const layout=[{id:'counter',kind:'counter',column:2,row:0}],kitchen={stations:[{id:'coffee',counter:'counter'}]},worker={id:'waiter',machineId:'coffee',onDuty:true,moving:false},at={...centerOf(2,1),angle:Math.PI};
test('stationary worker reserves the narrow gap to the machine, leaving sides and back passable',()=>{
 const actors=[at,...staffMachineFront(kitchen,layout,worker,at)];
 const cross=moveCharacter({x:at.x-1,z:at.z-.65},2,0,()=>true,actors);assert.ok(cross.x<at.x);
 const behind=moveCharacter({x:at.x-1,z:at.z+.6},2,0,()=>true,actors);assert.ok(behind.x>at.x+.99);
 const beside=moveCharacter({x:at.x+.525,z:at.z-1},0,2,()=>true,actors);assert.ok(beside.z>at.z+.99);
});
test('moving, off-duty, distant and turned-away workers do not reserve machine space',()=>{
 for(const [person,pose] of [[{...worker,moving:true},at],[{...worker,onDuty:false},at],[worker,{...at,z:at.z+2}],[worker,{...at,angle:0}]])assert.deepEqual(staffMachineFront(kitchen,layout,person,pose),[]);
});
