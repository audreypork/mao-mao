import test from 'node:test';
import assert from 'node:assert/strict';
import {DAYLIGHT_PRESETS,DAYLIGHT_TIMING,mixDaylight,restingDaylight} from '../dist/daylight.js';

test('café rests at sunset between shifts once a shift is done, daytime otherwise',()=>{
 assert.equal(restingDaylight('ready',0),'day');
 assert.equal(restingDaylight('ready',2),'sunset');
 assert.equal(restingDaylight('finished',1),'sunset');
 assert.equal(restingDaylight('playing',3),'day');
});

test('mixing day to night blends colours, numbers and the sun position',()=>{
 const {day,night}=DAYLIGHT_PRESETS;
 assert.deepEqual(mixDaylight(day,night,0),{...day});
 assert.deepEqual(mixDaylight(day,night,1),{...night});
 const half=mixDaylight(day,night,.5);
 assert.match(half.background,/^#[0-9a-f]{6}$/);
 assert.equal(half.hemi,(day.hemi+night.hemi)/2);
 assert.deepEqual(half.sunPos,day.sunPos.map((v,i)=>(v+night.sunPos[i])/2));
});

test('start transition stays snappy',()=>{
 const total=DAYLIGHT_TIMING.toNight+DAYLIGHT_TIMING.hold+DAYLIGHT_TIMING.toDay;
 assert.ok(total>=1500&&total<=2500,total);
});
