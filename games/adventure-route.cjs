/* Exercise all fourteen solo stages with real inputs and collision physics.
   A bounded search finds short control sequences, which are then replayed
   through the same authoritative engine used by the multiplayer room. */
const E=require('./engine.js'),assert=require('node:assert/strict');
const DT=.025,STEPS=4;
const choices=[[-1,false],[0,false],[1,false],[-1,true],[0,true],[1,true]];
function goal(p,q){return p.grounded&&Math.abs(p.x-q.x)<17&&Math.abs(p.y-q.y)<6&&Math.abs(p.vx)<48}
function solve(s,q,a){
 const l=E.LEVELS[s.level];if(goal(a,q))return [];
 let beam=[{p:{...a,input:{...a.input}},path:[],value:0}];
 for(let i=0;i<150;i++){
  const seen=new Map(),next=[];
  for(const n of beam)for(const [x,jump] of choices){
   const p={...n.p,input:{...n.p.input}};
   if(jump&&!p.input.jump)p.jumpQueued=true;p.input={x,y:0,jump};
   const sim={...s};
   for(let j=0;j<STEPS;j++){
    if(l.ferry&&s.switches[l.ferry.control]){
     const f=l.ferry,age=(s.ferryAge||0)+(i*STEPS+j)*DT;
     const at=t=>f.from+(f.to-f.from)*(.5-.5*Math.cos((t%7)/7*Math.PI*2));
     sim.ferryX=at(age+DT);if(p.riding&&p.grounded)p.x+=sim.ferryX-at(age);
    }
    E.platformPredict(sim,p,DT)
   }
   if(p.respawnFx!==a.respawnFx)continue;
   const path=[...n.path,[x,jump]];if(goal(p,q))return path;
   const horizontal=Math.abs(p.x-q.x),vertical=Math.abs(p.y-q.y);
   const value=horizontal+vertical*.90+(p.y>456?180:0)+Math.abs(p.vx)*.016+Math.abs(p.vy)*.018;
   const key=[Math.round(p.x/9),Math.round(p.y/10),Math.round(p.vx/55),Math.round(p.vy/65),p.jumps,Number(p.grounded),Number(jump)].join('/');
   if((seen.get(key)??Infinity)<=value)continue;seen.set(key,value);next.push({p,path,value});
  }
  next.sort((a,b)=>a.value-b.value);beam=next.slice(0,160);
  if(!beam.length)break;
 }
 throw Error('No route: level '+(s.level+1)+' target '+q.x+','+q.y+' from '+a.x+','+a.y)
}
function walk(s,q,a=s.players[0]){
 const path=solve(s,q,a);
 for(const [x,jump] of path){E.action(s,a.id,{type:'input',x,y:0,jump});for(let j=0;j<STEPS;j++)E.tick(s,DT)}
 assert(goal(a,q),'Replay must land at target '+JSON.stringify(q)+' actual '+a.x+','+a.y);E.action(s,a.id,{type:'input',x:0,y:0,jump:false});for(let j=0;j<5;j++)E.tick(s,DT)
}
const s=E.create('platform',[{id:'solo',name:'Tester'}],123,false),a=s.players[0];
for(let i=0;i<E.LEVELS.length;i++){
 const l=E.LEVELS[i];assert.equal(s.level,i);
 for(let j=0;j<l.switches.length;j++){const q=l.switches[j];walk(s,q);E.action(s,a.id,{type:'interact'});assert(s.switches[j],l.name+' switch '+j)}
 // The last tick in the exit zone advances the stage, so use a target just outside it,
 // then walk directly into the exit rather than replay against a new level.
 walk(s,{x:l.gate.x-46,y:436});
 E.action(s,a.id,{type:'input',x:1,y:0,jump:false});for(let j=0;j<24&&s.level===i&&!s.finished;j++)E.tick(s,DT);
 assert(s.finished||s.level===i+1,'Exit must advance '+l.name);
 console.log('PASS physically navigated',l.name)
}
assert(s.finished);

const co=E.create('platform',[{id:'a',name:'A'},{id:'b',name:'B'}],123,true);
for(let n=0;n<E.LEVELS.length;n++){
 const l=E.LEVELS[n];assert.equal(co.level,n);
 for(let i=0;i<l.switches.length;i++){const q=l.switches[i],p=co.players[q.role];walk(co,q,p);
  if(q.kind==='plate'){assert(co.switches[i]);continue}
  if(q.kind==='sync'){for(let j=0;j<24;j++)E.tick(co,DT);const pair=l.pairs.find(ids=>ids.includes(i));if(i===pair[1])assert(pair.every(k=>co.switches[k]));continue}
  E.action(co,p.id,{type:'interact'});assert(co.switches[i],l.name+' co-op switch '+i)
 }
 for(const p of co.players)walk(co,{x:l.gate.x-47,y:436},p);
 for(const p of co.players)E.action(co,p.id,{type:'input',x:1,y:0,jump:false});
 for(let j=0;j<28&&co.level===n&&!co.finished;j++)E.tick(co,DT);
 assert(co.finished||co.level===n+1,'Co-op exit must advance '+l.name);
 console.log('PASS co-op navigated with real movement',l.name)
}
assert(co.finished)
