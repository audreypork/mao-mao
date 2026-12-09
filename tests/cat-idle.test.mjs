import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createIdle} from '../dist/idle.js';
const vector=()=>({x:0,y:0,z:0,set(x,y,z){Object.assign(this,{x,y,z})}});
const rig=()=>({tail:{rotation:vector()},ears:[{rotation:vector()},{rotation:vector()}]});
test('a still cat swishes its tail, curls the tip and twitches an ear, all subtly',()=>{
 const cat=rig(),idle=createIdle(cat,()=>.5);let tailY=new Set(),curl=0,twitch=0,breath=0;
 for(let i=0;i<60*20;i++){idle.update(1/60);tailY.add(cat.tail.rotation.y.toFixed(3));curl=Math.max(curl,cat.tail.rotation.z);twitch=Math.min(twitch,...cat.ears.map(e=>e.rotation.x))}
 assert.ok(tailY.size>100,'tail keeps moving');assert.ok(Math.abs(cat.tail.rotation.y)<.3);
 assert.ok(curl>.1&&curl<=.17,'tip curls now and then');assert.ok(twitch<-.2&&twitch>=-.36,'an ear flicks back');
});
test('walking settles the idle so only a gentle tail sway is left',()=>{
 const cat=rig(),idle=createIdle(cat,()=>.5);
 for(let i=0;i<60*20;i++){idle.update(1/60,0);assert.ok(cat.tail.rotation.z===0);cat.ears.forEach(e=>assert.ok(e.rotation.x===0))}
});
test('the player cat and customiser preview idle only when no emote is playing',()=>{
 const game=fs.readFileSync(new URL('../dist/game.js',import.meta.url),'utf8'),custom=fs.readFileSync(new URL('../dist/cat-customisation.js',import.meta.url),'utf8');
 const update=game.slice(game.indexOf('function updatePlayer('));
 assert.ok(update.indexOf('if(emotes.update(dt))return;')<update.indexOf('idle.update(dt,1-intensity)'));
 assert.match(custom,/if\(!previewEmotes\.update\(dt\)\)previewIdle\.update\(dt\);/);
 assert.doesNotMatch(custom,/preview\.head\.rotation/,'the head stays still so the neck never pokes through the collar');
});
test('idle never moves the body, so clothes stay put at every body size',()=>{
 const idle=fs.readFileSync(new URL('../dist/idle.js',import.meta.url),'utf8'),game=fs.readFileSync(new URL('../dist/game.js',import.meta.url),'utf8'),custom=fs.readFileSync(new URL('../dist/cat-customisation.js',import.meta.url),'utf8');
 assert.doesNotMatch(idle.replace(/\/\/.*\n/g,''),/body|head|limbs/);
 assert.match(game,/body\.position\.y=Math\.abs\(Math\.sin\(walkTime\)\)\*intensity\*\.055;/);
 assert.doesNotMatch(custom,/preview\.body\.position/);
});
test('a slim cat\'s neck narrows with its body so it stays inside the collar',()=>{
 execFileSync(process.execPath,['--experimental-vm-modules','--input-type=module','-e',`
  import assert from 'node:assert/strict';
  import {readFileSync} from 'node:fs';
  import {SourceTextModule} from 'node:vm';
  import {pathToFileURL} from 'node:url';
  const root=pathToFileURL(process.cwd()+'/dist/'),modules=new Map();
  function load(url){if(!modules.has(url.href))modules.set(url.href,new SourceTextModule(readFileSync(url,'utf8'),{identifier:url.href}));return modules.get(url.href)}
  const entry=load(new URL('character-art.js',root));
  await entry.link((s,p)=>load(s==='three'?new URL('vendor/three.module.js',root):new URL(s,p.identifier)));await entry.evaluate();
  const cat=entry.namespace.createCatBarista(),skin=cat.head.children.find(c=>c.isMesh).geometry.attributes.position;
  const widest=(lo,hi)=>{let m=0;for(let i=0;i<skin.count;i++){const y=skin.getY(i);if(y>=lo&&y<=hi)m=Math.max(m,Math.abs(skin.getX(i)))}return m};
  const neck=widest(-.6,-.45),face=widest(-.1,.1);
  cat.setBodySize(0);assert.ok(Math.abs(widest(-.6,-.45)-neck*.8)<1e-4);assert.equal(widest(-.1,.1),face);
  cat.setBodySize(100);assert.ok(Math.abs(widest(-.6,-.45)-neck*1.2)<1e-4);assert.equal(widest(-.1,.1),face);
  cat.setBodySize(50);assert.ok(Math.abs(widest(-.6,-.45)-neck)<1e-6);
 `],{cwd:new URL('..',import.meta.url),stdio:'pipe'});
});
