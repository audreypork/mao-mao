import test from 'node:test';
import {execFileSync} from 'node:child_process';

test('body size defaults safely, persists in looks, and keeps clothing and accessories together',()=>{
 execFileSync(process.execPath,['--experimental-vm-modules','--input-type=module','-e',`
  import assert from 'node:assert/strict';
  import {readFileSync} from 'node:fs';
  import {SourceTextModule} from 'node:vm';
  import {pathToFileURL} from 'node:url';
  const root=pathToFileURL(process.cwd()+'/dist/'),modules=new Map();
  function load(url){if(!modules.has(url.href))modules.set(url.href,new SourceTextModule(readFileSync(url,'utf8'),{identifier:url.href}));return modules.get(url.href)}
  const entry=load(new URL('cat-customisation.js',root));
  await entry.link((s,p)=>load(s==='three'?new URL('vendor/three.module.js',root):new URL(s,p.identifier)));await entry.evaluate();
  const {cleanLook,applyCatLook}=entry.namespace;
  for(const value of [undefined,null,NaN,Infinity,'90'])assert.equal(cleanLook({bodySize:value}).bodySize,50);
  assert.equal(cleanLook({bodySize:-20}).bodySize,0);assert.equal(cleanLook({bodySize:200}).bodySize,100);
  const saved=cleanLook(JSON.parse(JSON.stringify(cleanLook({bodySize:81,accessory:'frog'}))));assert.equal(saved.bodySize,81);
  const art=[...modules.values()].find(m=>m.identifier.includes('/character-art.js'));
  const cat=art.namespace.createCatBarista(),other=art.namespace.createCatBarista();
  const physique=cat.model.getObjectByName('cat-physique');
  const headScale=cat.head.scale.toArray(),headPosition=cat.head.position.toArray();
  assert.deepEqual(physique.scale.toArray(),[1,1,1]);
  const joints=Object.values(cat.limbs).map(l=>l.position.toArray());
  for(const bodySize of [0,100,50]){
   applyCatLook(cat,cleanLook({bodySize,accessory:'frog'}));cat.update(.016);cat.accessory.update(.016);
   assert.deepEqual(cat.head.scale.toArray(),headScale);assert.deepEqual(cat.head.position.toArray(),headPosition);
   assert.deepEqual(Object.values(cat.limbs).map(l=>l.position.toArray()),joints);
   for(const limb of Object.values(cat.limbs))assert.equal(limb.parent,physique);
   assert.equal(cat.tail.parent,physique);assert.equal(cat.accessory.selected,'frog');
   cat.model.updateMatrixWorld(true);cat.model.traverse(o=>assert.ok(o.matrixWorld.elements.every(Number.isFinite)));
  }
  assert.deepEqual(physique.scale.toArray(),[1,1,1]);
  applyCatLook(cat,saved);assert.ok(physique.scale.x>1);
  assert.deepEqual(other.model.getObjectByName('cat-physique').scale.toArray(),[1,1,1]);
 `],{cwd:new URL('..',import.meta.url),stdio:'pipe'});
});
