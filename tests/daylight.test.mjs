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
 const total=DAYLIGHT_TIMING.toNight+DAYLIGHT_TIMING.hold+DAYLIGHT_TIMING.toDawn+DAYLIGHT_TIMING.toDay;
 assert.ok(total>=1500&&total<=2500,total);
});

test('the sun crosses the sky during a shift and the light dims only slightly',async()=>{
 const {shiftDaylight,sunPath,SHIFT_DIMMING}=await import('../dist/daylight.js');
 const start=shiftDaylight(0),end=shiftDaylight(1);
 assert.ok(Math.abs(start.sunPos[0]-DAYLIGHT_PRESETS.day.sunPos[0])<.01&&Math.abs(start.sunPos[1]-DAYLIGHT_PRESETS.day.sunPos[1])<.01);
 assert.ok(end.sunPos[0]<start.sunPos[0]-7,'sun moves right to left');
 assert.notEqual(end.background,start.background,'light warms toward sunset');
 assert.ok(SHIFT_DIMMING<=.4);
 assert.deepEqual(sunPath(1).map(v=>+v.toFixed(3)),DAYLIGHT_PRESETS.sunset.sunPos,'path ends where the sunset sun sits');
});

test('morning rises in the east: dawn sun sits low on the opposite side from the sunset sun',()=>{
 const {sunset,dawn,day}=DAYLIGHT_PRESETS;
 assert.ok(sunset.sunPos[0]<0&&dawn.sunPos[0]>0,'west at sunset, east at dawn');
 assert.ok(dawn.sunPos[1]<day.sunPos[1],'dawn sun is low');
});
