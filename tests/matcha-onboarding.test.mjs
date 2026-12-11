import test from 'node:test';
import assert from 'node:assert/strict';
import {initialStations} from '../dist/stations.js';
import {initialUpgrades} from '../dist/upgrades.js';
import {tickAutoMatcha,prepareMatcha} from '../dist/matcha.js';
import {useStation} from '../dist/station-actions.js';
import {takeFridgeMilk} from '../dist/milk.js';
import {initialCustomers,tickCustomers,chooseMatchaOrder} from '../dist/customers.js';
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
 assert.equal(lessonGoal(s),'Make a matcha latte');
 assert.deepEqual(matchaLessonHint(s),{target:'cups',canInteract:true,text:'Go to the cup station'});
 s.held='clean';assert.equal(matchaLessonHint(s).text,'Go to matcha station');
 assert.equal(matchaLessonHint(s,{near:'matcha'}).text,'Press F to put the cup down');
 useStation(s,target);assert.equal(s.held,null);assert.equal(matchaLessonHint(s).text,'Make the matcha');
 for(const a of ['scoop','water'])prepareMatcha(s,a);for(let i=0;i<20;i++)prepareMatcha(s,'whisk',.08);prepareMatcha(s,'pour');
 assert.equal(matchaLessonHint(s).text,'Get milk');assert.equal(matchaLessonHint(s,{fridgeOpen:true}).text,'');
 takeFridgeMilk(s);assert.equal(matchaLessonHint(s,{near:'matcha'}).text,'Press F to add');
 useStation(s,target);assert.equal(matchaLessonHint(s).text,'It’s steaming...');
 tickAutoMatcha(s,4);assert.equal(matchaLessonHint(s).text,'Pick up your matcha');
 useStation(s,target);assert.equal(s.held,'matcha-latte');assert.equal(matchaLessonHint(s).text,'Walk to Rat');
 const model=lessonCardModel(s,{goal:lessonGoal(s),step:matchaLessonHint(s)});assert.equal(model.title,'Make a matcha latte');assert.equal(model.picture,'matcha');
 customers.people[0].phase='leaving';assert.equal(matchaLessonPaused(s,customers),false);assert.equal(s.matchaLesson.complete,true);
 assert.equal(matchaLessonHint(s),null);
 const next=initialCustomers(s,7);assert.equal(next.people[0].order,'matcha');assert.equal(s.matchaLesson.drink,'matcha');assert.deepEqual(s.matchaLesson.learned,['matcha-latte']);
});
function finishLesson(s,customers){customers.people[0].phase='leaving';matchaLessonPaused(s,customers);assert.equal(s.matchaLesson.complete,true)}
test('matcha drinks arrive one per shift: matcha latte, then plain matcha, then dirty matcha latte',()=>{
 const s=kitchen(),menu=()=>{const seen=new Set();for(let i=0;i<200;i++)seen.add(chooseMatchaOrder(s,null,()=>i/200));return seen};
 let customers=initialCustomers(s,6);tickCustomers(customers,s,1.7);matchaLessonPaused(s,customers);
 assert.ok(!menu().has('matcha')&&!menu().has('dirty-matcha-latte'),'nothing new before the first lesson ends');
 finishLesson(s,customers);assert.deepEqual([...menu()].filter(d=>d.includes('matcha')),['matcha-latte']);
 customers=initialCustomers(s,7);assert.equal(customers.people[0].order,'matcha');tickCustomers(customers,s,1.7);matchaLessonPaused(s,customers);
 assert.equal(lessonGoal(s),'Make a plain matcha');
 s.held='matcha';assert.equal(matchaLessonHint(s).text,'Walk to Rat','plain matcha skips the milk');s.held=null;
 finishLesson(s,customers);assert.ok(menu().has('matcha')&&!menu().has('dirty-matcha-latte'));
 // auds (Dec 11): no dirty matcha latte until the automatic whisk upgrade is bought.
 assert.notEqual(initialCustomers(s,8).people[0].order,'dirty-matcha-latte');assert.ok(!menu().has('dirty-matcha-latte'));
 s.upgrades.matchaAuto=true;
 customers=initialCustomers(s,9);assert.equal(customers.people[0].order,'dirty-matcha-latte');tickCustomers(customers,s,1.7);matchaLessonPaused(s,customers);
 assert.equal(lessonGoal(s),'Make a dirty matcha latte');
 finishLesson(s,customers);assert.ok(menu().has('dirty-matcha-latte'));
 assert.equal(initialCustomers(s,10).people[0].order==='dirty-matcha-latte'&&!s.matchaLesson.complete,false,'no more matcha lessons');
});
test('dirty matcha latte lesson: make the matcha latte, then add coffee at the coffee machine',()=>{
 const s=kitchen();s.upgrades.coffee=1;s.upgrades.matchaAuto=true;s.matchaLesson={drink:'matcha',complete:true,learned:['matcha-latte']};
 const customers=initialCustomers(s,8);assert.equal(customers.people[0].order,'dirty-matcha-latte');tickCustomers(customers,s,1.7);matchaLessonPaused(s,customers);
 s.held='matcha-latte';assert.deepEqual(matchaLessonHint(s),{target:'coffee',canInteract:true,text:'Walk to coffee machine'});
 assert.equal(matchaLessonHint(s,{near:'coffee'}).text,'Press F to add coffee');
 s.brew={inputCup:'matcha-latte',remaining:2.5,manual:false,prep:4,drink:'dirty-matcha-latte'};s.held=null;
 assert.equal(matchaLessonHint(s).text,'It’s brewing...');
 s.brew.remaining=0;assert.equal(matchaLessonHint(s,{near:'coffee'}).text,'Press F to get your drink');
 s.brew=null;s.held='dirty-matcha-latte';assert.equal(matchaLessonHint(s).text,'Walk to Rat');
 s.held='latte';assert.equal(matchaLessonHint(s,{near:'matcha'}).text,'Press F to add matcha');
});
test('no matcha station, no matcha lesson',()=>{
 const s=initialStations();s.fridgePlaced=true;s.milkLesson={complete:true};
 initialCustomers(s,6);assert.equal(s.matchaLesson,undefined);
});
test('automatic matcha: get the milk while it whisks; a plain matcha in hand goes back on the station',()=>{
 const s=kitchen();s.upgrades.matchaAuto=true;const customers=initialCustomers(s,6);tickCustomers(customers,s,1.7);matchaLessonPaused(s,customers);
 s.held='clean';useStation(s,target);assert.equal(s.matcha.automatic,true);
 assert.equal(matchaLessonHint(s).text,'Get milk');
 takeFridgeMilk(s);assert.equal(matchaLessonHint(s,{near:'matcha'}).text,'Press F to add');useStation(s,target);assert.equal(s.matcha.milkRemaining,3);
 assert.equal(matchaLessonHint(s).text,'It’s steaming...');tickAutoMatcha(s,4);
 assert.equal(matchaLessonHint(s).text,'Pick up your matcha');useStation(s,target);assert.equal(s.held,'matcha-latte');
 const t=kitchen();t.matchaLesson={started:true,complete:false,milk:true};t.held='matcha';
 assert.deepEqual(matchaLessonHint(t),{target:'matcha',canInteract:true,text:'Go to matcha station'});
});
test('during the lesson a plain matcha cannot be taken off the station before its milk',()=>{
 const s=kitchen(),customers=initialCustomers(s,6);tickCustomers(customers,s,1.7);matchaLessonPaused(s,customers);
 s.held='clean';useStation(s,target);for(const a of ['scoop','water'])prepareMatcha(s,a);for(let i=0;i<20;i++)prepareMatcha(s,'whisk',.08);prepareMatcha(s,'pour');
 useStation(s,target);assert.equal(s.held,null);assert.ok(s.matcha);
});
