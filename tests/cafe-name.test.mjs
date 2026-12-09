import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

// cafe-name.js imports three.js for the sign; only the pure helpers are tested here.
const source=readFileSync(new URL('../dist/cafe-name.js',import.meta.url),'utf8');
const helpers=source.slice(source.indexOf('export const CAFE_NAME_LIMIT'),source.indexOf('// The same palette')).replaceAll('export ','');
const {cleanCafeName,validCafeName,CAFE_NAME_LIMIT}=new Function(helpers+';return{cleanCafeName,validCafeName,CAFE_NAME_LIMIT}')();

test('café names are tidied and capped so they fit on the sign',()=>{
 assert.equal(cleanCafeName('  Whisker   &  Bean'),'Whisker & Bean');
 assert.equal(cleanCafeName('x'.repeat(40)).length,CAFE_NAME_LIMIT);
 assert.equal(cleanCafeName(undefined),'');
 assert.equal(validCafeName('   '),false);
 assert.equal(validCafeName('Mao Mao'),true);
});

test('a new game asks for a café name before the cat customiser and saves it',()=>{
 const game=readFileSync(new URL('../dist/game.js',import.meta.url),'utf8');
 assert.match(game,/cafeNaming\.open\(cafeName\)\.then\(name=>\{cafeName=name;[^}]*catCustomisation\.open\(\{firstLaunch:true\}\)/);
 assert.match(game,/\.\.\.\(cafeName\?\{cafeName\}:\{\}\)/);
});

test('saved games use the café name as the slot title',()=>{
 const menu=readFileSync(new URL('../dist/save-menu.js',import.meta.url),'utf8');
 assert.match(menu,/title\.textContent=named\|\|/);
});

test('the sign never covers the Start button',()=>{
 const css=readFileSync(new URL('../dist/cafe-name.css',import.meta.url),'utf8');
 assert.match(css,/\.cafe-naming-scene\{pointer-events:none\}/);
 assert.match(css,/\.cafe-naming-start\{position:relative;z-index:2\}/);
});

test('selection and caret are painted on the sign, following the real input',()=>{
 const js=readFileSync(new URL('../dist/cafe-name.js',import.meta.url),'utf8'),css=readFileSync(new URL('../dist/cafe-name.css',import.meta.url),'utf8');
 assert.match(js,/selection:\[input\.selectionStart/);
 assert.match(js,/document\.addEventListener\('selectionchange'/);
 assert.match(js,/indexAt\(event\.clientX,event\.clientY\)/);
 assert.match(css,/input::selection\{background:transparent/);
});
