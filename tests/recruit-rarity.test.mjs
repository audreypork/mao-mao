import test from 'node:test';
import assert from 'node:assert/strict';
import {RECRUIT_ODDS,recruitOdds,pickWeighted,rollSpeed,rollSpecialty} from '../dist/recruit-rarity.js';
import {recruitCandidates} from '../dist/staff.js';
import {staffRole} from '../dist/staff-roles.js';
function sweep(roll,n=10000){const counts={};for(let i=0;i<n;i++){const v=String(roll(()=>(i+.5)/n));counts[v]=(counts[v]??0)+1}return counts}
// Small seeded generator so shortlist statistics are repeatable.
function seeded(seed){return()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296}}
test('every odds table adds up to one',()=>{for(const odds of Object.values(RECRUIT_ODDS))for(const table of [odds.speed,odds.area])assert.ok(Math.abs(table.reduce((t,[,c])=>t+c,0)-1)<1e-9)});
test('speed: one zap is the norm, three zaps are rare and rarer early',()=>{
 assert.deepEqual(sweep(r=>rollSpeed(1,r)),{1.8:8000,2.3:1800,2.8:200});
 assert.deepEqual(sweep(r=>rollSpeed(10,r)),{1.8:7000,2.3:2500,2.8:500});
});
test('drink bonus: most baristas have none; a rare one gets coffee or matcha',()=>{
 const early=sweep(r=>rollSpecialty(2,()=>r())),later=sweep(r=>rollSpecialty(8,()=>r()));
 assert.equal(early.null,9000);assert.equal(later.null,8750);
 let calls=0;assert.equal(rollSpecialty(8,()=>[0,.2][calls++]),'coffee');calls=0;assert.equal(rollSpecialty(8,()=>[0,.7][calls++]),'matcha');
});
test('odds switch after the first three shifts and survive bad rolls',()=>{
 assert.equal(recruitOdds(0),RECRUIT_ODDS.early);assert.equal(recruitOdds(3),RECRUIT_ODDS.early);assert.equal(recruitOdds(4),RECRUIT_ODDS.later);
 for(const bad of [NaN,undefined,-1,2])assert.ok([1.8,2.3,2.8].includes(rollSpeed(5,()=>bad)));
 assert.equal(pickWeighted([[1,.5],[2,.5],[3,0]],()=>.9999999),2);
});
test('shortlists are mostly slow, plain and 3×3, especially early',()=>{
 for(const [shifts,maxFast,maxBonus,maxBigBarista] of [[1,.04,.15,.05],[8,.08,.18,.14]]){
  const random=seeded(shifts),people=[];
  for(let i=0;i<2000;i++)people.push(...recruitCandidates({},{shiftsCompleted:shifts},random));
  const baristas=people.filter(p=>staffRole(p)==='barista'),share=(list,f)=>list.filter(f).length/list.length;
  assert.ok(share(people,p=>p.speed===1.8)>.6,'most are one zap');
  assert.ok(share(people,p=>p.speed===2.8)<maxFast,'three zaps are rare');
  assert.ok(share(baristas,p=>p.specialty)<maxBonus,'drink bonus is rare');
  assert.ok(share(baristas,p=>p.workAreaSize===3)>1-maxBigBarista,'most baristas walk 3×3');
  assert.ok(people.every(p=>staffRole(p)!=='server'||p.specialty===undefined));
 }
});
