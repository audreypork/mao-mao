import test from 'node:test';
import assert from 'node:assert/strict';
import {RECIPES,ingredients} from '../dist/recipes.js';
import {initialStations} from '../dist/stations.js';
import {migrateMachines,createMachine} from '../dist/machines.js';
import {RECIPE_BOOK_ORDER,RECIPE_STEPS,unlockedRecipes,recipeBookEntries,stepCaption} from '../dist/recipe-book.js';
import {RESERVED_KEYS,canBind} from '../dist/controls.js';

const station={coffee:'coffee',matcha:'matcha',milk:'milk',ice:'ice'};
test('the recipe book lists every recipe once, with steps that use exactly its ingredients',()=>{
 assert.deepEqual([...RECIPE_BOOK_ORDER].sort(),Object.keys(RECIPES).sort());
 for(const kind of RECIPE_BOOK_ORDER){
  const steps=RECIPE_STEPS[kind];assert.equal(steps[0],'cups');
  assert.deepEqual(steps.slice(1).map(s=>station[s]).sort(),[...ingredients(kind)].sort(),kind);
 }
});
test('a new café only knows black coffee; the fridge adds the latte',()=>{
 const s=initialStations();migrateMachines(s);
 assert.deepEqual(unlockedRecipes(s),['coffee']);
 s.fridgePlaced=true;assert.deepEqual(unlockedRecipes(s),['coffee','latte']);
 const entries=recipeBookEntries(s);assert.equal(entries.length,RECIPE_BOOK_ORDER.length);
 assert.deepEqual(entries.filter(e=>e.unlocked).map(e=>e.kind),['coffee','latte']);
});
test('matcha drinks show up one lesson at a time, dirty matcha only after the automatic whisk',()=>{
 const s=initialStations();migrateMachines(s);s.fridgePlaced=true;s.stations.push(createMachine('matcha','matcha',{level:1,counter:'counter-2'}));
 s.matchaLesson={drink:'matcha-latte',complete:true,learned:[]};
 assert.deepEqual(unlockedRecipes(s),['coffee','latte','matcha-latte']);
 s.matchaLesson={drink:'dirty-matcha-latte',complete:true,learned:['matcha-latte','matcha']};
 assert.ok(!unlockedRecipes(s).includes('dirty-matcha-latte'));
 s.upgrades={...s.upgrades,matchaAuto:true};assert.ok(unlockedRecipes(s).includes('dirty-matcha-latte'));
});
test('captions are short with no full stops, and B is kept for the book',()=>{
 for(const kind of RECIPE_BOOK_ORDER)RECIPE_STEPS[kind].forEach((s,i)=>assert.ok(!stepCaption(s,i).includes('.')));
 assert.equal(stepCaption('coffee',3),'Add coffee at the coffee machine');
 assert.ok(RESERVED_KEYS.has('b'));assert.equal(canBind('b'),false);
});
import {basePrice,levelledPrice,recipeUpgradeCost,upgradeRecipe,recipeBonus,RECIPE_MAX_LEVEL} from '../dist/recipe-levels.js';
test('recipe levels: +20% of the base price per level, five levels, cost 3x base x level',()=>{
 assert.deepEqual([0,1,2,3,4,5].map(l=>levelledPrice('coffee',l)),[5,6,7,8,9,10]);
 assert.equal(levelledPrice('matcha-latte',5),24);
 assert.deepEqual([0,1,2,3,4].map(l=>recipeUpgradeCost('coffee',l)),[15,30,45,60,75]);
 assert.equal(recipeUpgradeCost('coffee',RECIPE_MAX_LEVEL),null);
 assert.equal(basePrice('latte'),6);assert.equal(basePrice('dirty-matcha-latte'),17);
 const kitchen={},wallet={money:40};
 assert.equal(upgradeRecipe(kitchen,wallet,'coffee').ok,true);assert.equal(wallet.money,25);assert.equal(recipeBonus(kitchen,'coffee'),1);
 assert.equal(upgradeRecipe(kitchen,wallet,'coffee').ok,false);assert.equal(wallet.money,25);
 assert.equal(recipeBonus(kitchen,'latte'),0);
});
