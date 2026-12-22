const assert=require('node:assert/strict'),R=require('./okey-rack'),E=require('./okey-engine');
let hand=[16,18,20,22,42,44,46,48,68,70,72,74,0],s={hand,joker:51,turn:0,phase:'discard',opened:['','','',''],taken:null};
let slots=R.sync([],hand);assert.equal(slots.length,28);slots=R.move(slots,16,20);assert.equal(slots[20],16);assert.equal(slots[0],null);slots=R.move(slots,16,1);assert.equal(slots[1],16);assert.equal(slots[20],18);
let groups=[];for(const t of [16,18,20,22])groups=R.stage(groups,[t],groups.length?0:null);assert.deepEqual(groups,[[16,18,20,22]]);slots=R.sync(slots,hand,groups);assert(!slots.includes(16));assert.equal(R.readiness(groups,s,0,E).ready,false);
groups=R.stage(groups,[42,44,46,48]);groups=R.stage(groups,[68,70,72,74]);assert.equal(R.readiness(groups,s,0,E).ready,true);
let a=R.remove(groups,[18]);slots=R.move(slots,18,10);slots=R.sync(slots,hand,a);assert(slots.includes(18));assert.equal(R.readiness(a,s,0,E).ready,false);assert.equal(new Set([...slots.filter(t=>t!==null),...a.flat()]).size,hand.length);
console.log('PASS physical rack gaps, swaps, staged groups, threshold, return and tile conservation');
