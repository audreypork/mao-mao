import {migrateFridgeSave} from '../dist/fridge.js';
import {migrateMachines} from '../dist/machines.js';
import test from 'node:test';
import fs from 'node:fs';
import vm from 'node:vm';
import {createSaveMenu} from '../dist/save-menu.js';
import assert from 'node:assert/strict';
import {createSaveStore,consumeGameLaunch,queueGameLaunch,validGame,automaticGameLaunch,savedGameLabel} from '../dist/save-games.js';
import {initialStations} from '../dist/stations.js';
import {initialCustomers} from '../dist/customers.js';
import {initialRound,startRound} from '../dist/rounds.js';
import {initialUpgrades} from '../dist/upgrades.js';
import {initialLayout} from '../dist/layout.js';
function memory(){const data=new Map();return{data,getItem:key=>data.get(key)??null,setItem:(key,v)=>data.set(key,v),removeItem:key=>data.delete(key)}}
function game(){const round=initialRound();startRound(round,47);round.phase='finished';round.result='passed';round.remaining=0;return{round,customers:{...initialCustomers(),money:63},layout:initialLayout(),kitchen:initialStations(),upgrades:initialUpgrades(),player:{x:1,z:2,angle:0},look:{fur:'black',accessory:'frog'},doneRound:2,phone:{stage:'shop',introPrompted:true,answered:true},learned:['context-v1-coffee']}}
test('three independent save files retain complete cafe state across a fresh store',()=>{
 const storage=memory(),store=createSaveStore(storage),state=game();
 state.kitchen.matcha={step:2,progress:.6,ready:false,drink:'matcha-latte'};
 state.kitchen.groceryMilk=9;state.upgrades.freezer=true;state.layout[1].stored=true;
 for(let slot=0;slot<3;slot++){state.customers.money=63+slot;store.save(slot,state)}
 const reopened=createSaveStore(storage);
 assert.equal(reopened.list().length,3);assert.equal(reopened.list()[1].entry.game.round.number,1);
 assert.equal(reopened.load(0).customers.money,63);assert.equal(reopened.load(2).customers.money,65);
 assert.deepEqual(reopened.load(2),migrateFridgeSave({...structuredClone(state),kitchen:migrateMachines(structuredClone(state.kitchen),state.upgrades)}));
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
 queueGameLaunch(session,'load',2);assert.deepEqual(consumeGameLaunch(session,store),{type:'load',slot:2,game:migrateFridgeSave({...structuredClone(state),kitchen:migrateMachines(structuredClone(state.kitchen),state.upgrades)})});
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

test('service cannot overwrite a kitchen checkpoint',()=>{
 const storage=memory(),store=createSaveStore(storage),state=game();store.save(0,state);
 const before=storage.getItem('purr-game-v1-0');startRound(state.round,state.customers.money);
 assert.throws(()=>store.save(0,state,{overwrite:true}),/kitchen preparation/);
 assert.equal(storage.getItem('purr-game-v1-0'),before);
});
test('legacy service saves return to kitchen preparation for the same round',()=>{
 const storage=memory(),store=createSaveStore(storage),state=game();
 startRound(state.round,63);delete state.round.shiftsCompleted;state.round.startingMilk=8;state.customers.money=81;state.kitchen.groceryMilk=3;state.kitchen.held='coffee';
 storage.setItem('purr-game-v1-0',JSON.stringify({version:1,game:state}));
 const loaded=store.load(0);
 assert.equal(loaded.round.phase,'ready');assert.equal(loaded.round.retrying,true);
 assert.equal(loaded.customers.money,63);assert.equal(loaded.kitchen.groceryMilk,undefined);assert.equal(loaded.kitchen.held,null);
 assert.equal(savedGameLabel(loaded),'$63 after 1 shift');
 startRound(loaded.round,63);assert.equal(loaded.round.number,2);
});
test('save cards show completed shifts and current cash',()=>{
 const state=game();state.round=initialRound();state.customers.money=0;
 assert.equal(savedGameLabel(state),'$0, no shifts yet');
 state.round={...state.round,number:2,shiftsCompleted:2,phase:'finished',result:'passed'};state.customers.money=120;
 assert.equal(savedGameLabel(state),'$120 after 2 shifts');
 state.round.result='failed';assert.equal(savedGameLabel(state),'$120 after 2 shifts');
 state.round.phase='ready';state.round.result=null;state.round.retrying=true;
 assert.equal(savedGameLabel(state),'$120 after 2 shifts');
});

test('manual saving remains restricted to kitchen preparation',()=>{
 const source=fs.readFileSync(new URL('../dist/game.js',import.meta.url),'utf8');
 const context=vm.createContext({gameStarted:true,round:{phase:'playing'},changingGame:false,multiplayer:null,catCustomisation:null});
 vm.runInContext(source.slice(source.indexOf('function canSaveGame()'),source.indexOf('function openSavedGames()')),context);
 assert.equal(vm.runInContext('canSaveGame()',context),false);
 for(const phase of ['ready','finished']){context.round.phase=phase;assert.equal(vm.runInContext('canSaveGame()',context),true)}
});
test('in-game saved games only save: no Load, Overwrite rechecks kitchen access',()=>{
 const previous=globalThis.document;let dialog,allowed=true,saves=0,loads=0;
 function node(){const children=[],nodes=new Map();return{children,append(...items){children.push(...items)},replaceChildren(){children.length=0},setAttribute(){},focus(){},addEventListener(){},showModal(){},querySelector(key){if(!nodes.has(key))nodes.set(key,node());return nodes.get(key)}}}
 try{
  globalThis.document={createElement:node,body:{append(el){dialog=el}}};
  const menu=createSaveMenu({store:{list:()=>[{id:0,entry:{game:game()}}],save(){saves++}},getGame:game,canSave:()=>allowed,canLoad:()=>allowed,onLaunch(){loads++}});
  menu.open();
  let actions=dialog.querySelector('.save-slots').children[0].children[1].children;
  assert.deepEqual(actions.map(b=>b.textContent),['Overwrite']);
  actions[0].onclick();allowed=false;dialog.querySelector('.save-confirm-yes').onclick();assert.equal(saves,0);
  allowed=true;actions[0].onclick();dialog.querySelector('.save-confirm-yes').onclick();assert.equal(saves,1);
  menu.open({initial:true});
  actions=dialog.querySelector('.save-slots').children[0].children[1].children;
  assert.deepEqual(actions.map(b=>b.textContent),['Load']);
  actions[0].onclick();assert.equal(loads,1);
 }finally{globalThis.document=previous}
});

test('milk saved in the removed temperature menu resumes steaming on load',()=>{
 const storage=memory(),store=createSaveStore(storage),state=game();
 state.kitchen.milk={type:'regular',amount:1,temperature:20,texture:0,steamed:false,poured:0};state.kitchen.milkSupply=true;
 store.save(0,state);const loaded=store.load(0);
 assert.equal(loaded.kitchen.stations.find(m=>m.type==='coffee').milk.remaining,3);
 assert.equal(loaded.customers.money,state.customers.money);
});
test('a café that ended the day in the red still saves and loads (the exterminator visits on load)',()=>{
 const storage=memory(),store=createSaveStore(storage),state=game();state.customers.money=-40;
 assert.equal(validGame(state),true);store.save(0,state);
 assert.equal(createSaveStore(storage).load(0).customers.money,-40);
 assert.equal(savedGameLabel(state).startsWith('−$40'),true);
});

test('saved games show when each slot was saved, adding the year only for older saves',async()=>{
 const {savedWhen}=await import('../dist/save-menu.js');
 const now=new Date(2026,11,11,23,0);
 assert.equal(savedWhen('nope',now),'');
 assert.ok(!savedWhen(new Date(2026,11,11,9,5).toISOString(),now).includes('2026'));
 assert.ok(savedWhen(new Date(2025,0,3,9,5).toISOString(),now).includes('2025'));
});
