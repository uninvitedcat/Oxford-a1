const assert=require('node:assert/strict'),E=require('./engine.js'),fs=require('fs'),vm=require('vm'),{webcrypto}=require('node:crypto');
const people=[{id:'p1',name:'A'},{id:'p2',name:'B'}],seed=219238;
const tick=(s,t)=>{for(let i=0;i<Math.ceil(t/.02);i++)E.tick(s,.02)};
const action=(s,id,type,extra={})=>E.action(s,id,{type,...extra});
function test(name,fn){fn();console.log('PASS',name)}
test('merge: seeded equal board, four-direction move, one merge per tile, quiz and multiplayer independence',()=>{let s=E.create('merge',people,seed,true),[a,b]=s.players;assert.deepEqual(a.board,b.board);a.board=[1,1,1,1,...Array(12).fill(0)];assert.deepEqual(E.lineMerge([1,1,1,1]),{out:[2,2,0,0],gain:8});action(s,'p1','move',{dir:'left'});assert(a.score>=8);assert(b.score===0);assert(a.quiz);action(s,'p1','quiz',{seq:a.quiz.seq,choice:a.quiz.answer});assert.equal(a.words,1);assert(!a.quiz);assert(!E.action(s,'other',{type:'move',dir:'left'}));});
test('blocks: place, reject overlap, clear full row, rotate, fair board, refill',()=>{let s=E.create('blocks',people,seed,true),[a,b]=s.players;assert.deepEqual(a.pieces,b.pieces);a.board.splice(0,7,1,1,1,1,1,1,1);a.pieces=[{cells:[[0,0]],color:2,word:'seed'},{cells:[[0,0],[1,0]],color:2,word:'leaf'},{cells:[[0,0]],color:3,word:'tree'}];assert(!action(s,'p1','place',{slot:0,x:0,y:0}));assert(action(s,'p1','place',{slot:0,x:7,y:0}));assert(a.board.slice(0,8).every(v=>!v));assert(a.quiz);action(s,'p1','select',{slot:1});action(s,'p1','rotate');assert.deepEqual(a.pieces[1].cells,[[0,0],[0,1]]);action(s,'p1','place',{slot:1,x:0,y:0});action(s,'p1','place',{slot:2,x:2,y:0});assert(a.pieces.every(Boolean));});
test('platform: fourteen stages, gates, alternating roles, hold-and-release, moving ferry, twin seals and exit',()=>{
 const s=E.create('platform',people,seed,true),[a,b]=s.players;
 const stand=(p,q)=>{p.x=q.x;p.y=q.y;p.vx=p.vy=0;p.grounded=true;p.input={x:0,y:0,jump:false};p.jumps=0};
 assert.equal(E.LEVELS.length,14);
 action(s,a.id,'input',{jump:true,x:0});tick(s,.25);assert(a.y<380);action(s,a.id,'input',{jump:false,x:0});tick(s,1.4);
 a.x=210;a.y=475;a.vy=120;tick(s,.5);assert(a.x<100);
 for(let level=0;level<E.LEVELS.length;level++){const l=E.LEVELS[level];assert.equal(s.level,level);
  const g=l.gates[0];stand(a,{x:g.x-16,y:436});action(s,a.id,'input',{x:1,jump:true});tick(s,.24);assert(a.x<=g.x-13.9,'closed barriers must stop even a jumping player');action(s,a.id,'input',{x:0,jump:false});
  for(let i=0;i<l.switches.length;i++){let q=l.switches[i];const owner=s.players[q.role],other=s.players[1-q.role];
   if(q.kind==='plate'){stand(owner,q);tick(s,.08);assert(s.switches[i]);stand(owner,{x:46,y:436});tick(s,.08);assert(!s.switches[i],'plate must close when partner leaves');stand(owner,q);tick(s,.08);assert(s.switches[i]);continue}
   if(q.kind==='sync'){const pair=l.pairs.find(ids=>ids.includes(i));if(i!==pair[0])continue;stand(owner,q);stand(other,{x:40,y:436});tick(s,.7);assert(!s.switches[i]);const second=l.switches[pair[1]];stand(s.players[second.role],second);tick(s,.7);assert(pair.every(j=>s.switches[j]),'both correctly colored seals required');continue}
   stand(other,q);action(s,other.id,'interact');assert(!s.switches[i]);stand(owner,q);action(s,owner.id,'interact');assert(s.switches[i]);if(l.ferry&&i===0){let x=E.platformFerry(s).x;tick(s,1.2);assert(E.platformFerry(s).x>x+10)}
  }
  assert(s.switches.every(Boolean));stand(a,l.gate);stand(b,{x:40,y:436});tick(s,.07);assert.equal(s.level,level,'one player cannot exit alone');stand(b,l.gate);tick(s,.07);assert.equal(s.level,Math.min(level+1,E.LEVELS.length-1));
 }
 assert(s.finished&&s.team>0);
});
test('race: driving, brake and turbo, obstacle impact, shared finish',()=>{let s=E.create('race',people,seed,true),[a,b]=s.players;action(s,'p1','input',{x:1,y:1});tick(s,1);assert(a.lane>0&&b.dist>a.dist);s.obstacles=[];action(s,'p1','input',{x:0,y:-1});tick(s,8);assert(a.quiz);action(s,'p1','quiz',{seq:a.quiz.seq,choice:a.quiz.answer});assert(a.boost>0);tick(s,100);assert(s.finished&&a.done&&b.done);assert(E.ranked(s)[0].finishTime<=E.ranked(s)[1].finishTime)});
test('kitchen: movement, carry, prep, shared counter, mandatory plating, eight completed orders',()=>{let s=E.create('kitchen',people,seed,true),[a,b]=s.players;let x=a.x;action(s,'p1','input',{x:1,y:0});tick(s,.5);assert(a.x>x);action(s,'p1','input',{x:0,y:0});function station(p,k){let v=E.KITCHEN.find(q=>q.kind===k);p.x=v.x;p.y=v.y;action(s,p.id,'interact')}station(a,'tomato');station(a,'serve');assert(a.carry&&s.orders===0);station(a,'counter');assert(!a.carry&&s.counter);station(b,'counter');assert(b.carry&&!s.counter);station(b,'chop');tick(s,1.5);station(b,'serve');assert(s.order[0].done);
 while(!s.finished){const order=s.orders;for(const t of s.order.slice()){if(t.done)continue;station(a,t.item);if(t.prep){station(a,'cook');assert.equal(a.busy,0);station(a,'chop');tick(s,1.1)}station(a,t.method);tick(s,2.1);if(t.plate){station(a,'serve');assert(!t.done);station(a,'plate');assert(a.carry.plated)}station(a,'serve');assert(t.done)}assert(s.orders>order)}assert.equal(s.orders,8);assert(s.team>0)});
