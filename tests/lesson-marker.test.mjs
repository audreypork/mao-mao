import test from 'node:test';
import assert from 'node:assert/strict';
import {lessonMarkerPlacement} from '../dist/lesson-marker.js';
test('sits over a target that is on screen and points down',()=>{
 const p=lessonMarkerPlacement({x:0,y:0,z:.5});assert.equal(p.edge,false);assert.equal(p.x,.5);assert.equal(p.y,.5);assert.equal(p.angle,0);
});
test('slides to the edge and points towards a target off to the side',()=>{
 const right=lessonMarkerPlacement({x:3,y:0,z:.5});assert.equal(right.edge,true);assert.ok(right.x>.9&&right.x<1);assert.equal(Math.round(right.angle),-90);
 const left=lessonMarkerPlacement({x:-3,y:0,z:.5});assert.equal(Math.round(left.angle),90);
});
test('a target behind the player is flipped so the arrow points the right way',()=>{
 const behind=lessonMarkerPlacement({x:.2,y:.1,z:1.2});assert.equal(behind.edge,true);assert.ok(behind.x<.5);
 const straight=lessonMarkerPlacement({x:0,y:0,z:1.5});assert.equal(straight.edge,true);assert.ok(straight.y>.9);assert.equal(Math.round(straight.angle),0);
});
test('ignores broken projections',()=>{assert.equal(lessonMarkerPlacement({x:NaN,y:0,z:0}),null);assert.equal(lessonMarkerPlacement(null),null)});
