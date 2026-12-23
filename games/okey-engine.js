/* Original, non-wagering Turkish 101 table. Physical tiles have unique IDs. */
(function(G){
'use strict';
const face=(t,j)=>t>=104?j:Math.floor(t/2),wild=(t,j)=>t<104&&face(t,j)===j, val=(t,j)=>face(t,j)%13+1;
function meld(g,j,pair=false){
 if(!Array.isArray(g)||new Set(g).size!==g.length||g.some(t=>!Number.isInteger(t)||t<0||t>105))return -1;
 const n=g.length,f=g.filter(t=>!wild(t,j)).map(t=>face(t,j));if(pair)return n===2&&(f.length<2||f[0]===f[1])?0:-1;if(n<3||n>13)return -1;
 let best=-1;if(n<=4&&new Set(f.map(x=>x%13)).size<=1&&new Set(f.map(x=>Math.floor(x/13))).size===f.length)best=n*(f.length?f[0]%13+1:13);
 if(new Set(f.map(x=>Math.floor(x/13))).size<=1&&new Set(f).size===f.length)for(let a=1;a<=14-n;a++){let b=a+n-1;if(f.every(x=>x%13+1>=a&&x%13+1<=b))best=Math.max(best,(a+b)*n/2)}
 return best;
}
function deal(rng=Math.random){let d=Array.from({length:104},(_,i)=>i);const shuffle=a=>{for(let i=a.length-1;i>0;i--){let j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};shuffle(d);let indicator=d.shift(),f=face(indicator),joker=Math.floor(f/13)*13+(f%13+1)%13;d=shuffle(d.concat(104,105));return {indicator,joker,turn:0,phase:'discard',opened:['','','',''],hands:[d.slice(0,22),d.slice(22,43),d.slice(43,64),d.slice(64,85)],stock:d.slice(85),discards:[[],[],[],[]],melds:[],taken:null,winner:null,scores:null,rev:0}}
function penalty(s,i,n=101){s.penalties ||= [0,0,0,0];s.penalties[i]+=n}
function finish(s,w){s.phase='finished';s.winner=w;let f=w<0?1:s.finishFactor||1;s.scores=s.hands.map((h,i)=>(i===w?-101*f:!s.opened[i]?202*f:h.reduce((n,t)=>n+(wild(t,s.joker)?0:val(t,s.joker)),0)*f*(s.opened[i]==='pair'?2:1)+101*h.filter(t=>wild(t,s.joker)).length)+(s.penalties?.[i]||0));return s}
function move(s,i,a,p={}){const fail=m=>{throw Error(m)};if(s.phase==='finished'||s.turn!==i)fail('Sıra sende değil');const h=s.hands[i],prev=(i+3)%4,opened=s.opened[i],j=s.joker;
 if(a==='draw'||a==='take'){if(s.phase!=='draw')fail('Önce taş at');if(a==='draw'){if(!s.stock.length)return finish(s,-1);h.push(s.stock.shift())}else{if(!s.discards[prev].length)fail('Alınacak taş yok');s.taken=s.discards[prev].pop();h.push(s.taken)}s.phase='discard'}
 else if(a==='return'){if(s.taken==null||s.phase!=='discard'||!h.includes(s.taken))fail('Taş iade edilemez');h.splice(h.indexOf(s.taken),1);s.discards[prev].push(s.taken);s.taken=null;s.phase='draw'}
 else if(a==='discard'){if(s.phase!=='discard'||!h.includes(p.tile))fail('Atılacak taşı seç');if(s.taken!=null)fail('Yandan aldığın taşı kullan veya geri ver');if(s.reclaimed!=null)fail('Yerden aldığın okeyi bu tur kullan');if(h.length>1&&(wild(p.tile,j)||s.melds.some(g=>g.mode==='normal'&&meld(g.tiles.concat(p.tile),j)>=0)))penalty(s,i);if(h.length===1){s.finishFactor=(wild(p.tile,j)?2:1)*(opened==='pair'||s.freshOpen?2:1);s.finishType=(s.freshOpen?'Elden':opened==='pair'?'Çiftten':'Normal')+(wild(p.tile,j)?' + okey':'')}h.splice(h.indexOf(p.tile),1);s.discards[i].push(p.tile);s.taken=null;s.turn=(i+1)%4;s.phase='draw';if(!h.length)finish(s,i);else{s.freshOpen=false;s.reclaimed=null}}
 else if(a==='reclaim'){let g=s.melds[p.index],t=p.tile,jt=p.joker;if(s.phase!=='discard'||!opened||s.reclaimed!=null||!g||!h.includes(t)||!g.tiles.includes(jt)||!wild(jt,j)||wild(t,j))fail('Geçersiz okey değişimi');let candidate=g.tiles.map(x=>x===jt?t:x);if(meld(candidate,j,g.mode==='pair')<0)fail('Bu taş okeyin yerine geçmez');let owner=g.jokerOwners?.[jt]??g.seat;if(owner!==i)penalty(s,owner);g.tiles=candidate;h[h.indexOf(t)]=jt;s.reclaimed=jt;if(s.taken===t)s.taken=null}
 else if(a==='open'||a==='extend'){if(s.phase!=='discard')fail('Önce taş çek');let mode=p.mode||'normal',groups=p.groups,old,firstopen=!opened&&mode==='normal'&&!s.opened.some(Boolean);
 if(a==='extend'){old=s.melds[p.index];if(!opened||!old||old.mode==='pair'||p.tiles?.length!==1||meld(old.tiles.concat(p.tiles),j)<0)fail('Taş bu pere uymuyor');groups=[p.tiles]}
 else {if(!groups?.length||!['normal','pair'].includes(mode))fail('Per seç');let scores=groups.map(g=>meld(g,j,mode==='pair'));if(scores.some(n=>n<0))fail('Geçersiz per');if(!opened&&(mode==='normal'?scores.reduce((x,y)=>x+y,0)<101:groups.length<5)&&!(firstopen&&groups.flat().length===h.length-1))fail('101 puan veya beş çift gerekiyor');if(opened&&opened!==mode)fail('Açma türü değiştirilemez')}
 const ids=groups.flat();if(new Set(ids).size!==ids.length||ids.some(t=>!h.includes(t))||ids.length>=h.length)fail('Bir taş atmak için kalmalı');if(!opened&&s.taken!=null&&!ids.includes(s.taken))fail('Yandan alınan taşı açtığın perde kullan');
 if(ids.includes(s.taken))s.taken=null;if(ids.includes(s.reclaimed))s.reclaimed=null;if(a==='open'&&firstopen)s.freshOpen=true;
 for(const t of ids)h.splice(h.indexOf(t),1);if(old){old.tiles.push(...ids);for(const t of ids)if(wild(t,j)){old.jokerOwners ||= {};old.jokerOwners[t]=i}}else {s.melds.push(...groups.map(tiles=>({seat:i,mode,tiles:[...tiles]})));s.opened[i]=mode}}
 else fail('Geçersiz hamle');s.rev++;return s;
}
function suggest(h,j,pair=false){const left=[...h],out=[];while(left.length>= (pair?2:3)){let candidates=[];if(pair){for(let i=0;i<left.length;i++)for(let k=i+1;k<left.length;k++){let g=[left[i],left[k]];if(meld(g,j,true)===0)candidates.push(g)}}else{
 const get=f=>left.find(t=>!wild(t,j)&&face(t,j)===f);
 const jok=left.filter(t=>wild(t,j));
 for(let n=0;n<13;n++){let g=[0,1,2,3].map(c=>get(c*13+n)).filter(t=>t!=null);if(g.length>=3)candidates.push(g);else if(g.length>=2&&jok.length)candidates.push(g.concat(jok[0]))}
 for(let c=0;c<4;c++)for(let a=0;a<11;a++)for(let b=a+2;b<13;b++){let g=[],miss=0;for(let k=a;k<=b;k++){let t=get(c*13+k);if(t==null){t=jok[miss++];if(t==null)break}g.push(t)}if(g.length===b-a+1)candidates.push(g)}
 }candidates=candidates.filter(g=>g.length<left.length&&meld(g,j,pair)>=0).sort((a,b)=>pair?0:meld(b,j)-meld(a,j));if(!candidates.length)break;let g=candidates[0];out.push(g);for(let t of g)left.splice(left.indexOf(t),1)}return out}
function bot(s){let i=s.turn,j=s.joker,h=s.hands[i];const points=g=>g.reduce((a,x)=>a+Math.max(0,meld(x,j)),0);
 if(s.phase==='draw'){let t=s.discards[(i+3)%4].at(-1),g=t==null?[]:suggest(h.concat(t),j,s.opened[i]==='pair');let can=t!=null&&g.flat().includes(t)&&(s.opened[i]||points(g)>=101||g.flat().length===h.length);if(can)move(s,i,'take');else move(s,i,'draw')}
 if(s.phase==='finished')return;
 let normal=suggest(h,j),pairs=suggest(h,j,true),mode=s.opened[i]||((points(normal)<101&&pairs.length>=5)?'pair':'normal'),groups=mode==='pair'?pairs:normal;
 try{if(groups.length)move(s,i,'open',{groups,mode})}catch{}
 if(s.opened[i])for(let k=0;k<s.melds.length;k++){for(let t of [...h]){if(h.length<2)break;try{move(s,i,'extend',{index:k,tiles:[t]})}catch{}}}
 if(s.taken!=null){move(s,i,'return');move(s,i,'draw');if(s.phase==='finished')return}
 const keep=new Set(suggest(h,j).flat()),danger=t=>s.melds.some(g=>g.mode==='normal'&&meld(g.tiles.concat(t),j)>=0),potential=t=>h.filter(x=>x!==t&&!wild(x,j)&&(val(x,j)===val(t,j)||Math.floor(face(x,j)/13)===Math.floor(face(t,j)/13)&&Math.abs(val(x,j)-val(t,j))<=2)).length;
 const options=[...h].sort((a,b)=>Number(wild(a,j)||danger(a))-Number(wild(b,j)||danger(b))||Number(keep.has(a))-Number(keep.has(b))||potential(a)-potential(b)||val(b,j)-val(a,j));move(s,i,'discard',{tile:options[0]})}
function view(s,i){const {hands,stock,...rest}=s;return {...rest,hand:hands[i],counts:hands.map(x=>x.length),stockCount:stock.length,taken:s.turn===i?s.taken:null,reclaimed:s.turn===i?s.reclaimed:null}}
const API={face,wild,val,meld,deal,move,bot,suggest,view};G.VTOkey=API;if(typeof module!=='undefined')module.exports=API;
})(typeof window!=='undefined'?window:globalThis);
