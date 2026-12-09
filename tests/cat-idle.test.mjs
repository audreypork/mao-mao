import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createIdle} from '../dist/idle.js';
const vector=()=>({x:0,y:0,z:0,set(x,y,z){Object.assign(this,{x,y,z})}});
const rig=()=>({tail:{rotation:vector()},ears:[{rotation:vector()},{rotation:vector()}]});
test('a still cat swishes its tail, curls the tip and twitches an ear, all subtly',()=>{
 const cat=rig(),idle=createIdle(cat,()=>.5);let tailY=new Set(),curl=0,twitch=0,breath=0;
 for(let i=0;i<60*20;i++){breath=Math.max(breath,Math.abs(idle.update(1/60)));tailY.add(cat.tail.rotation.y.toFixed(3));curl=Math.max(curl,cat.tail.rotation.z);twitch=Math.min(twitch,...cat.ears.map(e=>e.rotation.x))}
 assert.ok(tailY.size>100,'tail keeps moving');assert.ok(Math.abs(cat.tail.rotation.y)<.3);
 assert.ok(curl>.1&&curl<=.17,'tip curls now and then');assert.ok(twitch<-.2&&twitch>=-.36,'an ear flicks back');
 assert.ok(breath>.005&&breath<=.0081,'breath stays tiny');
});
test('walking settles the idle so only a gentle tail sway is left',()=>{
 const cat=rig(),idle=createIdle(cat,()=>.5);
 for(let i=0;i<60*20;i++){assert.ok(idle.update(1/60,0)===0);assert.ok(cat.tail.rotation.z===0);cat.ears.forEach(e=>assert.ok(e.rotation.x===0))}
});
test('the player cat and customiser preview idle only when no emote is playing',()=>{
 const game=fs.readFileSync(new URL('../dist/game.js',import.meta.url),'utf8'),custom=fs.readFileSync(new URL('../dist/cat-customisation.js',import.meta.url),'utf8');
 const update=game.slice(game.indexOf('function updatePlayer('));
 assert.ok(update.indexOf('if(emotes.update(dt))return;')<update.indexOf('idle.update(dt,1-intensity)'));
 assert.match(custom,/if\(!previewEmotes\.update\(dt\)\)\{[^}]*previewIdle\.update\(dt\)/);
});
