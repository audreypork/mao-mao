import test from 'node:test';
import assert from 'node:assert/strict';
import {isPhoneBrowser} from '../dist/phone-controls.js';
test('only phone browsers get the phone controls',()=>{
 for(const nav of [
  {userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)',maxTouchPoints:5},
  {userAgent:'Mozilla/5.0 (Linux; Android 15; Pixel 9) Chrome/140 Mobile Safari/537.36'},
  {userAgentData:{mobile:true}}
 ])assert.equal(isPhoneBrowser(nav),true);
 for(const nav of [
  {userAgent:'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',maxTouchPoints:10},
  {userAgent:'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15)',maxTouchPoints:5},
  {userAgent:'Mozilla/5.0 (iPad; CPU OS 18_0 like Mac OS X)',maxTouchPoints:5},
  {userAgent:'Mozilla/5.0 (Linux; Android 15; Tablet) Safari/537.36',maxTouchPoints:5},
  {userAgentData:{mobile:false},maxTouchPoints:10},{}
 ])assert.equal(isPhoneBrowser(nav),false);
});
