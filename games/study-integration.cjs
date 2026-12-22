/* Execute the actual inline learning code against a small DOM test double, without account or network access. */
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),S=require('./study-v29.js');
const raw=fs.readFileSync(process.env.VT_INDEX||path.join(__dirname,'..','index.html'),'utf8');
const words=raw.match(/const ENGLISH_WORDS = (\[[\s\S]*?\n        \]);/)[1];
const ENGLISH_WORDS=vm.runInNewContext(words);ENGLISH_WORDS.forEach(w=>w.tr=w.m[0]);
const scripts=[...raw.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
const arena=scripts.find(s=>s.includes('const arenaNorm='));
const arenaPart=arena.slice(arena.indexOf('const arenaNorm='),arena.indexOf('function rtSend('));
let studio=scripts.find(s=>s.includes('const updateDaily=')&&s.includes('window.makeArenaDeck'));
const close=studio.lastIndexOf('})();');assert(close>0);studio=studio.slice(0,close)+`window.__study={lessons,groups,getPractice,startMode,asDirection,lessonQuestions,reviewCatalog,reviewRecord,dueReview,withDirection,adaptiveCap,accountScope,rememberPractice,reviewKey,reviewMemory:()=>reviewMemory};`+studio.slice(close);
class El{constructor(){this.style={};this.dataset={};this.children=[];this.classList={add(){},remove(){},contains(){return false},toggle(){}}}setAttribute(){}addEventListener(){}querySelector(){return null}append(...a){this.children.push(...a)}replaceChildren(...a){this.children=a}focus(){}blur(){}}
const nodes=new Map,el=id=>{if(!nodes.has(id))nodes.set(id,new El());return nodes.get(id)};
const doc={body:el('body'),hidden:false,documentElement:el('html'),getElementById:el,querySelector:el,createElement:()=>new El,addEventListener(){}};
const map=new Map,localStorage={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)};
const norm=x=>String(x||'').toLocaleLowerCase('tr').replace(/[.!?,']/g,'').trim();
const sandbox={ENGLISH_WORDS,WORD_BY_EN:new Map(ENGLISH_WORDS.map(w=>[w.en,w])),document:doc,window:{VTStudy29:S,addEventListener(){},scrollTo(){}},localStorage,profile:{name:'Test'},session:null,ONLINE:false,MutationObserver:class{observe(){}},answerInputEl:el('answer'),autoNextTimer:null,setTimeout:()=>1,clearTimeout(){},setInterval:()=>1,clearInterval(){},navigator:{userAgent:'test'},normTR:norm,normEN:x=>String(x).toLowerCase().trim(),buildAccepted:w=>w.m.map(key=>({key:norm(key)})),ENGLISH_BY_MEANING:new Map(),isLearned:()=>false,countLearned:()=>0,currentStreak:()=>0,openWelcome(){},console};
vm.createContext(sandbox);vm.runInContext(arenaPart,sandbox);vm.runInContext(studio,sandbox);
const run=code=>vm.runInContext(code,sandbox);const study=sandbox.window.__study;
assert(study.lessons.some(l=>l.id==='team2'));assert(study.lessons.some(l=>l.id==='food2'));assert(study.groups.review().some(q=>q.en==='tree stump'));
for(let i=0;i<40;i++){const deck=sandbox.window.makeArenaDeck();assert.equal(deck.length,20);assert.equal(deck.filter(q=>q.kind==='word').length,15);assert.equal(deck.filter(q=>q.dir===0).length,12);assert.equal(new Set(deck.map(q=>q.id)).size,20);sandbox.window.rememberArenaDeck(deck);for(const q of deck){sandbox.q=q;assert(run('arenaJudge(q,questionAnswer(q))'))}}
for(const m of ['daily','review','sentences','grammar','dialogue','listening','kitchen','travel','work']){const a=study.getPractice(m);assert.equal(a.length,10,m);assert.equal(a.filter(q=>q.dir===0).length,6,m);assert.equal(new Set(a.map(study.reviewKey)).size,a.length,m)}
sandbox.window.vtRememberGameQuestion({en:'tree stump',tr:'ağaç kütüğü',reverse:false,ok:false});const memory=study.reviewMemory();assert(Object.keys(memory).some(k=>k.includes('tree stump')));assert(Object.values(memory).some(v=>v.misses===1));assert(study.reviewCatalog().has(Object.keys(memory).find(k=>k.includes('tree stump'))));assert(study.dueReview(new Set(),true).length>0);
console.log('PASS real index learning initialization, new lessons, all modes 60/40, 40 distinct-content duel decks, game mistakes stored');
