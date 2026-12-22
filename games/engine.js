/* Original VocabTree game rules. Shared by the host, solo client and automated tests. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.VTGameEngine=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)), copy=o=>JSON.parse(JSON.stringify(o));
const GAME={
 merge:{name:'Kelime Bahçesi',tag:'Strateji',description:'Tohumları birleştir, bahçeni büyüt.',capacity:2,w:540,h:540,duration:150},
 blocks:{name:'Kelime Blokları',tag:'Bulmaca',description:'Blokları yerleştir, satırları temizle.',capacity:2,w:540,h:640,duration:150},
 platform:{name:'Orman Macerası',tag:'Macera',description:'Engelleri aş, mekanizmaları çalıştır.',capacity:2,w:760,h:480,duration:300},
 race:{name:'VocabRace',tag:'Yarış',description:'Pistte hızlan, rakiplerini geç.',capacity:4,w:540,h:620,duration:130},
 kitchen:{name:'Forest Kitchen',tag:'İş birliği',description:'Siparişleri hazırla ve servis et.',capacity:4,w:720,h:540,duration:260},
 treasure:{name:'Hazine Avı',tag:'Keşif',description:'İpuçlarını takip et, sandıkları bul.',capacity:4,w:720,h:540,duration:180}
};
const WORDS=[
 ['seed','tohum'],['sprout','filiz'],['leaf','yaprak'],['flower','çiçek'],['branch','dal'],['tree','ağaç'],['grove','koru'],['forest','orman'],['garden','bahçe'],['water','su'],['stone','taş'],['bridge','köprü'],['cloud','bulut'],['sun','güneş'],['rain','yağmur'],['snow','kar'],['path','patika'],['hill','tepe'],['turn left','sola dön'],['turn right','sağa dön'],['slow down','yavaşla'],['go straight','düz git'],['fast','hızlı'],['stop','dur'],['road','yol'],['finish','bitiş'],['start','başla'],['open','aç'],['close','kapat'],['jump','zıpla'],['pull','çek'],['push','it'],['key','anahtar'],['door','kapı'],['help','yardım'],['wait','bekle'],['plate','tabak'],['knife','bıçak'],['chop','doğra'],['cook','pişir'],['serve','servis et'],['tomato','domates'],['potato','patates'],['onion','soğan'],['carrot','havuç'],['look','bak'],['find','bul'],['under','altında'],['near','yakınında'],['behind','arkasında'],['tree stump','ağaç kütüğü'],['pond','gölet'],['bench','bank'],['cabin','kulübe'],['well','kuyu'],['mushroom','mantar']
];
const BLOCK_WORDS=[...WORDS.slice(0,18),['home','ev'],['book','kitap'],['bread','ekmek'],['milk','süt'],['chair','sandalye'],['table','masa'],['door','kapı'],['window','pencere'],['bag','çanta'],['friend','arkadaş'],['morning','sabah'],['night','gece'],['walk','yürümek'],['read','okumak'],['write','yazmak'],['play','oynamak'],['happy','mutlu'],['small','küçük'],['big','büyük'],['warm','ılık'],['cold','soğuk'],['river','nehir'],['bird','kuş'],['apple','elma'],['coffee','kahve'],['school','okul'],['work','iş'],['shop','mağaza'],['street','sokak'],['city','şehir']];
const GARDEN=[['acorn','palamut'],['fern','eğrelti otu'],['rose','gül'],['sunflower','ayçiçeği'],['mushroom','mantar'],['apple','elma'],['lemon','limon'],['pear','armut'],['lavender','lavanta'],['cactus','kaktüs'],['pine cone','çam kozalağı'],['olive','zeytin'],['tulip','lale'],['maple leaf','akçaağaç yaprağı'],['blueberry','yaban mersini']];
const PLANTS=['','Seed','Sprout','Leaf','Flower','Sapling','Tree','Grove','Forest','Ancient tree','Canopy','Woodland'];
function rand(obj){let x=obj.rng>>>0;x^=x<<13;x^=x>>>17;x^=x<<5;obj.rng=x>>>0||1;return obj.rng/4294967296}
function int(obj,n){return Math.floor(rand(obj)*n)}
function shuffle(a,o){for(let i=a.length-1;i>0;i--){const j=int(o,i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
function makeQuiz(p,game){let range=game==='merge'?GARDEN:game==='blocks'?BLOCK_WORDS:game==='race'?WORDS.slice(18,27):game==='kitchen'?WORDS.slice(36,45):game==='platform'?WORDS.slice(27,36):game==='treasure'?WORDS.slice(45):WORDS.slice(0,18);
 const quizRng={rng:p.quizRng||p.rng};let choices=range.filter(v=>v[0]!==p.lastWord);if(game==='merge'){if(p.gardenAsked.length===GARDEN.length)p.gardenAsked=[];choices=range.filter((v,i)=>!p.gardenAsked.includes(i));let seen=choices.filter(v=>p.gardenSeen.includes(GARDEN.indexOf(v)));if(seen.length)choices=seen}if(game==='blocks'){if(p.blockAsked.length===range.length)p.blockAsked=[];choices=range.filter(v=>!p.blockAsked.includes(v[0]));const recent=choices.find(v=>v[0]===p.blockWord);if(recent)choices=[recent]}const src=choices[int(quizRng,choices.length)],reverse=p.quizSeq%5>=3;p.lastWord=src[0];if(game==='blocks')p.blockAsked.push(src[0]);p.quizSeq++;const a=reverse?0:1,b=1-a,opts=[src[a]];while(opts.length<3){let v=range[int(quizRng,range.length)][a];if(!opts.includes(v))opts.push(v)}shuffle(opts,quizRng);p.quizRng=quizRng.rng;
 return{seq:p.quizSeq,question:src[b],options:opts,answer:opts.indexOf(src[a]),meaning:src[0]+' — '+src[1],reverse,...(game==='merge'?{gardenIcon:(p.gardenAsked.push(GARDEN.indexOf(src)),GARDEN.indexOf(src))}:{})};
}
function offer(p,game){if(!p.quiz)p.quiz=makeQuiz(p,game)}
function player(id,name,seed,index){return{id,name:String(name||'Oyuncu').slice(0,24),index,rng:(seed>>>0)||1,score:0,words:0,combo:0,power:0,quizRng:(seed^0x9e3779b9)>>>0,quizSeq:0,quiz:null,feedback:'',feedbackTime:0,done:false,input:{x:0,y:0,jump:false},x:0,y:0,vx:0,vy:0}}
function feedback(p,msg){p.feedback=msg;p.feedbackTime=3}
function gardenDiscover(p){for(const v of p.board)if(v){const id=p.gardenOrder[v-1];if(!p.gardenSeen.includes(id))p.gardenSeen.push(id)}}
function spawnTile(p){let free=[];p.board.forEach((v,i)=>{if(!v)free.push(i)});if(!free.length)return -1;const slot=free[int(p,free.length)],r=rand(p);p.board[slot]=p.moves>=24&&r<.07?4:p.moves>=12&&r<.18?3:r<.37?2:1;gardenDiscover(p);return slot}
function lineMerge(line){let v=line.filter(Boolean),out=[],gain=0;for(let i=0;i<v.length;i++){if(v[i]===v[i+1]){let n=Math.min(15,v[i]+1);out.push(n);gain+=2**n;i++}else out.push(v[i])}while(out.length<4)out.push(0);return{out,gain}}
function planGardenMove(board,dir){const next=Array(16).fill(0),motions=[];let gain=0;for(let i=0;i<4;i++){let ix=Array.from({length:4},(_,j)=>dir==='left'||dir==='right'?i*4+j:j*4+i);if(dir==='right'||dir==='down')ix.reverse();const occupied=ix.filter(k=>board[k]);let dst=0;for(let j=0;j<occupied.length;j++){const from=occupied[j],to=ix[dst++],value=board[from],merged=value===board[occupied[j+1]];motions.push({from,to,value,merged});if(merged){motions.push({from:occupied[++j],to,value,merged});next[to]=Math.min(15,value+1);gain+=2**next[to]}else next[to]=value}}return{next,motions,gain}}
function mergeMove(p,dir){if(!['left','right','up','down'].includes(dir)||p.done)return false;const {next,motions,gain}=planGardenMove(p.board,dir);
 if(next.every((v,i)=>v===p.board[i]))return false;p.board=next;p.combo=gain?p.combo+1:0;p.score+=gain+(p.combo>=3?3*p.combo:0);p.moves++;const spawn=spawnTile(p);p.slide={seq:p.moves,motions,spawn};if(p.combo>=3)feedback(p,'Combo ×'+p.combo);if(gain||p.moves%3===0)offer(p,'merge');
 if(!mergePossible(p.board)&&!p.power&&!p.quiz)p.done=true;return true}
function mergePossible(b){return b.some((v,i)=>!v||(i%4<3&&v===b[i+1])||(i<12&&v===b[i+4]))}
const SHAPES=[[[0,0]],[[0,0],[1,0]],[[0,0],[0,1]],[[0,0],[1,0],[2,0]],[[0,0],[0,1],[0,2]],[[0,0],[1,0],[0,1],[1,1]],[[0,0],[1,0],[2,0],[0,1]],[[0,0],[1,0],[1,1]],[[0,0],[1,0],[1,1],[2,1]],[[0,0],[0,1],[1,1],[1,2]],[[0,0],[1,0],[2,0],[3,0]],[[0,0],[0,1],[1,0],[2,0],[2,1]],[[0,0],[1,0],[2,0],[0,1],[1,1],[2,1]],[[0,0],[1,0],[2,0],[1,1]],[[0,0],[1,0],[1,1],[2,1]],[[0,0],[0,1],[0,2],[1,2]],[[0,0],[1,0],[2,0],[3,0],[4,0]]];
function newPiece(p){const i=int(p,SHAPES.length);return{cells:copy(SHAPES[i]),color:1+int(p,8),word:BLOCK_WORDS[int(p,BLOCK_WORDS.length)][0]}}
function refill(p){p.pieces=Array.from({length:3},()=>newPiece(p));p.selected=0}
function blockSize(q){return {w:Math.max(...q.cells.map(v=>v[0]))+1,h:Math.max(...q.cells.map(v=>v[1]))+1}}
function blockDragTarget(q,x,y,lift=42){const {w,h}=blockSize(q),rawX=x-w*30,rawY=y-h*60-lift,px=clamp(rawX,30,510-w*60),py=Math.max(26,rawY);const sx=clamp(Math.round((px-30)/60),0,8-w),sy=clamp(Math.round((py-26)/60),0,8-h);return {px,py,x:sx,y:sy,inside:x>=10&&x<=530&&y>=26&&y<=640&&rawY<=506-h*60+40}}
function canPlace(b,piece,x,y){return !!piece&&Number.isInteger(x)&&Number.isInteger(y)&&piece.cells.every(([dx,dy])=>{let a=x+dx,c=y+dy;return a>=0&&c>=0&&a<8&&c<8&&!b[c*8+a]})}
function rotated(piece){let cells=piece.cells.map(([x,y])=>[-y,x]),a=Math.min(...cells.map(c=>c[0])),b=Math.min(...cells.map(c=>c[1]));return{...piece,cells:cells.map(([x,y])=>[x-a,y-b])}}
function blockPossible(p){return p.pieces.some(piece=>{if(!piece)return false;let q=piece;for(let r=0;r<4;r++){for(let y=0;y<8;y++)for(let x=0;x<8;x++)if(canPlace(p.board,q,x,y))return true;q=rotated(q)}return false})}
function place(p,x,y,slot){if(p.done||!Number.isInteger(slot)||slot<0||slot>2)return false;const piece=p.pieces[slot];if(!canPlace(p.board,piece,x,y)){feedback(p,'Bu alana sığmıyor');return false}
 const placed=piece.cells.map(([dx,dy])=>(y+dy)*8+x+dx);piece.cells.forEach(([dx,dy])=>p.board[(y+dy)*8+x+dx]=piece.color);p.blockWord=piece.word;p.score+=piece.cells.length;p.moves++;p.pieces[slot]=null;
 let rows=[],cols=[];for(let i=0;i<8;i++){if(Array.from({length:8},(_,j)=>p.board[i*8+j]).every(Boolean))rows.push(i);if(Array.from({length:8},(_,j)=>p.board[j*8+i]).every(Boolean))cols.push(i)}
 const clear=p.board.flatMap((v,i)=>v&&(rows.includes(i>>3)||cols.includes(i%8))?[{i,v}]:[]);p.blockFx={seq:(p.blockFx?.seq||0)+1,placed,clear};
 if(rows.length+cols.length){p.combo++;for(let i=0;i<64;i++)if(rows.includes(i>>3)||cols.includes(i%8))p.board[i]=0;p.score+=(rows.length+cols.length)*12+Math.max(0,rows.length+cols.length-1)*8+Math.max(0,p.combo-1)*5;offer(p,'blocks');feedback(p,(rows.length+cols.length)+' çizgi · Combo ×'+p.combo)}else p.combo=0
 if(p.pieces.every(v=>!v))refill(p);else p.selected=p.pieces.findIndex(Boolean);if(p.moves%4===0)offer(p,'blocks');if(!blockPossible(p)&&!p.power&&!p.quiz)p.done=true;return true;
}
const LEVELS=[
 {name:'Moss Bridge',floor:[[0,155],[215,390],[457,600],[650,760]],platforms:[[65,350,100],[283,315,108],[485,350,102]],switches:[{x:116,y:350},{x:337,y:315}],gate:{x:711,y:436},gems:[[240,402],[532,317],[686,404]]},
 {name:'Stone Terrace',floor:[[0,138],[206,357],[429,570],[630,760]],platforms:[[95,346,90],[237,342,98],[453,318,105],[622,346,94]],switches:[{x:285,y:342},{x:505,y:318}],gate:{x:714,y:436},gems:[[147,311],[482,280],[676,311]]},
 {name:'Winter Summit',floor:[[0,146],[224,362],[425,576],[644,760]],platforms:[[51,354,95],[240,316,110],[436,345,94],[485,272,92],[652,330,83]],switches:[{x:294,y:316},{x:530,y:272}],gate:{x:712,y:436},gems:[[103,318],[486,311],[690,295]]}
];
const KITCHEN=[
 {x:85,y:92,kind:'tomato',name:'Tomato'},{x:225,y:92,kind:'potato',name:'Potato'},{x:365,y:92,kind:'onion',name:'Onion'},{x:505,y:92,kind:'carrot',name:'Carrot'},
 {x:90,y:325,kind:'chop',name:'Chop'},{x:90,y:445,kind:'cook',name:'Cook'},{x:625,y:230,kind:'counter',name:'Counter'},{x:625,y:420,kind:'serve',name:'Serve'}
];
const KITCHEN_WALLS=KITCHEN.map(q=>[q.x-49,q.y-34,98,68]);
const RECIPES=[
 [{item:'tomato',method:'chop'},{item:'onion',method:'chop'}],
 [{item:'potato',method:'cook'},{item:'carrot',method:'chop'}],
 [{item:'onion',method:'cook'},{item:'tomato',method:'chop'}],
 [{item:'carrot',method:'cook'},{item:'potato',method:'chop'}],
 [{item:'potato',method:'cook'},{item:'onion',method:'chop'}]
];
const LANDMARKS=[
 {name:'Pond',tr:'gölet',x:113,y:124,color:'#91b6bc'},
 {name:'Cabin',tr:'kulübe',x:608,y:125,color:'#bc8664'},
 {name:'Bridge',tr:'köprü',x:365,y:78,color:'#bc9667'},
 {name:'Well',tr:'kuyu',x:609,y:405,color:'#9caba2'},
 {name:'Bench',tr:'bank',x:113,y:405,color:'#b78d65'},
 {name:'Tree stump',tr:'ağaç kütüğü',x:359,y:451,color:'#aa7e55'},
 {name:'Mushroom',tr:'mantar',x:365,y:258,color:'#c47c6c'}
];
const WALLS=[[185,145,136,30],[399,145,136,30],[185,350,136,30],[399,350,136,30],[225,217,36,82],[459,217,36,82]];
function resetPlatform(s){const l=LEVELS[s.level];s.switches=[false,false];s.gems=l.gems.map(v=>({x:v[0],y:v[1],taken:false}));s.players.forEach((p,i)=>{p.x=46+i*24;p.y=436;p.vy=0;p.vx=0;p.grounded=true;p.jumpHeld=false;p.jumpQueued=false;p.jumps=0;p.checkpointX=p.x;p.checkpointY=436;p.input={x:0,y:0,jump:false}})}
function setOrder(s){s.orderAge=0;s.order=copy(RECIPES[s.orders%RECIPES.length]).map(t=>({...t,done:false}));s.counter=null;if(s.orders>=2&&s.players.length>=2)s.order.push({item:s.orders%2?'carrot':'tomato',method:'chop',done:false})}
function create(game,people,seed,online=false){if(!GAME[game]||!Array.isArray(people)||!people.length||people.length>GAME[game].capacity)throw Error('Invalid game');seed=(Number(seed)>>>0)||1;let s={game,online,seed,rng:seed,elapsed:0,duration:['merge','blocks'].includes(game)&&!online?null:game==='kitchen'&&people.length===1?420:GAME[game].duration,finished:false,result:'',team:0,players:people.map((p,i)=>player(p.id,p.name,seed,i))};
 if(game==='merge')s.players.forEach(p=>{p.board=Array(16).fill(0);p.moves=0;p.gardenOrder=shuffle(Array.from({length:15},(_,i)=>i),{rng:(seed^0x85ebca6b)>>>0||1});p.gardenSeen=[];p.gardenAsked=[];p.slide=null;spawnTile(p);spawnTile(p)});
 if(game==='blocks')s.players.forEach(p=>{p.board=Array(64).fill(0);p.moves=0;p.blockAsked=[];p.blockFx=null;refill(p)});
 if(game==='platform'){s.level=0;resetPlatform(s)}
 if(game==='race'){s.obstacles=[];s.length=1800;for(let d=95;d<1725;d+=95+int(s,38))s.obstacles.push({d,lane:int(s,3)-1});s.pickups=[];for(let d=140;d<1750;d+=125)s.pickups.push({d,lane:int(s,3)-1});s.players.forEach((p,i)=>{p.dist=0;p.lane=(i-(people.length-1)/2)*.45;p.speed=20;p.boost=0;p.steer=0;p.hits=[];p.coins=[];p.checkpoint=0;p.finishTime=0})}
 if(game==='kitchen'){s.orders=0;s.orderAge=0;setOrder(s);s.players.forEach((p,i)=>{p.x=285+i*44;p.y=268;p.carry=null;p.busy=0})}
 if(game==='treasure'){s.clues=shuffle([0,1,2,3,4,5,6],s).slice(0,5);s.found=0;s.relics=[[164,260],[551,272],[360,185],[360,395]].map(([x,y])=>({x,y,taken:false}));s.players.forEach((p,i)=>{p.x=320+i*28;p.y=310})}
 return s}
function rectHit(x,y,r,b){return x+r>b[0]&&x-r<b[0]+b[2]&&y+r>b[1]&&y-r<b[1]+b[3]}
function moveTop(p,dt,walls=[]){let x=Number(p.input.x)||0,y=Number(p.input.y)||0,n=Math.max(1,Math.hypot(x,y)),speed=170;let nx=clamp(p.x+x/n*speed*dt,28,692),ny=clamp(p.y+y/n*speed*dt,30,510);if(!walls.some(b=>rectHit(nx,p.y,13,b)))p.x=nx;if(!walls.some(b=>rectHit(p.x,ny,13,b)))p.y=ny}
function platformTick(s,p,dt){const l=LEVELS[s.level],old=p.y;p.vx+=(p.input.x*218-p.vx)*Math.min(1,dt*14);p.x=clamp(p.x+p.vx*dt,15,745);if((p.jumpQueued||p.input.jump&&!p.jumpHeld)&&(p.grounded||(p.jumps||0)<2)){p.vy=p.grounded?-485:-405;p.jumps=(p.jumps||0)+1;p.grounded=false}p.jumpQueued=false;p.jumpHeld=p.input.jump;p.vy+=920*dt;p.y+=p.vy*dt;p.grounded=false;
 const surfaces=[...l.floor.map(([a,b])=>[a,436,b-a]),...l.platforms];if(p.vy>=0){const hit=surfaces.filter(([x,y,w])=>p.x+7>x&&p.x-7<x+w&&old<=y+1&&p.y>=y).sort((a,b)=>a[1]-b[1])[0];if(hit){p.y=hit[1];p.vy=0;p.grounded=true;p.jumps=0}}
 if(p.y>510){p.x=p.checkpointX||46+p.index*24;p.y=p.checkpointY||436;p.vy=0;p.vx=0;p.jumps=0;feedback(p,'Yeniden dene!')}
 s.gems.forEach(g=>{if(!g.taken&&Math.hypot(p.x-g.x,p.y-17-g.y)<25){g.taken=true;p.score+=5;offer(p,'platform')}});
}
function platformAction(s,p){const l=LEVELS[s.level];let k=l.switches.findIndex(v=>Math.hypot(v.x-p.x,v.y-p.y)<44);if(k<0){feedback(p,'Mekanizmaya yaklaş');return}if(s.players.length>1&&p.index!==k){feedback(p,'Arkadaşının kolu — diğerini bul');return}if(!s.switches[k]){s.switches[k]=true;p.checkpointX=l.switches[k].x;p.checkpointY=l.switches[k].y;s.team+=10;p.words++;feedback(p,k===0?'Pull the lever — kolu çek':'Push the switch — düğmeye bas');offer(p,'platform')}}
function raceTick(s,p,dt){if(p.done)return;p.steer+=(p.input.x*1.95-p.steer)*Math.min(1,dt*7);p.lane=clamp(p.lane+p.steer*dt,-1.28,1.28);let target=40-p.input.y*(p.input.y>0?23:14);if(p.boost>0){target+=16;p.boost-=dt}p.speed+=(target-p.speed)*Math.min(1,dt*1.9);let old=p.dist;p.dist+=p.speed*dt;
 for(let i=0;i<s.obstacles.length;i++){const o=s.obstacles[i];if(p.hits.includes(i))continue;if(old<o.d+5&&p.dist>=o.d-4&&Math.abs(p.lane-o.lane)<.39){p.hits.push(i);p.speed=12;p.score=Math.max(0,p.score-2);feedback(p,'Slow down — yavaşla!')}}
 for(let i=0;i<s.pickups.length;i++){const o=s.pickups[i];if(!p.coins.includes(i)&&old<o.d+5&&p.dist>=o.d-4&&Math.abs(p.lane-o.lane)<.44){p.coins.push(i);p.score+=8;p.boost=Math.max(p.boost,1.2);feedback(p,'Energy +8')}}if(Math.abs(p.lane)>1.19)p.speed*=1-dt*.26;const cp=Math.floor(p.dist/210);if(cp>p.checkpoint){p.checkpoint=cp;offer(p,'race');p.score+=3}
 if(p.dist>=s.length){p.dist=s.length;p.done=true;p.finishTime=s.elapsed;p.score+=Math.max(0,Math.floor(100-s.elapsed));feedback(p,'Finish!')}
}
function kitchenNear(p){return KITCHEN.map(q=>({...q,d:Math.hypot(q.x-p.x,q.y-p.y)})).sort((a,b)=>a.d-b.d)[0]}
function kitchenGoal(s,p){
 const task=s.order.find(v=>!v.done&&v.item===p.carry?.item)||s.order.find(v=>!v.done);
 if(!task)return ['Order complete!','Sipariş tamamlandı','serve'];
 const item=task.item,tr={tomato:'Domates',potato:'Patates',onion:'Soğan',carrot:'Havuç'}[item],verb=task.method==='cook'?'Cook':'Chop';
 if(!p.carry)return ['Pick up the '+item+'.',tr+' al',item];
 if(p.carry.item!==item||p.carry.method&&p.carry.method!==task.method)return ['Return the '+p.carry.item+'.','Malzemeyi kasasına geri koy',p.carry.item];
 if(!p.carry.method)return [verb+' the '+item+'.',tr+(item==='carrot'?'u':item==='onion'?'ı':'i')+(verb==='Cook'?' pişir':' doğra'),task.method];
 return ['Serve the '+item+'.','Tabağı servis et','serve']
}
function kitchenWalk(p,dt){
 const k=1-Math.exp(-dt*19),n=Math.max(1,Math.hypot(p.input.x,p.input.y));
 p.vx+=(p.input.x/n-p.vx)*k;p.vy+=(p.input.y/n-p.vy)*k;
 const oldX=p.x,oldY=p.y,raw=p.input;p.input={x:p.vx,y:p.vy};moveTop(p,dt,KITCHEN_WALLS);p.input=raw;
 const dx=p.x-oldX,dy=p.y-oldY,d=Math.hypot(dx,dy);
 p.walking=d>.08;p.stride=(p.stride||0)+d*.145;
 if(p.walking){p.faceX=dx/d;p.faceY=dy/d}
}
function kitchenAction(s,p){if(p.busy>0)return;let q=kitchenNear(p);if(q.d>88){feedback(p,'Bir istasyona yaklaş');return}
 if(['tomato','potato','onion','carrot'].includes(q.kind)){if(p.carry?.item===q.kind){p.carry=null;feedback(p,'Returned — geri koydun');return}p.carry={item:q.kind,method:''};feedback(p,q.name);return}
 if(q.kind==='counter'){if(p.carry&&!s.counter){s.counter=p.carry;p.carry=null;feedback(p,'Arkadaşına bıraktın')}else if(!p.carry&&s.counter){p.carry=s.counter;s.counter=null;feedback(p,'Malzemeyi aldın')}else feedback(p,'Tezgâh dolu veya boş');return}
 if(!p.carry){feedback(p,'Önce bir malzeme al');return}
 if(q.kind==='chop'||q.kind==='cook'){if(p.carry.method){feedback(p,'Bu malzeme hazır');return}p.busy=q.kind==='cook'?2:.9;p.preparing=q.kind;feedback(p,q.name+' '+p.carry.item);return}
 let t=s.order.find(t=>!t.done&&t.item===p.carry.item&&t.method===p.carry.method);if(!t){feedback(p,'Siparişteki malzeme ve işlemi kontrol et');return}t.done=true;p.score+=10;p.words++;p.carry=null;s.team+=10;feedback(p,'Served! — Servis edildi');if(s.order.every(t=>t.done)){s.orders++;s.team+=10+Math.max(0,Math.floor((55-s.orderAge)/5));offer(p,'kitchen');if(s.orders>=5)finish(s,'Mutfak tamamlandı!');else setOrder(s)}
}
function treasureAction(s,p){let n=LANDMARKS.map((v,i)=>({...v,i,d:Math.hypot(v.x-p.x,v.y-p.y)})).sort((a,b)=>a.d-b.d)[0];if(n.d>58){feedback(p,'İşaretli bir yere yaklaş');return}if(n.i!==s.clues[s.found]){feedback(p,'Look near the '+LANDMARKS[s.clues[s.found]].name.toLowerCase()+' — '+LANDMARKS[s.clues[s.found]].tr+' yakınında ara');return}s.found++;s.team+=20;p.score+=20;p.words++;offer(p,'treasure');feedback(p,'Treasure found! — Hazine bulundu');if(s.found===s.clues.length)finish(s,'Tüm hazineler bulundu!')}
function finish(s,result){if(!s.finished){s.finished=true;s.result=result;}}
function quizAnswer(s,p,a){if(!p.quiz||a.seq!==p.quiz.seq||!Number.isInteger(a.choice)||a.choice<0||a.choice>2)return false;let ok=a.choice===p.quiz.answer;feedback(p,(ok?'Doğru! ':'Doğru cevap: ')+p.quiz.meaning);p.quiz=null;if(ok){p.words++;p.score+=5;if(s.game==='race')p.boost=Math.max(p.boost,4);if(['merge','blocks'].includes(s.game))p.power=Math.min(3,p.power+1);}if(!p.power&&((s.game==='merge'&&!mergePossible(p.board))||(s.game==='blocks'&&!blockPossible(p))))p.done=true;return true}
function action(s,id,a){if(!s||s.finished||!a||typeof a!=='object')return false;const p=s.players.find(p=>p.id===id);if(!p)return false;
 if(a.type==='input'){if(a.jump===true&&!p.input.jump)p.jumpQueued=true;p.input={x:clamp(Number(a.x)||0,-1,1),y:clamp(Number(a.y)||0,-1,1),jump:a.jump===true};return true}
 if(a.type==='quiz')return quizAnswer(s,p,a);
 if(a.type==='power'&&p.power>0&&['merge','blocks'].includes(s.game)){p.power--;p.done=false;if(s.game==='merge'){let n=p.board.findIndex(v=>v===Math.min(...p.board.filter(Boolean)));if(n>=0)p.board[n]=0;p.slide=null;}else{let i=p.board.findIndex(Boolean);if(i>=0){let row=i>>3;p.blockFx={seq:(p.blockFx?.seq||0)+1,placed:[],clear:p.board.flatMap((v,j)=>v&&(j>>3)===row?[{i:j,v}]:[])};p.board.fill(0,row*8,row*8+8);}else refill(p);}feedback(p,'Power-up!');return true}
 if(p.done)return false;
 if(s.game==='merge'&&a.type==='move')return mergeMove(p,a.dir);
 if(s.game==='blocks'){if(a.type==='select'&&Number.isInteger(a.slot)&&p.pieces[a.slot]){p.selected=a.slot;return true}if(a.type==='rotate'&&p.pieces[p.selected]){p.pieces[p.selected]=rotated(p.pieces[p.selected]);return true}if(a.type==='place')return place(p,a.x,a.y,a.slot)}
 if(a.type==='interact'){if(s.game==='platform')platformAction(s,p);else if(s.game==='kitchen')kitchenAction(s,p);else if(s.game==='treasure')treasureAction(s,p);else return false;return true}
 return false}
function tick(s,dt){if(!s||s.finished||!Number.isFinite(dt)||dt<=0)return;dt=Math.min(.05,dt);s.elapsed+=dt;if(s.game==='kitchen')s.orderAge+=dt;
 for(const p of s.players){if(p.feedbackTime>0)p.feedbackTime=Math.max(0,p.feedbackTime-dt);
 if(s.game==='platform')platformTick(s,p,dt);
 else if(s.game==='race')raceTick(s,p,dt);
 else if(s.game==='kitchen'){if(p.busy<=0)kitchenWalk(p,dt);else{p.walking=false;p.vx=p.vy=0}if(p.busy>0){p.busy-=dt;if(p.busy<=0&&p.carry){p.carry.method=p.preparing;feedback(p,'Ready — hazır')}}}
 else if(s.game==='treasure'){moveTop(p,dt,WALLS);for(const r of s.relics||[])if(!r.taken&&Math.hypot(p.x-r.x,p.y-r.y)<23){r.taken=true;p.score+=5;s.team+=5;feedback(p,'Relic found! — Hatıra bulundu');offer(p,'treasure')}}}
 if(s.game==='platform'&&s.switches.every(Boolean)&&s.players.every(p=>Math.abs(p.x-LEVELS[s.level].gate.x)<32&&p.y>390)){s.team+=20;s.level++;if(s.level>=LEVELS.length){s.level=LEVELS.length-1;finish(s,'Ormanın kapıları açıldı!')}else resetPlatform(s)}
 if(['blocks','merge','race'].includes(s.game)&&s.players.every(p=>p.done)){finish(s,s.game==='race'?'Yarış tamamlandı!':'Bahçe tamamlandı!')}
 if(s.duration!==null&&s.elapsed>=s.duration)finish(s,'Süre doldu');
}
function ranked(s){return [...s.players].sort((a,b)=>s.game==='race'?((b.dist||0)-(a.dist||0))||((a.finishTime||9999)-(b.finishTime||9999)):(b.score-a.score))}
return{kitchenNear,kitchenGoal,GAME,WORDS,BLOCK_WORDS,blockSize,blockDragTarget,PLANTS,GARDEN,planGardenMove,SHAPES,LEVELS,KITCHEN,LANDMARKS,WALLS,create,action,tick,ranked,copy,clamp,lineMerge,mergeMove,mergePossible,canPlace,place,blockPossible,rotated,finish};
});
