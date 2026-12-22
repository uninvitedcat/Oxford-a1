const assert=require('node:assert/strict'),S=require('./study-v29.js');
const lessons=S.lessons;assert(lessons.length>=6);const ids=new Set();
for(const l of lessons){assert(!ids.has(l[0]));ids.add(l[0]);for(const stage of l.slice(4)){const rows=stage.trim().split('\n');assert.equal(rows.length,5);for(const row of rows){const [en,tr]=row.split('|');assert(en&&tr)}}}
assert(S.gameWords.length>100);assert(new Set(S.gameWords.map(x=>x.join('|'))).size===S.gameWords.length);
assert.equal(S.cap([0,.4]),4);assert.equal(S.cap([.9,1]),10);
const q=[{en:'I can see the park from here'},{kind:'word',word:'apple'},{en:'I am ready'}];assert.equal(S.choose(q,[.2],2).length,2);assert.equal(S.choose(q,[.2],2)[0].word,'apple');
const map=new Map,storage={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)};S.record(storage,'a',3,5);assert.deepEqual(S.history(storage,'a'),[.6]);assert.deepEqual(S.history(storage,'b'),[]);
const date=new Date(2026,11,22);for(let i=0;i<12;i++)S.addTime(storage,'a',5,date);assert.equal(S.minutes(storage,'a',date),1);assert.equal(S.minutes(storage,'b',date),0);assert.equal(S.minutes(storage,'a',new Date(2026,11,23)),0);
console.log('PASS scenarios, adaptive difficulty, game vocabulary and local account-scoped activity');
