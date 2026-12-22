/* Original VocabTree game rules. Shared by the host, solo client and automated tests. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.VTGameEngine=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)), copy=o=>JSON.parse(JSON.stringify(o));
const GAME={
 merge:{name:'Kelime Bahçesi',tag:'Strateji',description:'Tohumları birleştir, bahçeni büyüt.',capacity:2,w:540,h:540,duration:150},
 blocks:{name:'Kelime Blokları',tag:'Bulmaca',description:'Blokları yerleştir, satırları temizle.',capacity:2,w:540,h:640,duration:150},
 platform:{name:'Orman Macerası',tag:'Macera',description:'Engelleri aş, mekanizmaları çalıştır.',capacity:2,w:760,h:480,duration:1800},
 race:{name:'VocabRace',tag:'Yarış',description:'Pistte hızlan, rakiplerini geç.',capacity:4,w:540,h:620,duration:155},
 kitchen:{name:'Forest Kitchen',tag:'İş birliği',description:'Siparişleri hazırla ve servis et.',capacity:4,w:720,h:540,duration:420},
 treasure:{name:'Hazine Avı',tag:'Keşif',description:'İpuçlarını takip et, sandıkları bul.',capacity:4,w:720,h:540,duration:300}
};
const WORDS=[
 ['seed','tohum'],['sprout','filiz'],['leaf','yaprak'],['flower','çiçek'],['branch','dal'],['tree','ağaç'],['grove','koru'],['forest','orman'],['garden','bahçe'],['water','su'],['stone','taş'],['bridge','köprü'],['cloud','bulut'],['sun','güneş'],['rain','yağmur'],['snow','kar'],['path','patika'],['hill','tepe'],['turn left','sola dön'],['turn right','sağa dön'],['slow down','yavaşla'],['go straight','düz git'],['fast','hızlı'],['stop','dur'],['road','yol'],['finish','bitiş'],['start','başla'],['open','aç'],['close','kapat'],['jump','zıpla'],['pull','çek'],['push','it'],['key','anahtar'],['door','kapı'],['help','yardım'],['wait','bekle'],['plate','tabak'],['knife','bıçak'],['chop','doğra'],['cook','pişir'],['serve','servis et'],['tomato','domates'],['potato','patates'],['onion','soğan'],['carrot','havuç'],['look','bak'],['find','bul'],['under','altında'],['near','yakınında'],['behind','arkasında'],['tree stump','ağaç kütüğü'],['pond','gölet'],['bench','bank'],['cabin','kulübe'],['well','kuyu'],['mushroom','mantar']
];
const ADVENTURE_WORDS=[...WORDS.slice(27,36),['bridge','köprü'],['gate','geçit'],['rope','halat'],['hold','tut'],['together','birlikte'],['ferry','sal'],['step','adım'],['climb','tırman'],['cross','karşıya geç'],['platform','platform'],['friend','arkadaş'],['release','serbest bırak'],['stand','ayakta dur'],['follow','takip et'],['exit','çıkış'],['safe','güvenli'],['help your friend','arkadaşına yardım et'],['jump over','üzerinden zıpla'],['open the gate','geçidi aç'],['wait here','burada bekle'],['stand on the plate','plakanın üzerinde dur']];
const BLOCK_WORDS=[...WORDS.slice(0,18),['home','ev'],['book','kitap'],['bread','ekmek'],['milk','süt'],['chair','sandalye'],['table','masa'],['door','kapı'],['window','pencere'],['bag','çanta'],['friend','arkadaş'],['morning','sabah'],['night','gece'],['walk','yürümek'],['read','okumak'],['write','yazmak'],['play','oynamak'],['happy','mutlu'],['small','küçük'],['big','büyük'],['warm','ılık'],['cold','soğuk'],['river','nehir'],['bird','kuş'],['apple','elma'],['coffee','kahve'],['school','okul'],['work','iş'],['shop','mağaza'],['street','sokak'],['city','şehir']];
const GARDEN=[['acorn','palamut'],['fern','eğrelti otu'],['rose','gül'],['sunflower','ayçiçeği'],['mushroom','mantar'],['apple','elma'],['lemon','limon'],['pear','armut'],['lavender','lavanta'],['cactus','kaktüs'],['pine cone','çam kozalağı'],['olive','zeytin'],['tulip','lale'],['maple leaf','akçaağaç yaprağı'],['blueberry','yaban mersini']];
const EXTRA_WORDS={
 race:[['traffic','trafik'],['curve','viraj'],['brake','fren'],['speed','hız'],['overtake','sollamak'],['keep left','solda kal'],['keep right','sağda kal'],['careful','dikkatli'],['cross the line','çizgiyi geç'],['wheel','tekerlek'],['engine','motor'],['fuel','yakıt']],
 kitchen:[['bowl','kase'],['soup','çorba'],['salad','salata'],['slice','dilimle'],['mix','karıştır'],['boil','haşla'],['fry','kızart'],['ready','hazır'],['order','sipariş'],['wash','yıka'],['spoon','kaşık'],['hot','sıcak'],['prepare','hazırla'],['put it on the plate','tabağa koy'],['give me the plate','tabağı bana ver']],
 treasure:[['treasure','hazine'],['chest','sandık'],['map','harita'],['lock','kilit'],['key','anahtar'],['next to','yanında'],['in front of','önünde'],['between','arasında'],['search','ara'],['find the key','anahtarı bul'],['open the chest','sandığı aç'],['follow the path','patikayı takip et'],['meet me here','benimle burada buluş']]
};
const PLANTS=['','Seed','Sprout','Leaf','Flower','Sapling','Tree','Grove','Forest','Ancient tree','Canopy','Woodland'];
function rand(obj){let x=obj.rng>>>0;x^=x<<13;x^=x>>>17;x^=x<<5;obj.rng=x>>>0||1;return obj.rng/4294967296}
function int(obj,n){return Math.floor(rand(obj)*n)}
function shuffle(a,o){for(let i=a.length-1;i>0;i--){const j=int(o,i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
function makeQuiz(p,game){let range=game==='merge'?GARDEN:game==='blocks'?BLOCK_WORDS:game==='race'?WORDS.slice(18,27):game==='kitchen'?WORDS.slice(36,45):game==='platform'?ADVENTURE_WORDS:game==='treasure'?WORDS.slice(45):WORDS.slice(0,18);
 range=[...new Map([...range,...(EXTRA_WORDS[game]||[])].map(v=>[v[0],v])).values()];
 const quizRng={rng:p.quizRng||p.rng};p.asked??=[];if(p.asked.length>=range.length)p.asked=[];let choices=range.filter(v=>!p.asked.includes(v[0])&&v[0]!==p.lastWord);if(!choices.length)choices=range.filter(v=>v[0]!==p.lastWord);if(game==='merge'){if(p.gardenAsked.length===GARDEN.length)p.gardenAsked=[];choices=range.filter((v,i)=>!p.gardenAsked.includes(i));let seen=choices.filter(v=>p.gardenSeen.includes(GARDEN.indexOf(v)));if(seen.length)choices=seen}if(game==='blocks'){if(p.blockAsked.length===range.length)p.blockAsked=[];choices=range.filter(v=>!p.blockAsked.includes(v[0]));const recent=choices.find(v=>v[0]===p.blockWord);if(recent)choices=[recent]}const src=choices[int(quizRng,choices.length)],reverse=p.quizSeq%5>=3;p.lastWord=src[0];p.asked.push(src[0]);if(game==='blocks')p.blockAsked.push(src[0]);p.quizSeq++;const a=reverse?0:1,b=1-a,opts=[src[a]];while(opts.length<3){let v=range[int(quizRng,range.length)][a];if(!opts.includes(v))opts.push(v)}shuffle(opts,quizRng);p.quizRng=quizRng.rng;
 return{seq:p.quizSeq,question:src[b],options:opts,answer:opts.indexOf(src[a]),meaning:src[0]+' — '+src[1],en:src[0],tr:src[1],reverse,...(game==='merge'?{gardenIcon:(p.gardenAsked.push(GARDEN.indexOf(src)),GARDEN.indexOf(src))}:{})};
}
function offer(p,game){if(!p.quiz)p.quiz=makeQuiz(p,game)}
function player(id,name,seed,index){return{id,name:String(name||'Oyuncu').slice(0,24),index,rng:(seed>>>0)||1,score:0,words:0,combo:0,power:0,quizRng:(seed^0x9e3779b9)>>>0,quizSeq:0,quiz:null,asked:[],merges:0,lines:0,challenge:0,feedback:'',feedbackTime:0,done:false,input:{x:0,y:0,jump:false},x:0,y:0,vx:0,vy:0}}
function feedback(p,msg){p.feedback=msg;p.feedbackTime=3}
function gardenDiscover(p){for(const v of p.board)if(v){const id=p.gardenOrder[v-1];if(!p.gardenSeen.includes(id))p.gardenSeen.push(id)}}
function spawnTile(p){let free=[];p.board.forEach((v,i)=>{if(!v)free.push(i)});if(!free.length)return -1;const slot=free[int(p,free.length)],r=rand(p);p.board[slot]=p.moves>=24&&r<.07?4:p.moves>=12&&r<.18?3:r<.37?2:1;gardenDiscover(p);return slot}
function lineMerge(line){let v=line.filter(Boolean),out=[],gain=0;for(let i=0;i<v.length;i++){if(v[i]===v[i+1]){let n=Math.min(15,v[i]+1);out.push(n);gain+=2**n;i++}else out.push(v[i])}while(out.length<4)out.push(0);return{out,gain}}
function planGardenMove(board,dir){const next=Array(16).fill(0),motions=[];let gain=0;for(let i=0;i<4;i++){let ix=Array.from({length:4},(_,j)=>dir==='left'||dir==='right'?i*4+j:j*4+i);if(dir==='right'||dir==='down')ix.reverse();const occupied=ix.filter(k=>board[k]);let dst=0;for(let j=0;j<occupied.length;j++){const from=occupied[j],to=ix[dst++],value=board[from],merged=value===board[occupied[j+1]];motions.push({from,to,value,merged});if(merged){motions.push({from:occupied[++j],to,value,merged});next[to]=Math.min(15,value+1);gain+=2**next[to]}else next[to]=value}}return{next,motions,gain}}
function mergeMove(p,dir){if(!['left','right','up','down'].includes(dir)||p.done)return false;const {next,motions,gain}=planGardenMove(p.board,dir);
 if(next.every((v,i)=>v===p.board[i]))return false;p.board=next;p.merges+=(motions.filter(v=>v.merged).length/2);p.combo=gain?p.combo+1:0;p.score+=gain+(p.combo>=3?3*p.combo:0);p.moves++;const spawn=spawnTile(p);p.slide={seq:p.moves,motions,spawn};if(p.combo>=3)feedback(p,'Combo ×'+p.combo);if(gain||p.moves%3===0)offer(p,'merge');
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
 if(rows.length+cols.length){p.lines+=rows.length+cols.length;p.combo++;for(let i=0;i<64;i++)if(rows.includes(i>>3)||cols.includes(i%8))p.board[i]=0;p.score+=(rows.length+cols.length)*12+Math.max(0,rows.length+cols.length-1)*8+Math.max(0,p.combo-1)*5;offer(p,'blocks');feedback(p,(rows.length+cols.length)+' çizgi · Combo ×'+p.combo)}else p.combo=0
 if(p.pieces.every(v=>!v))refill(p);else p.selected=p.pieces.findIndex(Boolean);if(p.moves%4===0)offer(p,'blocks');if(!blockPossible(p)&&!p.power&&!p.quiz)p.done=true;return true;
}
const LEVELS=[
 {name:'Moss Bridge',tr:'Yosun Köprüsü',scene:'moss',mode:'relay',floor:[[0,192],[245,407],[468,760]],platforms:[[96,355,110],[350,345,106],[490,345,106]],switches:[{x:145,y:436,role:0,kind:'lever',en:'Pull the lever.',tr:'Kolu çek.'},{x:550,y:345,role:1,kind:'lever',en:'Open the gate.',tr:'Kapıyı aç.'}],gates:[{x:235,needs:[0]},{x:646,needs:[0,1]}],gate:{x:714,y:436},gems:[[302,402],[552,310],[685,401]]},
 {name:'River of Trust',tr:'Güven Deresi',scene:'river',mode:'plate',floor:[[0,175],[222,400],[474,760]],platforms:[[315,355,100],[467,345,98]],switches:[{x:122,y:436,role:0,kind:'plate',en:'Stand on the plate.',tr:'Plakanın üzerinde dur.'},{x:565,y:436,role:1,kind:'lever',en:'Release the bridge.',tr:'Geçidi kalıcı olarak aç.'}],gates:[{x:248,needs:[0],latch:1},{x:650,needs:[1]}],gate:{x:714,y:436},gems:[[291,398],[525,312],[683,398]]},
 {name:'The Fallen Bridge',tr:'Kırık Köprü',scene:'amber',mode:'bridge',floor:[[0,235],[500,760]],platforms:[[520,345,110]],bridge:[226,435,288],switches:[{x:155,y:436,role:1,kind:'lever',en:'Lower the bridge.',tr:'Köprüyü indir.'},{x:570,y:345,role:0,kind:'lever',en:'Unlock the passage.',tr:'Geçidi aç.'}],gates:[{x:215,needs:[0]},{x:655,needs:[0,1]}],gate:{x:714,y:436},gems:[[365,400],[575,310],[690,400]]},
 {name:'Twin Stones',tr:'İkiz Mühürler',scene:'violet',mode:'sync',floor:[[0,310],[385,545],[597,760]],platforms:[[170,335,104],[404,337,103],[602,342,91]],switches:[{x:116,y:436,role:0,kind:'sync',en:'Stand on your seal.',tr:'Kendi mühründe dur.'},{x:222,y:335,role:1,kind:'sync',en:'Stand on your seal.',tr:'Kendi mühründe dur.'}],pairs:[[0,1]],gates:[{x:310,needs:[0,1]}],gate:{x:719,y:436},gems:[[220,300],[461,300],[648,308]]},
 {name:'Wind Ferry',tr:'Rüzgâr Salı',scene:'mist',mode:'ferry',floor:[[0,230],[575,760]],platforms:[[596,350,93]],ferry:{from:198,to:510,y:398,w:110,control:0},switches:[{x:137,y:436,role:0,kind:'lever',en:'Start the ferry.',tr:'Salı çalıştır.'},{x:620,y:436,role:1,kind:'lever',en:'Open the landing gate.',tr:'İniş kapısını aç.'}],gates:[{x:202,needs:[0]},{x:666,needs:[1]}],gate:{x:718,y:436},gems:[[256,365],[434,365],[642,315]]},
 {name:'Canopy Rescue',tr:'Dalların Arasında',scene:'winter',mode:'rope',floor:[[0,198],[261,406],[467,760]],platforms:[[100,354,92],[475,336,95],[615,350,92]],extra:[[265,365,97],[348,304,92],[422,249,102]],switches:[{x:143,y:354,role:1,kind:'lever',en:'Lower the rope steps.',tr:'Halat basamaklarını indir.'},{x:473,y:249,role:0,kind:'lever',en:'Ring the rescue bell.',tr:'Kurtarma çanını çal.'}],gates:[{x:254,needs:[0]},{x:646,needs:[0,1]}],gate:{x:715,y:436},gems:[[315,333],[470,213],[671,312]]},
 {name:'Fern Passage',tr:'Eğrelti Geçidi',scene:'fern',mode:'relay',floor:[[0,190],[242,405],[470,760]],platforms:[[98,351,92],[300,347,104],[535,335,108]],switches:[{x:139,y:351,role:0,kind:'lever',en:'Lift the first gate.',tr:'İlk geçidi kaldır.'},{x:350,y:347,role:1,kind:'lever',en:'Clear the path.',tr:'Yolu aç.'},{x:589,y:335,role:0,kind:'lever',en:'Open the final gate.',tr:'Son geçidi aç.'}],gates:[{x:230,needs:[0]},{x:435,needs:[1]},{x:663,needs:[2]}],gate:{x:714,y:436},gems:[[274,405],[351,311],[590,299]]},
 {name:'Coral Crossing',tr:'Mercan Geçidi',scene:'coral',mode:'ferry',floor:[[0,230],[575,760]],platforms:[[590,353,92]],ferry:{from:198,to:510,y:398,w:110,control:0},switches:[{x:129,y:436,role:1,kind:'plate',en:'Hold the ferry plate.',tr:'Sal plakasında kal.'},{x:622,y:436,role:0,kind:'lever',en:'Keep the ferry moving.',tr:'Salı kalıcı olarak çalıştır.'}],gates:[{x:202,needs:[0],latch:1},{x:663,needs:[1]}],gate:{x:716,y:436},gems:[[267,363],[452,365],[637,320]]},
 {name:'Opal Canopy',tr:'Opal Korusu',scene:'opal',mode:'sync',floor:[[0,307],[372,558],[614,760]],platforms:[[174,329,105],[410,340,105],[610,337,92]],switches:[{x:118,y:436,role:1,kind:'sync',en:'Find your seal.',tr:'Kendi mührünü bul.'},{x:225,y:329,role:0,kind:'sync',en:'Wait on the seal.',tr:'Mührün üzerinde bekle.'},{x:658,y:337,role:1,kind:'lever',en:'Unlock the canopy.',tr:'Korunun kapısını aç.'}],pairs:[[0,1]],gates:[{x:312,needs:[0,1]},{x:683,needs:[2]}],gate:{x:732,y:436},gems:[[224,295],[462,307],[655,303]]},
 {name:'Lantern Bridge',tr:'Fener Köprüsü',scene:'lantern',mode:'bridge',floor:[[0,231],[496,760]],platforms:[[558,335,105]],bridge:[224,435,282],switches:[{x:141,y:436,role:0,kind:'lever',en:'Extend the lantern bridge.',tr:'Fener köprüsünü uzat.'},{x:528,y:436,role:1,kind:'sync',en:'Light your seal.',tr:'Kendi mühründe dur.'},{x:612,y:335,role:0,kind:'sync',en:'Light your seal.',tr:'Kendi mühründe dur.'}],pairs:[[1,2]],gates:[{x:215,needs:[0]},{x:670,needs:[1,2]}],gate:{x:717,y:436},gems:[[363,403],[611,302],[693,400]]},
 {name:'Scarlet Ravine',tr:'Kızıl Vadi',scene:'scarlet',mode:'plate',floor:[[0,186],[245,410],[471,760]],platforms:[[295,344,107],[530,330,104]],switches:[{x:123,y:436,role:0,kind:'plate',en:'Hold the ravine plate.',tr:'Vadi plakasında bekle.'},{x:347,y:344,role:1,kind:'lever',en:'Release the path.',tr:'Yolu kalıcı olarak aç.'},{x:585,y:330,role:0,kind:'lever',en:'Ring the trail bell.',tr:'Patika çanını çal.'}],gates:[{x:234,needs:[0],latch:1},{x:456,needs:[1]},{x:660,needs:[2]}],gate:{x:715,y:436},gems:[[346,311],[582,297],[685,402]]},
 {name:'Glacier Ferry',tr:'Buzul Salı',scene:'glacier',mode:'ferry',floor:[[0,230],[575,760]],platforms:[[592,346,96]],ferry:{from:198,to:510,y:398,w:110,control:0},switches:[{x:142,y:436,role:1,kind:'lever',en:'Start the ice ferry.',tr:'Buzul salını çalıştır.'},{x:602,y:436,role:0,kind:'sync',en:'Hold your ice seal.',tr:'Buz mühründe bekle.'},{x:639,y:346,role:1,kind:'sync',en:'Hold your ice seal.',tr:'Buz mühründe bekle.'}],pairs:[[1,2]],gates:[{x:202,needs:[0]},{x:680,needs:[1,2]}],gate:{x:730,y:436},gems:[[247,361],[440,365],[640,310]]},
 {name:'Starlight Stair',tr:'Yıldız Basamakları',scene:'star',mode:'rope',floor:[[0,195],[260,406],[468,760]],platforms:[[99,351,94],[477,335,96],[614,348,93]],extra:[[265,365,97],[347,303,95],[421,247,106]],switches:[{x:145,y:351,role:0,kind:'lever',en:'Lower the star steps.',tr:'Yıldız basamaklarını indir.'},{x:474,y:247,role:1,kind:'lever',en:'Open the star gate.',tr:'Yıldız geçidini aç.'},{x:661,y:348,role:0,kind:'lever',en:'Unlock the sanctuary.',tr:'Tapınağın yolunu aç.'}],gates:[{x:254,needs:[0]},{x:580,needs:[1]},{x:695,needs:[2]}],gate:{x:733,y:436},gems:[[312,332],[473,213],[660,315]]},
 {name:'Moonlit Sanctuary',tr:'Ay Işığı Tapınağı',scene:'moon',mode:'final',floor:[[0,185],[245,415],[467,760]],platforms:[[292,345,99],[505,330,90]],switches:[{x:118,y:436,role:1,kind:'plate',en:'Hold the moon plate.',tr:'Ay plakasında bekle.'},{x:350,y:345,role:0,kind:'lever',en:'Release your friend.',tr:'Arkadaşının yolunu aç.'},{x:516,y:436,role:0,kind:'sync',en:'Activate your seal.',tr:'Kendi mühründe dur.'},{x:550,y:330,role:1,kind:'sync',en:'Activate your seal.',tr:'Kendi mühründe dur.'}],pairs:[[2,3]],gates:[{x:234,needs:[0],latch:1},{x:465,needs:[1]},{x:659,needs:[2,3]}],gate:{x:714,y:436},gems:[[342,310],[548,294],[690,400]]}
];
const TRACKS=[
 {name:'Amber Coast',tr:'Kehribar Sahili',scene:'coast',length:1800,curve:1.0,weather:'sunset',colors:['#F0D1AE','#8FA8B6','#C9A2A3','#7898A5','#3E717A','#F9CC83','#546A7C','#233C51']},
 {name:'Pine Valley',tr:'Çam Vadisi',scene:'valley',length:2010,curve:1.45,weather:'mist',colors:['#D9DFD0','#90B6AC','#A8B8A1','#6E9285','#355C50','#F5EDC2','#607A74','#29464B']},
 {name:'Moonlit Pass',tr:'Ay Işığı Geçidi',scene:'night',length:1900,curve:1.25,weather:'stars',colors:['#263552','#676783','#74728D','#474D71','#243D55','#F3DFC3','#475571','#182C44']},
 {name:'Snow Ridge',tr:'Karlı Sırt',scene:'snow',length:1950,curve:1.1,weather:'snow',colors:['#DAE6EB','#91A9C6','#CACDE2','#94A8C2','#556D88','#FFF5D1','#667B91','#344D66']}
];
function raceTrack(s){return TRACKS[s.track??0]||TRACKS[0]}
function raceCurve(s,d){const t=raceTrack(s);return (Math.sin(d/125)*.62+Math.sin(d/287+1.2)*.38)*t.curve}
const CHALLENGES={
 merge:[{key:'merges',n:4,en:'Merge four plants',tr:'Dört bitki birleştir'},{key:'words',n:4,en:'Learn four words',tr:'Dört doğru kelime'},{key:'merges',n:16,en:'Grow your garden',tr:'Bahçeni büyüt'}],
 blocks:[{key:'moves',n:6,en:'Place six blocks',tr:'Altı parça yerleştir'},{key:'lines',n:2,en:'Clear two lines',tr:'İki çizgi temizle'},{key:'words',n:5,en:'Learn five words',tr:'Beş doğru kelime'}]
};
function puzzleGoal(s,p){const g=CHALLENGES[s.game]?.[p.challenge];return g?[g.en,g.tr+' · '+Math.min(g.n,p[g.key]||0)+'/'+g.n]:['Free play','Görevler tamamlandı']}
function advanceChallenge(s,p){if(!CHALLENGES[s.game])return;const g=CHALLENGES[s.game][p.challenge];if(g&&(p[g.key]||0)>=g.n){p.challenge++;feedback(p,'Goal complete! — Görev tamamlandı');if(p.challenge===3&&s.mode==='daily')p.done=true}}
const KITCHEN=[
 {x:85,y:92,kind:'tomato',name:'Tomato'},{x:225,y:92,kind:'potato',name:'Potato'},{x:365,y:92,kind:'onion',name:'Onion'},{x:505,y:92,kind:'carrot',name:'Carrot'},
 {x:90,y:325,kind:'chop',name:'Chop'},{x:90,y:445,kind:'cook',name:'Cook'},{x:625,y:96,kind:'plate',name:'Plate'},{x:625,y:230,kind:'counter',name:'Counter'},{x:625,y:420,kind:'serve',name:'Serve'}
];
const KITCHEN_WALLS=KITCHEN.map(q=>[q.x-49,q.y-34,98,68]);
const RECIPES=[
 [{item:'tomato',method:'chop'},{item:'onion',method:'chop'}],
 [{item:'potato',method:'cook'},{item:'carrot',method:'chop'}],
 [{item:'onion',method:'cook'},{item:'tomato',method:'chop'}],
 [{item:'carrot',method:'cook'},{item:'potato',method:'chop'}],
 [{item:'potato',method:'cook'},{item:'onion',method:'chop'}],
 [{item:'carrot',method:'cook',prep:true},{item:'onion',method:'chop'}],
 [{item:'tomato',method:'cook',prep:true},{item:'potato',method:'cook'}],
 [{item:'onion',method:'cook',prep:true},{item:'carrot',method:'chop'}]
];
const RECIPE_NAMES=['Garden Salad','Root Soup','Warm Salad','Harvest Bowl','Potato Plate','Carrot Soup','Tomato Stew','Forest Feast'];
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
const TREASURE_MAPS=[
 {name:'Fern Hollow',tr:'Eğrelti Vadisi',scene:'fern',colors:['#BFD2B9','#86AEA3','#E6CDA5','#315E5B','#578D79'],walls:WALLS,order:[0,1,2,3,4,5,6]},
 {name:'Amber Ruins',tr:'Kehribar Harabeleri',scene:'amber',colors:['#DCC49D','#C68F76','#F3D8B1','#795B62','#A8807A'],walls:[[183,178,134,26],[410,178,134,26],[184,333,134,26],[410,333,134,26],[255,235,27,60],[438,235,27,60]],order:[4,0,5,2,6,3,1]},
 {name:'Frost Grove',tr:'Buz Korusu',scene:'frost',colors:['#D9E4E6','#8FAEC4','#F5EBDD','#426580','#789BB1'],walls:[[188,145,110,30],[422,145,112,30],[188,350,112,30],[422,350,112,30],[298,225,25,65],[397,225,25,65]],order:[3,5,1,6,2,0,4]}
];
function treasureMap(s){return TREASURE_MAPS[s.map??0]||TREASURE_MAPS[0]}
function treasureLandmarks(s){const map=treasureMap(s);return LANDMARKS.map((item,i)=>({...item,x:LANDMARKS[map.order[i]].x,y:LANDMARKS[map.order[i]].y}))}
function treasureRoles(s){const n=s.players.length;return {finder:s.players[s.found%n],opener:s.players[(s.found+1)%n]}}
function treasureGoal(s,p){if(s.found>=s.clues.length)return ['Treasure found!','Tüm hazineler bulundu'];const find=!s.hasKey,place=treasureLandmarks(s)[find?s.keys[s.found]:s.clues[s.found]],who=treasureRoles(s)[find?'finder':'opener'];if(who.id!==p.id)return [find?'Help find the key.':'Meet at the chest.',who.name+' · '+(find?'Anahtarı arıyor':'Sandığı açacak')+' · '+place.tr];return [(find?'Find the key near the ':'Open the chest near the ')+place.name.toLowerCase(),place.tr+' · '+s.found+'/'+s.clues.length]}
function resetPlatform(s){const l=LEVELS[s.level];s.switches=l.switches.map(()=>false);s.padReady=l.switches.map(()=>false);s.syncHold=0;s.ferryAge=0;s.ferryX=l.ferry?.from??null;s.ferryDelta=0;s.gems=l.gems.map(v=>({x:v[0],y:v[1],taken:false}));s.players.forEach((p,i)=>{p.x=46+i*24;p.y=436;p.vy=0;p.vx=0;p.grounded=true;p.jumpHeld=false;p.jumpQueued=false;p.jumps=0;p.coyote=.105;p.jumpBuffer=0;p.riding=false;p.face=1;p.stride=0;p.landAge=0;p.checkpointX=p.x;p.checkpointY=436;p.input={x:0,y:0,jump:false}})}
function setOrder(s){s.orderAge=0;s.order=copy(RECIPES[s.orders%RECIPES.length]).map(t=>({...t,done:false}));s.counter=null;s.orderName=RECIPE_NAMES[s.orders%RECIPES.length];s.order.forEach(t=>t.plate=s.orders>=2);if(s.orders>=2&&s.players.length>=2){const item=['tomato','potato','onion','carrot'].find(v=>!s.order.some(t=>t.item===v));s.order.push({item,method:'chop',plate:true,done:false})}}
function create(game,people,seed,online=false,options={}){if(!GAME[game]||!Array.isArray(people)||!people.length||people.length>GAME[game].capacity)throw Error('Invalid game');seed=(Number(seed)>>>0)||1;let s={game,online,seed,rng:seed,elapsed:0,duration:['merge','blocks'].includes(game)&&!online?null:game==='kitchen'&&people.length===1?600:GAME[game].duration,finished:false,result:'',team:0,players:people.map((p,i)=>player(p.id,p.name,seed,i))};
 if(['merge','blocks'].includes(game)){s.mode=!online&&options.mode==='daily'?'daily':'free'}
 if(game==='merge')s.players.forEach(p=>{p.board=Array(16).fill(0);p.moves=0;p.gardenOrder=shuffle(Array.from({length:15},(_,i)=>i),{rng:(seed^0x85ebca6b)>>>0||1});p.gardenSeen=[];p.gardenAsked=[];p.slide=null;spawnTile(p);spawnTile(p)});
 if(game==='blocks')s.players.forEach(p=>{p.board=Array(64).fill(0);p.moves=0;p.blockAsked=[];p.blockFx=null;refill(p)});
 if(game==='platform'){s.level=online?0:clamp(Math.trunc(options.stage)||0,0,LEVELS.length-1);resetPlatform(s)}
 if(game==='race'){s.track=Number.isInteger(options.track)?clamp(options.track,0,TRACKS.length-1):seed%TRACKS.length;s.obstacles=[];s.length=raceTrack(s).length;for(let d=95;d<s.length-60;d+=85+int(s,55))s.obstacles.push({d,lane:int(s,3)-1,kind:int(s,3)});s.pickups=[];for(let d=140;d<s.length-50;d+=125){let lane=int(s,3)-1;const occupied=s.obstacles.find(o=>Math.abs(o.d-d)<22&&o.lane===lane);if(occupied)lane=lane===1?-1:lane+1;s.pickups.push({d,lane})}s.players.forEach((p,i)=>{p.dist=0;p.lane=(i-(people.length-1)/2)*.45;p.speed=20;p.boost=0;p.steer=0;p.hits=[];p.coins=[];p.checkpoint=0;p.finishTime=0})}
 if(game==='kitchen'){s.orders=0;s.orderTarget=RECIPES.length;s.orderAge=0;s.served=0;setOrder(s);s.players.forEach((p,i)=>{p.x=285+i*44;p.y=268;p.carry=null;p.busy=0})}
 if(game==='treasure'){s.map=Number.isInteger(options.map)?clamp(options.map,0,TREASURE_MAPS.length-1):seed%TREASURE_MAPS.length;s.clues=shuffle([0,1,2,3,4,5,6],s).slice(0,5);s.keys=s.clues.map(v=>shuffle([0,1,2,3,4,5,6].filter(i=>i!==v),s)[0]);s.found=0;s.hasKey=false;s.relics=[[164,260],[551,272],[360,185],[360,395]].map(([x,y])=>({x,y,taken:false}));s.players.forEach((p,i)=>{p.x=320+i*28;p.y=310})}
 return s}
function rectHit(x,y,r,b){return x+r>b[0]&&x-r<b[0]+b[2]&&y+r>b[1]&&y-r<b[1]+b[3]}
function moveTop(p,dt,walls=[]){let x=Number(p.input.x)||0,y=Number(p.input.y)||0,n=Math.max(1,Math.hypot(x,y)),speed=170;let nx=clamp(p.x+x/n*speed*dt,28,692),ny=clamp(p.y+y/n*speed*dt,30,510);if(!walls.some(b=>rectHit(nx,p.y,13,b)))p.x=nx;if(!walls.some(b=>rectHit(p.x,ny,13,b)))p.y=ny}
function platformGateOpen(s,g){return (g.latch!==undefined&&s.switches[g.latch])||g.needs.every(i=>s.switches[i])}
function platformFerry(s){const f=LEVELS[s.level].ferry;if(!f||!s.switches[f.control])return null;return {x:s.ferryX??f.from,y:f.y,w:f.w}}
function platformSurfaces(s){const l=LEVELS[s.level],v=[...l.floor.map(([a,b])=>[a,436,b-a]),...l.platforms];if(s.switches[0]){if(l.bridge)v.push(l.bridge);if(l.extra)v.push(...l.extra)}const f=platformFerry(s);if(f)v.push([f.x,f.y,f.w,'ferry']);return v}
function platformOwned(s,p,q){return s.players.length===1||p.index===q.role}
function platformNear(s,p){const l=LEVELS[s.level];let best=-1,dist=Infinity;l.switches.forEach((q,i)=>{let d=Math.hypot(p.x-q.x,p.y-q.y);if(d<dist){best=i;dist=d}});return dist<53?best:-1}
function platformGoal(s,p){
 const l=LEVELS[s.level];if(s.switches.every(Boolean))return s.players.length>1?['Reach the exit together.','İkiniz de çıkışa ulaşın.']:['Reach the exit.','Çıkışa ulaş.'];
 const first=l.switches.findIndex((_,i)=>!s.switches[i]);
 const pair=l.pairs?.find(a=>a.includes(first));
 if(pair){const i=pair.find(i=>platformOwned(s,p,l.switches[i])&&!s.switches[i])??first,q=l.switches[i];return [q.en,s.players.length>1?'İkiniz de kendi mührünüzde bekleyin.':'Mührün üzerinde Kullan tuşuna bas.']}
 const plate=l.switches[0].kind==='plate'&&!s.switches[1];
 if(plate){const q=l.switches[0];if(platformOwned(s,p,q))return [q.en,s.players.length===1?'Plakada Kullan tuşuna bas.':s.switches[0]?'Arkadaşın kolu çekene kadar bekle.':q.tr];return s.switches[0]? [l.switches[1].en,l.switches[1].tr]:['Wait for your friend.','Arkadaşının plakaya çıkmasını bekle.']}
 const q=l.switches[first];if(platformOwned(s,p,q))return [q.en,q.tr];return ['Help your friend.','Arkadaşının mekanizmasını açmasını bekle.']
}
function platformTrigger(s,p,i){if(s.switches[i])return;const q=LEVELS[s.level].switches[i];s.switches[i]=true;s.team+=10;p.words++;p.score+=10;p.checkpointX=q.x;p.checkpointY=q.y;feedback(p,q.en+' — '+q.tr);offer(p,'platform')}
function platformMechanisms(s,dt){
 const l=LEVELS[s.level];
 const occupants=l.switches.map(q=>s.players.find(p=>platformOwned(s,p,q)&&p.grounded&&Math.abs(p.x-q.x)<21&&Math.abs(p.y-q.y)<9));
 s.padReady=occupants.map(Boolean);
 if(l.switches[0].kind==='plate'&&s.players.length>1){if(s.switches[1])s.switches[0]=true;else s.switches[0]=!!occupants[0]}
 for(const pair of l.pairs||[]){if(s.players.length===1||pair.every(i=>s.switches[i]))continue;const allowed=pair[0]===0||s.switches.slice(0,pair[0]).every(Boolean);s.syncHold=allowed&&pair.every(i=>occupants[i])?Math.min(.55,s.syncHold+dt):0;if(s.syncHold>=.52){pair.forEach(i=>platformTrigger(s,occupants[i],i));s.syncHold=.55}}
}
function platformTick(s,p,dt,prediction=false){
 const l=LEVELS[s.level],oldY=p.y,oldX=p.x,wasGrounded=p.grounded,accel=wasGrounded?24:15;
 if(!prediction&&p.riding&&wasGrounded&&s.ferryDelta)p.x+=s.ferryDelta;
 const input=clamp(p.input.x||0,-1,1);p.vx+=(input*226-p.vx)*(1-Math.exp(-dt*(Math.abs(input)>.05?accel:wasGrounded?25:9)));if(Math.abs(p.vx)<.5)p.vx=0;if(Math.abs(input)>.1)p.face=input>0?1:-1;
 p.x=clamp(p.x+p.vx*dt,14,746);
 for(const g of l.gates)if(!platformGateOpen(s,g)){if(oldX<=g.x&&p.x>g.x-14){p.x=g.x-14;p.vx=0}else if(oldX>g.x&&p.x<g.x+14){p.x=g.x+14;p.vx=0}}
 p.coyote=wasGrounded?.105:Math.max(0,(p.coyote||0)-dt);
 if(p.jumpQueued||p.input.jump&&!p.jumpHeld)p.jumpBuffer=.14;else p.jumpBuffer=Math.max(0,(p.jumpBuffer||0)-dt);
 if(p.jumpBuffer>0&&(p.coyote>0||p.jumps<2)){const first=p.coyote>0;p.vy=first?-490:-407;p.jumps=first?1:2;p.grounded=false;p.coyote=0;p.jumpBuffer=0;p.riding=false;p.jumpFx=(p.jumpFx||0)+1}
 if(p.jumpHeld&&!p.input.jump&&p.vy<-230)p.vy*=.72;
 p.jumpQueued=false;p.jumpHeld=p.input.jump;p.vy+=925*dt;p.y+=p.vy*dt;p.grounded=false;p.riding=false;
 if(p.vy>=0){const hit=platformSurfaces(s).filter(([x,y,w])=>p.x+8>x&&p.x-8<x+w&&oldY<=y+2&&p.y>=y).sort((a,b)=>a[1]-b[1])[0];if(hit){p.y=hit[1];p.vy=0;p.grounded=true;p.riding=hit[3]==='ferry';p.jumps=0;p.coyote=.105;if(!wasGrounded){p.landFx=(p.landFx||0)+1;p.landAge=.22}}}
 p.landAge=Math.max(0,(p.landAge||0)-dt);p.stride=(p.stride||0)+(p.grounded?Math.abs(p.x-oldX)*.125:0);
 if(p.y>510){p.x=p.checkpointX??46+p.index*24;p.y=p.checkpointY??436;p.vy=0;p.vx=0;p.jumps=0;p.jumpBuffer=0;p.grounded=true;p.riding=false;p.respawnFx=(p.respawnFx||0)+1;feedback(p,'Try again — yeniden dene!')}
 if(!prediction)s.gems.forEach(g=>{if(!g.taken&&Math.hypot(p.x-g.x,p.y-17-g.y)<28){g.taken=true;p.score+=5;offer(p,'platform')}});
}
function platformAction(s,p){
 const l=LEVELS[s.level],i=platformNear(s,p);if(i<0){feedback(p,'Mekanizmaya yaklaş');return}
 const q=l.switches[i];if(!platformOwned(s,p,q)){feedback(p,'Partner’s turn — arkadaşının görevi');return}
 if(s.switches[i]){feedback(p,'Already open — zaten açık');return}
 if(i>0&&!s.switches.slice(0,i).every(Boolean)&&!l.pairs?.some(pair=>pair.includes(i)&&pair[0]===0)){feedback(p,'Wait for your friend — arkadaşını bekle');return}
 if(q.kind==='plate'||q.kind==='sync'){if(!p.grounded||Math.abs(p.x-q.x)>21||Math.abs(p.y-q.y)>9){feedback(p,'Stand on it — üzerine çık');return}if(s.players.length>1){feedback(p,q.kind==='plate'?'Hold — üzerinde bekle':'Together — birlikte bekleyin');return}}
 platformTrigger(s,p,i)
}
function platformBeginTick(s,dt){
 const l=LEVELS[s.level];s.ferryDelta=0;if(l.ferry&&s.switches[l.ferry.control]){const f=l.ferry,old=s.ferryX??f.from;s.ferryAge=(s.ferryAge||0)+dt;const phase=(s.ferryAge%7)/7;s.ferryX=f.from+(f.to-f.from)*(.5-.5*Math.cos(phase*2*Math.PI));s.ferryDelta=s.ferryX-old}
 platformMechanisms(s,dt)
}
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
 if(p.carry.item!==item||p.carry.method&&p.carry.method!==task.method&&!(task.prep&&p.carry.method==='chop'))return ['Return the '+p.carry.item+'.','Malzemeyi kasasına geri koy',p.carry.item];
 const next=task.prep&&!p.carry.method?'chop':task.prep&&p.carry.method==='chop'?'cook':!p.carry.method?task.method:null;
 if(next)return [(next==='cook'?'Cook':'Chop')+' the '+item+'.',tr+(item==='carrot'?'u':item==='onion'?'ı':'i')+(next==='cook'?' pişir':' doğra'),next];
 if(task.plate&&!p.carry.plated)return ['Put it on the plate.','Tabağa koy','plate'];
 return ['Serve the '+item+'.','Tabağı servis et','serve']
}
function kitchenWalk(p,dt){topWalk(p,dt,KITCHEN_WALLS)}
function topWalk(p,dt,walls){
 const k=1-Math.exp(-dt*19),n=Math.max(1,Math.hypot(p.input.x,p.input.y));
 p.vx+=(p.input.x/n-p.vx)*k;p.vy+=(p.input.y/n-p.vy)*k;
 const oldX=p.x,oldY=p.y,raw=p.input;p.input={x:p.vx,y:p.vy};moveTop(p,dt,walls);p.input=raw;
 const dx=p.x-oldX,dy=p.y-oldY,d=Math.hypot(dx,dy);
 p.walking=d>.08;p.stride=(p.stride||0)+d*.145;
 if(p.walking){p.faceX=dx/d;p.faceY=dy/d}
}
function kitchenAction(s,p){if(p.busy>0)return;let q=kitchenNear(p);if(q.d>88){feedback(p,'Bir istasyona yaklaş');return}
 if(['tomato','potato','onion','carrot'].includes(q.kind)){if(p.carry?.item===q.kind){p.carry=null;feedback(p,'Returned — geri koydun');return}p.carry={item:q.kind,method:''};feedback(p,q.name);return}
 if(q.kind==='counter'){if(p.carry&&!s.counter){s.counter=p.carry;p.carry=null;feedback(p,'Arkadaşına bıraktın')}else if(!p.carry&&s.counter){p.carry=s.counter;s.counter=null;feedback(p,'Malzemeyi aldın')}else feedback(p,'Tezgâh dolu veya boş');return}
 if(!p.carry){feedback(p,'Önce bir malzeme al');return}
 const task=s.order.find(t=>!t.done&&t.item===p.carry.item);
 if(q.kind==='plate'){if(!p.carry.method||task?.method!==p.carry.method){feedback(p,'Finish preparing — önce hazırla');return}if(p.carry.plated){feedback(p,'Already plated — tabakta');return}p.carry.plated=true;feedback(p,'Plated — tabağa kondu');return}
 if(q.kind==='chop'||q.kind==='cook'){const acceptable=task&&(task.prep?(!p.carry.method&&q.kind==='chop'||p.carry.method==='chop'&&q.kind==='cook'):!p.carry.method&&q.kind===task.method);if(!acceptable){feedback(p,'Check the order — siparişi kontrol et');return}p.busy=q.kind==='cook'?2:.9;p.preparing=q.kind;feedback(p,q.name+' '+p.carry.item);return}
 let t=s.order.find(t=>!t.done&&t.item===p.carry.item&&t.method===p.carry.method&&(!t.plate||p.carry.plated));if(!t){feedback(p,'Siparişteki malzeme ve işlemi kontrol et');return}t.done=true;s.served++;p.score+=10;p.words++;p.carry=null;s.team+=10;feedback(p,'Served! — Servis edildi');if(s.order.every(t=>t.done)){s.orders++;s.team+=10+Math.max(0,Math.floor((55-s.orderAge)/5));offer(p,'kitchen');if(s.orders>=s.orderTarget)finish(s,'Mutfak tamamlandı!');else setOrder(s)}
}
function treasureAction(s,p){
 if(s.found>=s.clues.length)return;
 const landmarks=treasureLandmarks(s),find=!s.hasKey,i=find?s.keys[s.found]:s.clues[s.found],q=landmarks[i],role=treasureRoles(s)[find?'finder':'opener'];
 if(p.id!==role.id){feedback(p,role.name+' · '+(find?'Find the key — anahtarı arıyor':'Open the chest — sandığı açacak'));return}
 if(Math.hypot(q.x-p.x,q.y-p.y)>58){feedback(p,'Look near the '+q.name.toLowerCase()+' — '+q.tr+' yakınında ara');return}
 if(find){s.hasKey=true;s.team+=5;p.score+=5;p.words++;offer(p,'treasure');feedback(p,'Key found! — Anahtar bulundu');return}
 s.hasKey=false;s.found++;s.team+=20;p.score+=20;p.words++;offer(p,'treasure');feedback(p,'Treasure found! — Sandık açıldı');if(s.found===s.clues.length)finish(s,'Tüm hazineler bulundu!')
}
function finish(s,result){if(!s.finished){s.finished=true;s.result=result;}}
function quizAnswer(s,p,a){if(!p.quiz||a.seq!==p.quiz.seq||!Number.isInteger(a.choice)||a.choice<0||a.choice>2)return false;let ok=a.choice===p.quiz.answer;p.lastQuizResult={seq:p.quiz.seq,en:p.quiz.en,tr:p.quiz.tr,reverse:p.quiz.reverse,ok};feedback(p,(ok?'Doğru! ':'Doğru cevap: ')+p.quiz.meaning);p.quiz=null;if(ok){p.words++;p.score+=5;if(s.game==='race')p.boost=Math.max(p.boost,4);if(['merge','blocks'].includes(s.game))p.power=Math.min(3,p.power+1);}if(!p.power&&((s.game==='merge'&&!mergePossible(p.board))||(s.game==='blocks'&&!blockPossible(p))))p.done=true;return true}
function action(s,id,a){if(!s||s.finished||!a||typeof a!=='object')return false;const p=s.players.find(p=>p.id===id);if(!p)return false;
 if(a.type==='input'){if(s.game==='platform'&&Number.isSafeInteger(a.seq)){if(a.seq<=(p.inputSeq||0))return true;p.inputSeq=a.seq}if(a.jump===true&&!p.input.jump||s.game==='platform'&&Number.isSafeInteger(a.jumpSerial)&&a.jumpSerial>(p.jumpSerial||0))p.jumpQueued=true;if(s.game==='platform'&&Number.isSafeInteger(a.jumpSerial))p.jumpSerial=Math.max(p.jumpSerial||0,a.jumpSerial);p.input={x:clamp(Number(a.x)||0,-1,1),y:clamp(Number(a.y)||0,-1,1),jump:a.jump===true};return true}
 if(a.type==='quiz')return quizAnswer(s,p,a);
 if(a.type==='power'&&p.power>0&&['merge','blocks'].includes(s.game)){p.power--;p.done=false;if(s.game==='merge'){let n=p.board.findIndex(v=>v===Math.min(...p.board.filter(Boolean)));if(n>=0)p.board[n]=0;p.slide=null;}else{let i=p.board.findIndex(Boolean);if(i>=0){let row=i>>3;p.blockFx={seq:(p.blockFx?.seq||0)+1,placed:[],clear:p.board.flatMap((v,j)=>v&&(j>>3)===row?[{i:j,v}]:[])};p.board.fill(0,row*8,row*8+8);}else refill(p);}feedback(p,'Power-up!');return true}
 if(p.done)return false;
 if(s.game==='merge'&&a.type==='move')return mergeMove(p,a.dir);
 if(s.game==='blocks'){if(a.type==='select'&&Number.isInteger(a.slot)&&p.pieces[a.slot]){p.selected=a.slot;return true}if(a.type==='rotate'&&p.pieces[p.selected]){p.pieces[p.selected]=rotated(p.pieces[p.selected]);return true}if(a.type==='place')return place(p,a.x,a.y,a.slot)}
 if(a.type==='interact'){if(s.game==='platform')platformAction(s,p);else if(s.game==='kitchen')kitchenAction(s,p);else if(s.game==='treasure')treasureAction(s,p);else return false;return true}
 return false}
function tick(s,dt){if(!s||s.finished||!Number.isFinite(dt)||dt<=0)return;dt=Math.min(.05,dt);s.elapsed+=dt;if(s.game==='platform')platformBeginTick(s,dt);if(s.game==='kitchen')s.orderAge+=dt;
 for(const p of s.players){if(p.feedbackTime>0)p.feedbackTime=Math.max(0,p.feedbackTime-dt);
 if(s.game==='platform')platformTick(s,p,dt);
 else if(s.game==='race')raceTick(s,p,dt);
 else if(s.game==='kitchen'){if(p.busy<=0)kitchenWalk(p,dt);else{p.walking=false;p.vx=p.vy=0}if(p.busy>0){p.busy=Math.max(0,p.busy-dt);if(p.busy<=0&&p.carry){p.carry.method=p.preparing;feedback(p,'Ready — hazır')}}}
 else if(s.game==='treasure'){topWalk(p,dt,treasureMap(s).walls);for(const r of s.relics||[])if(!r.taken&&Math.hypot(p.x-r.x,p.y-r.y)<23){r.taken=true;p.score+=5;s.team+=5;feedback(p,'Relic found! — Hatıra bulundu');offer(p,'treasure')}}}
 if(['merge','blocks'].includes(s.game))for(const p of s.players)advanceChallenge(s,p);
 if(s.game==='platform')platformMechanisms(s,0);
 if(s.game==='platform'&&s.switches.every(Boolean)&&s.players.every(p=>Math.abs(p.x-LEVELS[s.level].gate.x)<32&&p.y>390)){s.team+=20;s.level++;if(s.level>=LEVELS.length){s.level=LEVELS.length-1;finish(s,'Ormanın kapıları açıldı!')}else resetPlatform(s)}
 if(['blocks','merge','race'].includes(s.game)&&s.players.every(p=>p.done)){finish(s,s.game==='race'?'Yarış tamamlandı!':s.mode==='daily'&&s.players.every(p=>p.challenge===3)?'Günün görevi tamamlandı!':s.game==='merge'?'Bahçe tamamlandı!':'Bloklar tamamlandı!')}
 if(s.duration!==null&&s.elapsed>=s.duration)finish(s,'Süre doldu');
}
function ranked(s){return [...s.players].sort((a,b)=>s.game==='race'?((b.dist||0)-(a.dist||0))||((a.finishTime||9999)-(b.finishTime||9999)):(b.score-a.score))}
return{platformPredict:(s,p,dt)=>platformTick(s,p,dt,true),platformGateOpen,platformFerry,platformSurfaces,platformNear,platformGoal,platformOwned,kitchenNear,kitchenGoal,raceTrack,raceCurve,TRACKS,TREASURE_MAPS,treasureMap,treasureLandmarks,treasureRoles,treasureGoal,puzzleGoal,CHALLENGES,RECIPES,EXTRA_WORDS,ADVENTURE_WORDS,GAME,WORDS,BLOCK_WORDS,blockSize,blockDragTarget,PLANTS,GARDEN,planGardenMove,SHAPES,LEVELS,KITCHEN,LANDMARKS,WALLS,create,action,tick,ranked,copy,clamp,lineMerge,mergeMove,mergePossible,canPlace,place,blockPossible,rotated,finish};
});
