import test from 'node:test';
import assert from 'node:assert/strict';
import {initialStations} from '../dist/stations.js';
import {initialUpgrades} from '../dist/upgrades.js';
import {tickAutoMatcha,prepareMatcha} from '../dist/matcha.js';
import {useStation} from '../dist/station-actions.js';
import {takeFridgeMilk} from '../dist/milk.js';
import {initialCustomers,tickCustomers} from '../dist/customers.js';
import {matchaLessonHint,matchaLessonPaused} from '../dist/matcha-onboarding.js';
import {lessonGoal,lessonCardModel} from '../dist/lesson-card.js';
const target={id:'counter-2',kind:'counter'};
function kitchen(){
 const s=initialStations();s.upgrades={...initialUpgrades(),matcha:true};
 s.stations.push({id:'matcha',counter:target.id,rotation:0});s.fridgePlaced=true;
 s.milkLesson={complete:true};return s;
}
test('first order after the matcha station arrives is a matcha latte with its own lesson card',()=>{
 const s=kitchen(),customers=initialCustomers(s,6);
 assert.equal(customers.people[0].order,'matcha-latte');assert.equal(matchaLessonHint(s),null);
 tickCustomers(customers,s,1.7);assert.equal(matchaLessonPaused(s,customers),true);
 assert.equal(lessonGoal(s),'Make a matcha');
 assert.deepEqual(matchaLessonHint(s),{target:'cups',canInteract:true,text:'Get a cup'});
 s.held='clean';assert.equal(matchaLessonHint(s).text,'Go to matcha station');
 assert.equal(matchaLessonHint(s,{near:'matcha'}).text,'Press F to use');
 useStation(s,target);assert.equal(s.held,null);assert.equal(matchaLessonHint(s).text,'Make the matcha');
 for(const a of ['scoop','water'])prepareMatcha(s,a);for(let i=0;i<20;i++)prepareMatcha(s,'whisk',.08);prepareMatcha(s,'pour');
 assert.equal(matchaLessonHint(s).text,'Get milk');assert.equal(matchaLessonHint(s,{fridgeOpen:true}).text,'');
 takeFridgeMilk(s);assert.equal(matchaLessonHint(s,{near:'matcha'}).text,'Press F to add');
 useStation(s,target);assert.equal(matchaLessonHint(s).text,'It’s steaming...');
 tickAutoMatcha(s,4);assert.equal(matchaLessonHint(s).text,'Pick up your matcha');
 useStation(s,target);assert.equal(s.held,'matcha-latte');assert.equal(matchaLessonHint(s).text,'Walk to Rat');
 const model=lessonCardModel(s,{goal:lessonGoal(s),step:matchaLessonHint(s)});assert.equal(model.title,'Make a matcha');assert.equal(model.picture,'matcha');
 customers.people[0].phase='leaving';assert.equal(matchaLessonPaused(s,customers),false);assert.equal(s.matchaLesson.complete,true);
 assert.equal(matchaLessonHint(s),null);initialCustomers(s,7);assert.equal(s.matchaLesson.complete,true);
});
test('no matcha station, no matcha lesson',()=>{
 const s=initialStations();s.fridgePlaced=true;s.milkLesson={complete:true};
 initialCustomers(s,6);assert.equal(s.matchaLesson,undefined);
});
