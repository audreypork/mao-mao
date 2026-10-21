import test from 'node:test';
import {execFileSync} from 'node:child_process';

test('the complete game module graph links before browser startup',()=>{
 execFileSync(process.execPath,['--experimental-vm-modules','--input-type=module','-e',`
  import {readFileSync} from 'node:fs';
  import {SourceTextModule} from 'node:vm';
  import {pathToFileURL} from 'node:url';
  const root=pathToFileURL(process.cwd()+'/dist/');
  const modules=new Map();
  function load(url){
   if(!modules.has(url.href))modules.set(url.href,new SourceTextModule(readFileSync(url,'utf8'),{identifier:url.href}));
   return modules.get(url.href);
  }
  await load(new URL('game.js',root)).link((specifier,parent)=>load(
   specifier==='three'?new URL('vendor/three.module.js',root):new URL(specifier,parent.identifier)
  ));
 `],{cwd:new URL('..',import.meta.url),stdio:'pipe'});
});
