/* Real movement, no teleportation: navigate inflated obstacles on a grid, then drive actual joystick input. */
const E=require('./engine.js'),assert=require('node:assert/strict');
const people=[{id:'a',name:'A'},{id:'b',name:'B'},{id:'c',name:'C'},{id:'d',name:'D'}];
const tick=(s,n)=>{for(let i=0;i<n;i++)E.tick(s,.02)};
function move(s,p,goal,walls,reached){
 const grid=16,cols=44,rows=32,free=(x,y)=>x>=30&&x<=690&&y>=30&&y<=510&&!walls.some(([a,b,w,h])=>x+17>a&&x-17<a+w&&y+17>b&&y-17<b+h);
 const points=Array.from({length:cols*rows},(_,i)=>[30+i%cols*grid,30+Math.floor(i/cols)*grid]);let start=-1,dist=Infinity;
 for(let i=0;i<points.length;i++){const [x,y]=points[i],d=Math.hypot(p.x-x,p.y-y);if(d<dist&&free(x,y)){dist=d;start=i}}
 const prev=new Map([[start,-1]]),queue=[start];let end=-1;
 for(let q=0;q<queue.length;q++){let i=queue[q],[x,y]=points[i];if(reached(x,y)){end=i;break}for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){let c=i%cols+dx,r=Math.floor(i/cols)+dy;if(c<0||c>=cols||r<0||r>=rows)continue;const k=r*cols+c;if(!prev.has(k)&&free(...points[k])){prev.set(k,i);queue.push(k)}}}
 assert(end>=0,'no path to '+JSON.stringify(goal));const path=[];while(end!==-1){path.unshift(points[end]);end=prev.get(end)}
 // Collapse collinear grid segments for smooth walking.
 const route=path.filter((v,i)=>i===0||i===path.length-1||((v[0]-path[i-1][0])!==(path[i+1][0]-v[0])||(v[1]-path[i-1][1])!==(path[i+1][1]-v[1])));
 for(const [x,y] of route){let n=0;while(Math.hypot(x-p.x,y-p.y)>5&&n++<180&&!s.finished){let dx=x-p.x,dy=y-p.y,d=Math.hypot(dx,dy),f=Math.min(1,d/17);E.action(s,p.id,{type:'input',x:dx/d*f,y:dy/d*f});tick(s,1)}assert(n<180,'stuck while walking '+p.x+','+p.y+' -> '+x+','+y)}
 E.action(s,p.id,{type:'input',x:0,y:0});tick(s,8);assert(reached(p.x,p.y),'not within interaction range after movement');assert(!s.finished,'ran out of time before action');
}
for(const n of [1,2,4])for(let map=0;map<E.TREASURE_MAPS.length;map++){
 const s=E.create('treasure',people.slice(0,n),12912,n>1,{map}),walls=E.treasureMap(s).walls;
 while(!s.finished){const k=!s.hasKey,p=E.treasureRoles(s)[k?'finder':'opener'],goal=E.treasureLandmarks(s)[k?s.keys[s.found]:s.clues[s.found]];move(s,p,goal,walls,(x,y)=>Math.hypot(x-goal.x,y-goal.y)<46);E.action(s,p.id,{type:'interact'});if(p.quiz)E.action(s,p.id,{type:'quiz',seq:p.quiz.seq,choice:p.quiz.answer})}
 assert.equal(s.found,5);console.log('PASS real walking treasure',n+' players',E.treasureMap(s).name,Math.round(s.elapsed)+'s')
}
for(const n of [1,2,4]){
 const s=E.create('kitchen',people.slice(0,n),12912,n>1),walls=E.KITCHEN.map(q=>[q.x-49,q.y-34,98,68]);
 function station(p,kind){const goal=E.KITCHEN.find(q=>q.kind===kind);move(s,p,goal,walls,(x,y)=>Math.hypot(x-goal.x,y-goal.y)<75&&E.kitchenNear({x,y}).kind===kind);E.action(s,p.id,{type:'interact'});}
 while(!s.finished){let order=s.orders;for(const [i,t] of s.order.entries()){if(t.done)continue;const p=s.players[i%n];station(p,t.item);if(t.prep){station(p,'chop');tick(s,50)}station(p,t.method);tick(s,110);if(t.plate)station(p,'plate');station(p,'serve');assert(t.done,'serve failed');if(p.quiz)E.action(s,p.id,{type:'quiz',seq:p.quiz.seq,choice:p.quiz.answer})}assert(s.orders>order)}
 assert.equal(s.orders,s.orderTarget);console.log('PASS real walking kitchen',n+' players',Math.round(s.elapsed)+'s');
}
