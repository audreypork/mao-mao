import test from 'node:test';
import assert from 'node:assert/strict';
import {createPhone} from '../dist/phone.js';
import {phoneHarness} from './helpers/phone-dom.mjs';

const round={phase:'finished',earned:105,shiftsCompleted:0};
const mochi={id:'s1',candidateId:'c1',name:'Mochi',speed:2.3,specialty:'coffee',workAreaSize:3,role:'washer',machineId:'sink'};
const esc=dialog=>{let prevented=false;dialog.listeners.keydown({key:'Escape',repeat:false,defaultPrevented:false,preventDefault(){prevented=true},stopPropagation(){}});return prevented};

test('Esc on a staff profile goes back to the team instead of closing the phone',()=>{
 const state={round,money:100,members:[mochi],candidates:[{candidateId:'c2',name:'Bean',speed:2,specialty:'coffee',workAreaSize:3}],stations:[{id:'sink',label:'Sink 1',role:'washer'}]};
 const h=phoneHarness(createPhone);
 try{
  const ui=h.make({savedState:{staffCallComplete:true},getState:()=>state});
  assert.equal(ui.phone.openStaff('s1'),true);
  assert.equal(ui.nodes.get('.candidate-profile').hidden,false);
  assert.equal(esc(ui.dialog),true);
  assert.equal(ui.dialog.open,true,'phone stays open');
  assert.equal(ui.nodes.get('.staff-sheet').hidden,false,'back on my team');
  // From the team sheet, recruits -> Esc -> team again.
  ui.nodes.get('.staff-hire').onclick();
  assert.equal(ui.nodes.get('.recruit-page').hidden,false);
  esc(ui.dialog);
  assert.equal(ui.nodes.get('.staff-sheet').hidden,false);
  // Candidate profile -> Esc -> recruits.
  ui.nodes.get('.staff-hire').onclick();ui.nodes.get('.recruit-list').children[0].onclick();
  assert.equal(ui.nodes.get('.candidate-profile').hidden,false);
  esc(ui.dialog);
  assert.equal(ui.nodes.get('.recruit-page').hidden,false);
  // Only the top screen closes.
  esc(ui.dialog);esc(ui.dialog);
  assert.equal(ui.dialog.open,false);
 }finally{h.restore()}
});

test('Next shift always says the hiring rule in auds\'s words, right under the heading',async()=>{
 const src=(await import('node:fs')).readFileSync(new URL('../dist/phone.js',import.meta.url),'utf8');
 assert.match(src,/<h2>Next shift<\/h2>.*?<\/div><p class="staff-hire-note"><span class="hire-note-text">You can hire 1x per shift<\/span>/);
});
