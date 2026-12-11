import test from 'node:test';
import {execFileSync} from 'node:child_process';

test('staff dogs wear a role-coloured uniform that differs from the player cat',()=>{
 execFileSync(process.execPath,['--experimental-vm-modules','--input-type=module','-e',`
  import assert from 'node:assert/strict';
  import {readFileSync} from 'node:fs';
  import {SourceTextModule} from 'node:vm';
  import {pathToFileURL} from 'node:url';
  const root=pathToFileURL(process.cwd()+'/dist/'),modules=new Map();
  function load(url){const key=url.href.split('?')[0];if(!modules.has(key))modules.set(key,new SourceTextModule(readFileSync(new URL(key),'utf8'),{identifier:url.href}));return modules.get(key)}
  const entry=load(new URL('staff-outfit.js',root));
  await entry.link((s,p)=>load(s==='three'?new URL('vendor/three.module.js',root):new URL(s,p.identifier)));await entry.evaluate();
  const outfit=entry.namespace,custom=[...modules.values()].find(m=>m.identifier.includes('/cat-customisation.js')).namespace;
  const art=[...modules.values()].find(m=>m.identifier.includes('/character-art.js')).namespace;
  const looks=['barista','server','washer'].map((role,face)=>outfit.staffLook({role,face}));
  for(const look of looks){
   assert.equal(look.accessory,'cap');assert.equal(look.shirt,'cream');assert.equal(look.cap,look.apron);
   assert.notEqual(look.shirt,custom.DEFAULT_LOOK.shirt);
  }
  assert.equal(new Set(looks.map(l=>l.apron)).size,3,'each role has its own colour');
  assert.equal(custom.cleanLook({}).cap,undefined,'the player look never gains a cap colour');
  const dog=art.createDogBarista();custom.applyCatLook(dog,looks[1]);
  const blue=custom.COLOURS.find(c=>c[0]==='blue')[2].slice(1);let tinted=false;
  dog.model.traverse(o=>{if(o.material?.color?.getHexString?.()===blue&&o.parent?.visible&&o.geometry?.type==='SphereGeometry')tinted=true});
  assert.ok(tinted,'the cap takes the role colour');
 `],{stdio:'inherit'});
});
