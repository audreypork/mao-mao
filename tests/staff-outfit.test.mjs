import test from 'node:test';
import {execFileSync} from 'node:child_process';

test('staff dogs wear a staff-only uniform that differs from the player cat',()=>{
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
   assert.equal(look.wear,'bow-tie');assert.equal(look.wearColour,'denim');assert.equal(look.shirt,'cream');
   assert.notEqual(look.shirt,custom.DEFAULT_LOOK.shirt);
  }
  
  assert.equal(custom.cleanLook({}).wear,undefined,'the player look never gains staff wear');
  const dog=art.createDogBarista();custom.applyCatLook(dog,looks[1]);
  let meshes=0;dog.head.traverse(()=>meshes++);
  custom.applyCatLook(dog,looks[1]);let after=0;dog.head.traverse(()=>after++);assert.equal(after,meshes,'re-applying a look replaces staff wear, not stacks it');
  const plain=art.createCatBarista();let base=0;plain.head.traverse(()=>base++);custom.applyCatLook(plain,custom.cleanLook({}));let still=0;plain.head.traverse(()=>still++);assert.equal(still,base);
 `],{stdio:'inherit'});
});