test('treasure: three maps, blocked hedge, two roles, keys and all shared treasures',()=>{for(let map=0;map<E.TREASURE_MAPS.length;map++){let s=E.create('treasure',people,seed,true,{map}),[a,b]=s.players;const m=E.treasureMap(s);if(map===0){a.x=200;a.y=230;action(s,'p1','input',{x:1,y:0});tick(s,1);assert(a.x<225);action(s,'p1','input',{x:0,y:0})}while(!s.finished){const places=E.treasureLandmarks(s),roles=E.treasureRoles(s),key=places[s.keys[s.found]],chest=places[s.clues[s.found]];roles.opener.x=key.x;roles.opener.y=key.y;action(s,roles.opener.id,'interact');assert(!s.hasKey);roles.finder.x=key.x;roles.finder.y=key.y;action(s,roles.finder.id,'interact');assert(s.hasKey);roles.finder.x=chest.x;roles.finder.y=chest.y;action(s,roles.finder.id,'interact');assert(s.hasKey);roles.opener.x=chest.x;roles.opener.y=chest.y;action(s,roles.opener.id,'interact')}assert.equal(s.found,5);assert.equal(s.team,125)}});
test('race: four distinct tracks, deterministic obstacles, no energy inside a barrier',()=>{for(let track=0;track<E.TRACKS.length;track++){const s=E.create('race',people,seed,true,{track});assert.equal(s.length,E.TRACKS[track].length);assert.notEqual(E.raceCurve(s,0),E.raceCurve(s,200));assert(s.pickups.every(o=>!s.obstacles.some(v=>Math.abs(v.d-o.d)<22&&v.lane===o.lane)));assert.deepEqual(s.obstacles,E.create('race',people,seed,true,{track}).obstacles);for(const p of s.players)action(s,p.id,'input',{y:-1});tick(s,150);assert(s.finished&&s.players.every(p=>p.done))}});
test('puzzles: daily objectives, per-player completion and untimed free play',()=>{for(const game of ['merge','blocks']){const s=E.create(game,[people[0]],seed,false,{mode:'daily'}),a=s.players[0];for(const goal of E.CHALLENGES[game]){a[goal.key]=goal.n;tick(s,.02)}assert(s.finished);assert.equal(a.challenge,3);const free=E.create(game,[people[0]],seed,false);for(const goal of E.CHALLENGES[game]){free.players[0][goal.key]=goal.n;tick(free,.02)}assert(!free.finished)}});
test('all games: time limit, serializable host state and solo + max party',()=>{for(const [id,d] of Object.entries(E.GAME)){let p=Array.from({length:d.capacity},(_,i)=>({id:'p'+i,name:'P'}));let s=E.create(id,p,seed,true);assert.equal(JSON.parse(JSON.stringify(s)).players.length,d.capacity);s.elapsed=s.duration-.01;tick(s,.05);assert(s.finished);assert(E.create(id,[p[0]],seed).players.length===1)}});
test('canvas: every scene paints without invalid coordinates',()=>{const c=new Proxy({canvas:{width:760,height:540},createLinearGradient:()=>({addColorStop(){}})}, {get(t,k){if(k in t)return t[k];return ()=>{}},set(t,k,v){t[k]=v;return true}});const sandbox={VTGameEngine:E,document:{documentElement:{classList:{contains:()=>true}}}};sandbox.globalThis=sandbox;vm.runInNewContext(fs.readFileSync(__dirname+'/art.js','utf8'),sandbox);Object.keys(E.GAME).forEach(id=>{let n=id==='race'?E.TRACKS.length:id==='treasure'?E.TREASURE_MAPS.length:id==='platform'?E.LEVELS.length:1;for(let i=0;i<n;i++){let s=E.create(id,people,seed,false,{track:i,map:i,stage:i});sandbox.VTGameArt.draw(c,s,'p1',0)}})});
async function network(){let sockets=[];class FakeSocket{constructor(url){this.url=url;this.readyState=1;sockets.push(this);setTimeout(()=>this.onopen(),0)}send(raw){let m=JSON.parse(raw);if(m.event==='phx_join')setTimeout(()=>this.onmessage({data:JSON.stringify({topic:m.topic,event:'phx_reply',ref:m.ref,payload:{status:'ok'}})}),0);if(m.event==='broadcast')for(const s of sockets)if(s!==this&&s.readyState===1)setTimeout(()=>s.onmessage({data:raw}),0)}close(){this.readyState=3;this.onclose?.()}}
 let src=fs.readFileSync(__dirname+'/games.js','utf8'),code=src.slice(src.indexOf('function base64(bytes)'),src.lastIndexOf('})();'));const sandbox={crypto:webcrypto,TextEncoder,TextDecoder,Uint8Array,atob,btoa,WebSocket:FakeSocket,B:{url:'https://example.invalid',key:'test',token:async()=> 'token'},setTimeout,clearTimeout,setInterval,clearInterval,console};vm.runInNewContext(code,sandbox);let rec=[],bad=[],r={id:'mock-room',secret:'aa'.repeat(32)},R=sandbox.RoomLink,a=new R(r,'a',()=>{},()=>{}),b=new R(r,'b',m=>rec.push(m),()=>{}),c=new R({...r,secret:'bb'.repeat(32)},'c',m=>bad.push(m),()=>{});try{await Promise.all([a.connect(),b.connect(),c.connect()]);await new Promise(r=>setTimeout(r,60));assert(a.ready&&b.ready&&c.ready);a.send('action',{action:{type:'move',dir:'left'}});a.send('state',{state:E.create('merge',people,seed,true)});await a.pending;await new Promise(r=>setTimeout(r,60));assert.equal(rec.length,2);assert.equal(rec[0].data.action.dir,'left');assert.equal(rec[1].data.state.game,'merge');assert.equal(bad.length,0);console.log('PASS encrypted room transport, ordering, wrong-secret rejection')}finally{a.close();b.close();c.close()}}
