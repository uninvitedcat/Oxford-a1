/* A physical two-row rack: 14 positions per row, empty positions are deliberate. */
(function(G){
const N=28;
function sync(slots,hand,groups=[],preferred=null){
 const present=new Set(hand),staged=new Set(groups.flat()),out=Array.from({length:N},(_,i)=>present.has(slots[i])&&!staged.has(slots[i])?slots[i]:null);
 const seen=new Set(out.filter(t=>t!==null));
 for(const t of hand)if(!seen.has(t)&&!staged.has(t)){let i=preferred!==null&&out[preferred]===null?preferred:out.indexOf(null);if(i>=0){out[i]=t;seen.add(t);preferred=null}}
 return out;
}
function move(slots,t,index){const out=slots.slice();if(index<0||index>=N)return out;const old=out.indexOf(t);if(old===index)return out;if(old>=0){out[old]=out[index];out[index]=t}else{if(out[index]!==null){let free=out.indexOf(null);if(free<0)return out;out[free]=out[index]}out[index]=t}return out}
function groupAt(slots,t,engine,j){const i=slots.indexOf(t);if(i<0)return[t];let l=i,r=i,start=Math.floor(i/14)*14,end=start+13;while(l>start&&slots[l-1]!==null)l--;while(r<end&&slots[r+1]!==null)r++;if(r-l>=1){let g=slots.slice(l,r+1);if(engine.meld(g,j)>=0||engine.meld(g,j,true)>=0)return g}return[t]}
function remove(groups,ids){const set=new Set(ids);return groups.map(g=>g.filter(t=>!set.has(t))).filter(g=>g.length)}
function stage(groups,ids,index=null,before=null){const old=groups[index],out=groups.map(g=>g.filter(t=>!ids.includes(t)));if(index!==null&&old){const row=out[index],at=before===null?row.length:row.indexOf(before);row.splice(at<0?row.length:at,0,...ids)}else out.push(ids.slice());return out.filter(g=>g.length)}
function readiness(groups,s,seat,E){const own=s.turn===seat&&s.phase==='discard';const norm=groups.map(g=>E.meld(g,s.joker)),pairs=groups.every(g=>E.meld(g,s.joker,true)>=0),normal=norm.every(v=>v>=0),score=norm.reduce((a,v)=>a+Math.max(0,v),0),opened=s.opened[seat],mode=opened|| (normal?'normal':pairs?'pair':'normal'),valid=mode==='pair'?pairs:normal,threshold=opened|| (mode==='pair'?groups.length>=5:score>=101||!s.opened.some(Boolean)&&groups.flat().length===s.hand.length-1),taken=s.taken==null||opened||groups.flat().includes(s.taken);return {score,mode,valid,ready:!!(own&&groups.length&&valid&&threshold&&taken&&groups.flat().length<s.hand.length),label:mode==='pair'?groups.length+' / 5 çift':score+' / 101'}}
function rackScore(slots,E,j){let score=0,pairs=0,valid=[];for(let row=0;row<2;row++){let g=[];const flush=()=>{if(g.length){let v=E.meld(g,j);if(v>=0){score+=v;valid.push(...g)}else if(E.meld(g,j,true)>=0){pairs++;valid.push(...g)}g=[]}};for(let i=row*14;i<(row+1)*14;i++){if(slots[i]==null)flush();else g.push(slots[i])}flush()}return {score,pairs,valid}}
function rackGroups(slots,E,j,pair=false){let out=[];for(let row=0;row<2;row++){let g=[];const flush=()=>{if(g.length&&E.meld(g,j,pair)>=0)out.push(g);g=[]};for(let i=row*14;i<(row+1)*14;i++){if(slots[i]==null)flush();else g.push(slots[i])}flush()}return out}
const api={N,sync,move,groupAt,remove,stage,readiness,rackScore,rackGroups};G.VTOkeyRack=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
