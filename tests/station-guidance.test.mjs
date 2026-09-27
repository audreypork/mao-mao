import test from 'node:test';
import assert from 'node:assert/strict';
import {needsGuidance,finishGuidance,createContextGuidance} from '../dist/station-guidance.js';
test('old browser completion does not suppress a new game tutorial',()=>{
 globalThis.localStorage={getItem:()=> '1',setItem:()=>{throw Error('Must not persist completion')}};
 assert.equal(needsGuidance('context-v1-coffee'),true);
 finishGuidance('context-v1-coffee');assert.equal(needsGuidance('context-v1-coffee'),false);
 assert.equal(needsGuidance('context-v1-sink'),true);
});
test('hints resume after an interrupted visit and stop only on completion',()=>{
 const labels=[];globalThis.document={getElementById:()=>true,createElement:()=>({hidden:true,textContent:'',offsetWidth:200,offsetHeight:40,setAttribute(){},classList:{toggle(){}},style:{setProperty(){}}})};
 const area={clientWidth:900,clientHeight:600,append(label){labels.push(label)}};
 const guidance=createContextGuidance(area);guidance.begin('matcha');guidance.show('Drag the scoop',{x:350,y:200});
 assert.equal(labels[0].hidden,false);assert.equal(labels[0].textContent,'Drag the scoop');
 guidance.hide();guidance.begin('matcha');guidance.show('Drag the scoop',{x:350,y:200});assert.equal(labels[0].hidden,false);
 guidance.complete();guidance.begin('matcha');guidance.show('Drag the scoop',{x:350,y:200});assert.equal(labels[0].hidden,true);
});