network().catch(e=>{console.error(e);process.exitCode=1});
test('v23: quiz randomness separated from board randomness, combo, power-up and no immediate word repeat',()=>{
 let s=E.create('merge',people,seed,true),[a,b]=s.players;
 a.board=[1,1,1,1,...Array(12).fill(0)];b.board=a.board.slice();action(s,'p1','move',{dir:'left'});action(s,'p2','move',{dir:'left'});assert.deepEqual(a.board,b.board);
 assert.equal(a.quiz.question,b.quiz.question);action(s,'p1','quiz',{seq:a.quiz.seq,choice:a.quiz.answer});assert.equal(a.power,1);let before=a.board.filter(Boolean).length;action(s,'p1','power');assert.equal(a.power,0);assert.equal(a.board.filter(Boolean).length,before-1);
});
test('platform: short tap buffered, double jump and checkpoint',()=>{let s=E.create('platform',people,seed,true),a=s.players[0];action(s,'p1','input',{jump:true});action(s,'p1','input',{jump:false});tick(s,.08);assert(a.y<420);action(s,'p1','input',{jump:true});tick(s,.02);assert.equal(a.jumps,2);let l=E.LEVELS[0];a.x=l.switches[0].x;a.y=l.switches[0].y;action(s,'p1','interact');a.y=530;tick(s,.02);assert.equal(a.x,l.switches[0].x)});
test('v23: energy pickups, inertial steering and bonus boost',()=>{let s=E.create('race',people,seed,true),a=s.players[0];s.obstacles=[];s.pickups=[{d:10,lane:0}];a.lane=0;tick(s,.6);assert(a.coins.includes(0));assert(a.boost>0);action(s,'p1','input',{x:1,y:-1});tick(s,.3);assert(a.steer>1&&a.lane>0)});

