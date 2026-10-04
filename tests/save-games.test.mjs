import test from 'node:test';
import assert from 'node:assert/strict';
import {createSaveStore,consumeGameLaunch,queueGameLaunch,validGame,automaticGameLaunch} from '../dist/save-games.js';
import {initialStations} from '../dist/stations.js';
import {initialCustomers} from '../dist/customers.js';
import {initialRound,startRound} from '../dist/rounds.js';
import {initialUpgrades} from '../dist/upgrades.js';
import {initialLayout} from '../dist/layout.js';
import {createCloverStory} from '../dist/clover-story.js';
function memory(){const data=new Map();return{data,getItem:key=>data.get(key)??null,setItem:(key,v)=>data.set(key,v),removeItem:key=>data.delete(key)}}
function game(){const round=initialRound();startRound(round,47);round.remaining=53;return{round,customers:{...initialCustomers(),money:63},layout:initialLayout(),kitchen:initialStations(),upgrades:initialUpgrades(),player:{x:1,z:2,angle:0},look:{fur:'black',accessory:'frog'},doneRound:2,phone:{stage:'shop',introPrompted:true,answered:true},learned:['context-v1-coffee']}}
test('three independent save files retain complete cafe state across a fresh store',()=>{
 const storage=memory(),store=createSaveStore(storage),state=game();
 state.kitchen.matcha={step:2,progress:.6,ready:false,drink:'matcha-latte'};
 state.kitchen.groceryMilk=9;state.upgrades.freezer=true;state.layout[1].stored=true;
 for(let slot=0;slot<3;slot++){state.customers.money=63+slot;store.save(slot,state)}
 const reopened=createSaveStore(storage);
 assert.equal(reopened.list().length,3);assert.equal(reopened.list()[1].entry.game.round.number,1);
 assert.equal(reopened.load(0).customers.money,63);assert.equal(reopened.load(2).customers.money,65);
 assert.deepEqual(reopened.load(2),state);
 state.customers.money=900;assert.equal(reopened.load(2).customers.money,65);
 assert.throws(()=>store.save(3,state));
});
test('overwriting is explicit and keeps the other slots intact',()=>{
 const store=createSaveStore(memory()),state=game();store.save(0,state);store.save(1,state);
 state.customers.money=125;
 assert.throws(()=>store.save(0,state),/Confirm/);assert.equal(store.load(0).customers.money,63);
 store.save(0,state,{overwrite:true});assert.equal(store.load(0).customers.money,125);assert.equal(store.load(1).customers.money,63);
});
test('load and new-game handoff survives a reload and is consumed once',()=>{
 const storage=memory(),session=memory(),store=createSaveStore(storage),state=game();store.save(2,state);
 queueGameLaunch(session,'load',2);assert.deepEqual(consumeGameLaunch(session,store),{type:'load',slot:2,game:state});
 assert.equal(consumeGameLaunch(session,store),null);
 queueGameLaunch(session,'new',1);assert.deepEqual(consumeGameLaunch(session,store),{type:'new',slot:1});
 assert.equal(store.list()[1].entry,null,'starting a new game does not overwrite before initialization');
});
test('damaged saves are isolated and cannot load; blocked storage never reports success',()=>{
 const storage=memory(),store=createSaveStore(storage);storage.setItem('purr-game-v1-0','{bad');
 store.save(1,game());assert.ok(store.list()[0].error);assert.equal(store.load(1).customers.money,63);
 assert.throws(()=>store.load(0),/cannot be loaded/);
 const broken=createSaveStore({getItem:()=>null,setItem:()=>{throw Error('Quota exceeded')}});
 assert.throws(()=>broken.save(0,game()),/Quota/);
 const state=game();state.round.phase='bad';assert.equal(validGame(state),false);
});
test('fridge gift resumes placement after a save during its celebration',()=>{
 const story=createCloverStory('celebration');assert.equal(story.stage,'placement');
 assert.equal(story.placed(true),true);assert.equal(story.stage,'ingredients');
 assert.equal(createCloverStory('shop').complete,true);
});

test('auto-continue only when all three slots are valid, choosing the newest save',()=>{
 const storage=memory(),store=createSaveStore(storage);
 assert.equal(automaticGameLaunch(store),null);
 store.save(0,game());store.save(1,game());
 assert.equal(automaticGameLaunch(store),null);
 store.save(2,game());
 const entry=JSON.parse(storage.getItem('purr-game-v1-1'));entry.savedAt='2099-01-01T00:00:00.000Z';
 storage.setItem('purr-game-v1-1',JSON.stringify(entry));
 assert.deepEqual(automaticGameLaunch(store),{type:'load',slot:1,game:store.load(1)});
 storage.setItem('purr-game-v1-0','broken');
 assert.equal(automaticGameLaunch(store),null);
});
