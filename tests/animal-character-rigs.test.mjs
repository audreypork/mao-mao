import test from 'node:test';
import {execFileSync} from 'node:child_process';

test('animal replacements preserve customer joints and employee look/animation contracts',()=>{
 execFileSync(process.execPath,['--experimental-vm-modules','--input-type=module','-e',`
  import assert from 'node:assert/strict';
  import {readFileSync} from 'node:fs';
  import {SourceTextModule} from 'node:vm';
  import {pathToFileURL} from 'node:url';
  const root=pathToFileURL(process.cwd()+'/dist/'),modules=new Map();
  function load(url){if(!modules.has(url.href))modules.set(url.href,new SourceTextModule(readFileSync(url,'utf8'),{identifier:url.href}));return modules.get(url.href)}
  const entry=load(new URL('cat-customisation.js',root));
  await entry.link((s,p)=>load(s==='three'?new URL('vendor/three.module.js',root):new URL(s,p.identifier)));await entry.evaluate();
  const art=[...modules.values()].find(m=>m.identifier.includes('/character-art.js')).namespace;
  const original=art.createCatBarista();
  for(let i=0;i<4;i++){
   const mouse=art.createBusinessMouseCustomer(i);
   assert.equal(mouse.model.userData.species,'mouse');
   assert.deepEqual(mouse.body.scale.toArray(),original.body.scale.toArray());
   for(const key of Object.keys(original.limbs))assert.deepEqual(mouse.limbs[key].position.toArray(),original.limbs[key].position.toArray());
   for(const pose of [0,.4,-1.1,-Math.PI/2]){
    for(const limb of Object.values(mouse.limbs))limb.rotation.x=pose;
    mouse.update(.016);mouse.model.updateMatrixWorld(true);mouse.model.traverse(o=>assert.ok(o.matrixWorld.elements.every(Number.isFinite)));
   }
  }
  const dog=art.createDogBarista(),cat=art.createCatBarista();
  assert.equal(dog.model.userData.species,'dog');assert.equal(cat.model.userData.species,'cat');
  assert.ok(dog.model.getObjectByName('dog-muzzle'));assert.ok(!cat.model.getObjectByName('dog-muzzle'));
  for(const fur of ['ginger','cream','grey','chocolate','black','white']){
   entry.namespace.applyCatLook(dog,entry.namespace.cleanLook({fur}));
   dog.limbs.leftLeg.rotation.x=.5;dog.limbs.rightLeg.rotation.x=-.5;
   dog.update(.016);dog.accessory.update(.016);dog.model.updateMatrixWorld(true);
   dog.model.traverse(o=>assert.ok(o.matrixWorld.elements.every(Number.isFinite)));
  }
 `],{cwd:new URL('..',import.meta.url),stdio:'pipe'});
});