test('garden: 15 illustrated words, shared seeded order, fresh rounds, animation plan, untimed solo',()=>{
 const s=E.create('merge',people,seed,true),[a,b]=s.players;
 assert.equal(E.GARDEN.length,15);assert.equal(new Set(a.gardenOrder).size,15);assert.deepEqual(a.gardenOrder,b.gardenOrder);
 assert.notDeepEqual(a.gardenOrder,E.create('merge',people,seed+1,true).players[0].gardenOrder);
 const plan=E.planGardenMove([0,1,1,2,...Array(12).fill(0)],'left');
 assert.deepEqual(plan.next.slice(0,4),[2,2,0,0]);assert.equal(plan.motions.length,3);assert.equal(plan.motions.filter(m=>m.merged).length,2);
 const solo=E.create('merge',[people[0]],seed,false),p=solo.players[0];assert.equal(solo.duration,null);solo.elapsed=1000;E.tick(solo,.05);assert(!solo.finished);
 const seen=new Set();for(let i=0;i<15;i++){p.board=[1,1,...Array(14).fill(0)];p.done=false;assert(E.action(solo,p.id,{type:'move',dir:'left'}));assert(p.slide.motions.length>=2);assert(p.slide.spawn>=0);assert(!seen.has(p.quiz.gardenIcon));seen.add(p.quiz.gardenIcon);assert(E.action(solo,p.id,{type:'quiz',seq:p.quiz.seq,choice:p.quiz.answer}))}
 assert.equal(seen.size,15);
});
test('v25 blocks: lifted drag, edge-safe snap, 17 shapes, word variation and line-clear animation data',()=>{
 const s=E.create('blocks',people,seed,true),a=s.players[0],q={cells:[[0,0],[1,0],[0,1]],color:2,word:'book'};
 assert.equal(E.SHAPES.length,17);assert(E.BLOCK_WORDS.length>=45);
 const v=E.blockDragTarget(q,155,260,40);assert(v.py+120<=220);assert(v.inside);assert.equal(v.x,1);assert.equal(v.y,1);
 const edge=E.blockDragTarget(q,510,620,40);assert(!edge.inside);assert.equal(edge.x,6);
 const bottom=E.blockDragTarget(q,480,540,40);assert(bottom.inside);assert.equal(bottom.y,6);
 a.pieces=[{cells:[[0,0]],color:3,word:'book'},q,q];a.board.fill(1,0,7);assert(action(s,a.id,'place',{slot:0,x:7,y:0}));assert.equal(a.blockFx.clear.length,8);assert.deepEqual(a.blockFx.placed,[7]);assert.equal(a.quiz.question,'book');assert.equal(a.board.filter(Boolean).length,0);
 const solo=E.create('blocks',[people[0]],seed);assert.equal(solo.duration,null);solo.elapsed=10000;E.tick(solo,.05);assert(!solo.finished);
});
test('Forest Kitchen: acceleration, interaction radius, objective and return',()=>{
 const s=E.create('kitchen',[people[0]],seed),p=s.players[0];
 assert.equal(E.kitchenGoal(s,p)[2],'tomato');action(s,p.id,'input',{x:1});tick(s,.02);assert(p.vx>0&&p.vx<1);assert(p.stride>0);
 p.x=85;p.y=175;action(s,p.id,'interact');assert.equal(E.kitchenGoal(s,p)[2],'chop');action(s,p.id,'interact');assert.equal(p.carry,null);
});

require('./adventure-route.cjs');
require('./route-test.cjs');
require('./study-test.cjs');
