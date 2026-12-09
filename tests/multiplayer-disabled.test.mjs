import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {MULTIPLAYER_ENABLED} from '../dist/features.js';
const game=fs.readFileSync(new URL('../dist/game.js',import.meta.url),'utf8');
const multiplayer=fs.readFileSync(new URL('../dist/multiplayer.js',import.meta.url),'utf8');
test('multiplayer is switched off for now',()=>{assert.equal(MULTIPLAYER_ENABLED,false)});
test('the game passes the multiplayer switch to co-op, the settings menu and the opening menu',()=>{
 assert.match(game,/createMultiplayer\(\{enabled:MULTIPLAYER_ENABLED,/);
 assert.match(game,/multiplayer:MULTIPLAYER_ENABLED,/);
 assert.match(game,/if\(!MULTIPLAYER_ENABLED\)document\.getElementById\('openingMultiplayer'\)\?\.remove\(\)/);
});
test('switched-off co-op ignores ?room= invites and never opens its dialog',()=>{
 assert.match(multiplayer,/const invite=enabled\?new URL\(location\.href\)\.searchParams\.get\('room'\):null;/);
 assert.match(multiplayer,/function open\(\)\{if\(!enabled\)return;/);
});
