import test from 'node:test';
import assert from 'node:assert/strict';
const store=new Map();
globalThis.localStorage={getItem:k=>store.has(k)?store.get(k):null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k)};
const c=await import('../dist/controls.js');

test('default keys: WASD + F, arrows still move, copy is unchanged',()=>{
 c.resetKeys();
 assert.deepEqual(c.getKeys(),{up:'w',down:'s',left:'a',right:'d',use:'f',swap:'q'});
 assert.equal(c.canonicalKey('W'),'w');assert.equal(c.canonicalKey('F'),'f');assert.equal(c.canonicalKey('ArrowUp'),'arrowup');assert.equal(c.canonicalKey('q'),'q');
 assert.equal(c.keyText('Press F to serve'),'Press F to serve');assert.equal(c.keyText('Use WASD to move around'),'Use WASD to move around');
});

test('rebinding saves, maps the new key to the old name and rewrites prompts',()=>{
 c.resetKeys();
 assert.equal(c.setKey('use','E').ok,true);assert.equal(c.setKey('up','ArrowUp').ok,true);
 assert.equal(c.canonicalKey('e'),'f','E now does Use');assert.equal(c.canonicalKey('f'),'','F does nothing now');
 assert.equal(c.canonicalKey('ArrowUp'),'w');assert.equal(c.canonicalKey('w'),'','W no longer moves');
 assert.equal(c.keyText('Press F to serve'),'Press E to serve');
 assert.equal(c.keyText('Use WASD to move around'),'Use ↑ASD to move around');
 assert.deepEqual(JSON.parse(store.get('mao-key-bindings-v1')),{up:'arrowup',down:'s',left:'a',right:'d',use:'e',swap:'q'});
});

test('taking another action\'s key swaps them; game keys are refused',()=>{
 c.resetKeys();
 assert.deepEqual(c.setKey('up','f'),{ok:true,swapped:'use'});
 assert.equal(c.keyFor('up'),'f');assert.equal(c.keyFor('use'),'w');
 for(const key of ['Escape',' ','v','r','x','1','Shift','F5'])assert.equal(c.setKey('down',key).ok,false,key);
 c.resetKeys();assert.equal(c.isDefaultKeys(),true);
});

test('lesson copy never has to know about bindings: game.js runs it through keyText',async()=>{
 const fs=await import('node:fs');const src=fs.readFileSync(new URL('../dist/game.js',import.meta.url),'utf8');
 assert.match(src,/lessonCard\.show\(\{goal:keyText\(model\.title\),text:keyText\(model\.sub\)/);
 assert.match(src,/const k=canonicalKey\(e\.key\);if\(!k\)return;/);
});

test('Swap cups is rebindable: Q by default, a new key maps to q and Q stops swapping',()=>{
 c.resetKeys();
 assert.equal(c.actionLabel('swap'),'Q');assert.equal(c.canonicalKey('Q'),'q');
 assert.equal(c.setKey('swap','e').ok,true);assert.equal(c.canonicalKey('e'),'q');assert.equal(c.canonicalKey('q'),'');assert.equal(c.actionLabel('swap'),'E');
 c.resetKeys();assert.deepEqual(c.setKey('use','q'),{ok:true,swapped:'swap'});assert.equal(c.keyFor('swap'),'f');assert.equal(c.canonicalKey('f'),'q');
 c.resetKeys();
});
