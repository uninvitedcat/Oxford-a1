/* Original canvas art for the VocabTree games. No third-party game assets. */
(function(root){
'use strict';
const E=root.VTGameEngine,P=['#8da982','#d0a06d','#7c9eac','#c98272','#b6a4c5'],ink='#294537',cream='#f7efdc',paper='#e8dfcb',stone='#acb6a3';
const atlas=typeof Image==='function'?new Image():null,sprites=typeof Image==='function'?new Image():null;
const gardenAtlas=typeof Image==='function'?new Image():null;
const base=root.document?.currentScript?.src||'';
if(atlas){atlas.src=new URL('worlds.webp',base).href;sprites.src=new URL('sprites.webp',base).href;gardenAtlas.src=new URL('garden.webp',base).href}
function ready(img){return img?.complete&&img.naturalWidth>0}
function world(c,i,w,h){if(!ready(atlas))return false;let a=atlas.naturalWidth/2,b=atlas.naturalHeight/3;c.drawImage(atlas,(i%2)*a+1,Math.floor(i/2)*b+1,a-2,b-2,0,0,w,h);return true}
function sprite(c,i,x,y,w,h){if(!ready(sprites))return false;let a=sprites.naturalWidth/4,b=sprites.naturalHeight/4;c.drawImage(sprites,(i%4)*a+2,Math.floor(i/4)*b+2,a-4,b-4,x,y,w,h);return true}
function bevel(c,x,y,w,h,color,depth=7){rr(c,x,y+depth,w,h,9,'#151f1bd9');rr(c,x,y,w,h,9,gradient(c,x,y,w,h,'#ffffff37','#00000035'));rr(c,x+1,y+1,w-2,h-2,8,color,'#ffffff45');rr(c,x+4,y+4,w-8,5,3,'#ffffff4a');line(c,x+9,y+h-5,x+w-9,y+h-5,'#0000005a',2)}
const carColors=['#E89378','#8FD0CC','#E8C16C','#BAA2DF'];
function rr(c,x,y,w,h,r=12,fill='#fff',stroke){r=Math.min(r,w/2,h/2);c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=1.5;c.stroke()}}
function circle(c,x,y,r,fill,stroke){c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=1.5;c.stroke()}}
function ellipse(c,x,y,a,b,fill,angle=0){c.beginPath();c.ellipse(x,y,a,b,angle,0,Math.PI*2);c.fillStyle=fill;c.fill()}
function line(c,x,y,a,b,color,width=2){c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.stroke()}
function text(c,str,x,y,color=ink,size=16,align='center',weight=600){c.fillStyle=color;c.font=weight+' '+size+'px "Plus Jakarta Sans", system-ui, sans-serif';c.textAlign=align;c.textBaseline='middle';c.fillText(String(str),x,y)}
function gradient(c,x,y,w,h,a,b){let g=c.createLinearGradient(x,y,x+w*.25,y+h);g.addColorStop(0,a);g.addColorStop(1,b);return g}
function leaf(c,x,y,w,h,color,angle=0){c.save();c.translate(x,y);c.rotate(angle);c.beginPath();c.moveTo(-w/2,0);c.quadraticCurveTo(0,-h,w/2,0);c.quadraticCurveTo(0,h,-w/2,0);c.fillStyle=color;c.fill();line(c,-w*.35,0,w*.35,0,'#ffffff40',.8);c.restore()}
function tree(c,x,y,h,shade='#617e63',snow=false){const trunk=h*.09;rr(c,x-trunk/2,y-h*.48,trunk,h*.49,3,'#8d7053');const layers=[.81,.64,.47];layers.forEach((v,i)=>{const cy=y-h*v,w=h*(.28+i*.08);c.beginPath();c.moveTo(x,cy-h*.27);c.quadraticCurveTo(x+w*.45,cy-h*.04,x+w,cy+h*.14);c.quadraticCurveTo(x,cy+h*.25,x-w,cy+h*.14);c.quadraticCurveTo(x-w*.42,cy-h*.08,x,cy-h*.27);c.fillStyle=shade;c.fill();if(snow){c.beginPath();c.moveTo(x,cy-h*.27);c.quadraticCurveTo(x+w*.35,cy-h*.08,x+w*.52,cy+.04*h);c.quadraticCurveTo(x+w*.12,cy+.01*h,x,cy+.06*h);c.quadraticCurveTo(x-w*.22,cy-.03*h,x-w*.5,cy+.03*h);c.quadraticCurveTo(x-w*.2,cy-h*.12,x,cy-h*.27);c.fillStyle='#eff1e4';c.fill()}})}
function forest(c,w,h,t=0){c.fillStyle=gradient(c,0,0,w,h,'#e9dfc6','#bacfba');c.fillRect(0,0,w,h);circle(c,w*.77,h*.17,h*.075,'#f6ebcc');for(let l=0;l<3;l++){let base=h*(.61+l*.145);c.beginPath();c.moveTo(0,h);c.lineTo(0,base);for(let x=0;x<=w;x+=30)c.lineTo(x,base+Math.sin(x*.012+l*2.2)*h*.047+Math.cos(x*.019+l)*h*.028);c.lineTo(w,h);c.closePath();c.fillStyle=['#b4c0ab','#91ad96','#78977f'][l];c.fill();for(let i=0;i<9;i++){let x=(i*137+l*53)%w;tree(c,x,base+32,55+l*29,['#8fa893','#789a80','#658b71'][l],l===2&&root.document?.documentElement.classList.contains('winterfest'))}}}
function plant(c,x,y,r,n){if(sprite(c,8+Math.min(3,n-1),x-r*1.18,y-r*1.2,r*2.36,r*2.36)){if(n>=5){c.fillStyle='#e5d2a0';c.font='700 14px system-ui';c.textAlign='center';c.fillText('✦',x+r*.8,y-r*.75)}return}const color=['#95795e','#aebc83','#72946c','#87a076','#d49881','#6c9c79','#5d8769','#71917b','#426952','#547a59'][Math.min(n,9)]||'#6b9170';
 if(n===1){ellipse(c,x,y,r*.5,r*.31,'#a98458',-.55);ellipse(c,x-r*.12,y-r*.06,r*.36,r*.15,'#c5a879',-.55);return}
 line(c,x,y+r*.52,x,y-r*.43,'#795d45',Math.max(2,r*.08));if(n===4){for(let i=0;i<5;i++){let a=i*Math.PI*2/5;ellipse(c,x+Math.cos(a)*r*.25,y-r*.2+Math.sin(a)*r*.25,r*.21,r*.14,'#d99b87',a)}circle(c,x,y-r*.2,r*.13,'#e7bd6c')}else if(n<6){leaf(c,x-r*.22,y-r*.02,r*.62,r*.25,color,.62);leaf(c,x+r*.24,y-r*.22,r*.69,r*.29,color,-.55);if(n>2)leaf(c,x,y-r*.4,r*.57,r*.23,'#a0b78d',-1.15)}
 else{ellipse(c,x-r*.27,y-r*.12,r*.49,r*.44,color);ellipse(c,x+r*.27,y-r*.18,r*.48,r*.45,color);ellipse(c,x,y-r*.48,r*.5,r*.38,'#809f76');if(n>7){ellipse(c,x-r*.45,y-r*.35,r*.26,r*.25,'#a6b58b');ellipse(c,x+r*.42,y-r*.4,r*.28,r*.26,'#8caa82')}}
 ellipse(c,x,y+r*.53,r*.44,r*.08,'#7c684642');
}
function avatar(c,x,y,color,index,walking=false,t=0,scale=1){c.save();c.translate(x,y);c.scale(scale,scale);if(ready(sprites)){ellipse(c,0,1,18,7,'#0d1a1688');let step=walking?Math.sin(t*15)*2:0;sprite(c,4+Math.max(0,index)%4,-24,-49+step,48,52);if(index>=0){circle(c,15,-44,8,color);text(c,index+1,15,-44,'#10231c',10,'center',900)}c.restore();return}ellipse(c,0,2,15,5,'#1f35294a');let step=walking?Math.sin(t*13)*3:0;rr(c,-10,-8,7,10+step,4,'#605b4c');rr(c,3,-8,7,10-step,4,'#605b4c');rr(c,-15,-29,30,27,11,color);circle(c,0,-31,14,'#ead8b7');rr(c,-14,-43,28,10,5,color);leaf(c,4,-44,16,5,'#547e5e',-.82);circle(c,-4,-30,1.8,ink);circle(c,4,-30,1.8,ink);line(c,-3,-25,3,-25,'#8d6756',1);if(index>=0){circle(c,14,-42,8,cream);text(c,index+1,14,-42,ink,10,'center',800)}c.restore()}
function titleChip(c,str,x,y,w){rr(c,x,y,w,27,13,'#293f35df');text(c,str,x+w/2,y+13.5,cream,13)}
const gardenColors=['#EBD6B5','#DDE9CD','#F4D2C7','#F8E5A8','#E6C9B3','#F5D7D1','#F4E3AA','#DBE6BB','#E8D9EF','#D5E4D8','#DECAAA','#CEDDBD','#F2CCD5','#F2D4AA','#DCE1F2'];
function gardenSprite(c,id,x,y,w,h){if(ready(gardenAtlas)){const a=gardenAtlas.naturalWidth/5,b=gardenAtlas.naturalHeight/3;c.drawImage(gardenAtlas,(id%5)*a+2,Math.floor(id/5)*b+2,a-4,b-4,x,y,w,h);return}leaf(c,x+w/2,y+h/2,w*.8,h*.35,'#7d9972',-.8)}
function gardenTile(c,p,v,slot,scale=1,alpha=1,xy=null){if(!v)return;const id=p.gardenOrder?.[v-1]??((v-1)%15),x=xy?xy[0]:20+(slot%4)*126,y=xy?xy[1]:20+Math.floor(slot/4)*126;const label=E.GARDEN[id][0];c.save();c.globalAlpha=alpha;c.translate(x+60,y+60);c.scale(scale,scale);c.translate(-60,-60);rr(c,0,3,120,119,17,'#223D33');rr(c,0,0,120,117,17,gardenColors[id],'#FFF5E1');gardenSprite(c,id,18,2,84,84);text(c,label,60,91,'#25372F',label.length>10?13:17,'center',700);text(c,2**v,60,108,'#534B3D',12);c.restore()}
function merge(c,s,p){c.fillStyle=gradient(c,0,0,540,540,'#E9CFA8','#8B9E81');c.fillRect(0,0,540,540);rr(c,10,10,520,520,25,'#325749','#F2DDB8');for(let i=0;i<16;i++){const x=20+i%4*126,y=20+Math.floor(i/4)*126;rr(c,x,y,120,120,18,'#446C5C','#507D6A')}
 const progress=s.gardenProgress??1,m=p.slide;if(m&&progress<.69){const f=1-(1-progress/.69)**3;for(const a of m.motions){const x=20+(a.from%4+(a.to%4-a.from%4)*f)*126,y=20+(Math.floor(a.from/4)+(Math.floor(a.to/4)-Math.floor(a.from/4))*f)*126;gardenTile(c,p,a.value,a.to,1,1,[x,y])}}else{const f=Math.max(0,Math.min(1,(progress-.69)/.31));for(let i=0;i<16;i++){let scale=1,alpha=1;if(m&&progress<1){if(i===m.spawn){scale=.45+.55*f;alpha=.25+.75*f}else if(m.motions.some(a=>a.to===i&&a.merged))scale=1+.075*Math.sin(f*Math.PI)}gardenTile(c,p,p.board[i],i,scale,alpha)}}}

const BLOCK={x:30,y:26,cell:60,step:60,grid:480,trayY:540};
const blockPalette=[['#9BD0A1','#4E8969'],['#ED9B83','#AA624F'],['#F4CC76','#B88939'],['#83D1CF','#398F91'],['#C0A6E6','#8268AE'],['#E4AE71','#A87848'],['#EEA4C1','#AD6483'],['#8DAEEB','#557CB9']];
function blockTile(c,x,y,size,color,scale=1,alpha=1){const [light,shade]=blockPalette[(color-1)%blockPalette.length]||blockPalette[0];c.save();c.globalAlpha=alpha;c.translate(x+size/2,y+size/2);c.scale(scale,scale);c.translate(-size/2,-size/2);const r=size*.17;rr(c,2,4,size-4,size-5,r,shade);rr(c,2,1,size-4,size-6,r,light,'#fff9e89c');if(size>30){leaf(c,size*.5,size*.46,size*.40,size*.14,'#fff7df65',-.7);line(c,size*.31,size*.72,size*.68,size*.72,'#ffffff35',1.2)}c.restore()}
function trayLayout(q,i){const {w,h}=E.blockSize(q),sz=Math.min(25,67/h,122/w);return{x:24+i*165+80-w*sz/2,y:526+39-h*sz/2,sz}}
function block(c,s,p){c.fillStyle=gradient(c,0,0,540,640,'#384961','#222E43');c.fillRect(0,0,540,640);rr(c,20,16,500,500,24,'#202B40','#8598B4');const fx=p.blockFx,progress=s.blockProgress??1,drag=s.blockDrag,preview=s.blockPreview,returning=s.blockReturn;
 for(let i=0;i<64;i++){const x=30+i%8*60,y=26+Math.floor(i/8)*60,v=p.board[i];rr(c,x+2,y+2,56,56,10,'#34455F','#435570');if(v){let scale=1;if(progress<1&&fx?.placed.includes(i))scale=.88+.22*Math.sin(Math.PI*Math.min(1,progress*2))+.12*Math.min(1,progress*2);blockTile(c,x,y,60,v,scale)}}
 if(fx&&progress<1&&fx.clear.length){for(const {i,v} of fx.clear){const x=30+i%8*60,y=26+Math.floor(i/8)*60,k=E.clamp((progress-(i%8)*.018)/.85,0,1);blockTile(c,x,y,60,v,1-.72*k,1-k);if(k>.1&&k<.95){const r=k*44;for(let j=0;j<4;j++){const a=j*Math.PI*.5+i*.7;leaf(c,x+30+Math.cos(a)*r,y+30+Math.sin(a)*r,10*(1-k)+3,3,'#fdf5d9',a)}}}}
 if(preview){const q=preview.piece||p.pieces[preview.slot];if(q){const valid=E.canPlace(p.board,q,preview.x,preview.y);for(const [dx,dy] of q.cells){if(preview.x+dx<0||preview.y+dy<0||preview.x+dx>=8||preview.y+dy>=8)continue;rr(c,33+(preview.x+dx)*60,29+(preview.y+dy)*60,54,54,9,valid?'#A5E9D8A6':'#F6A18F80',valid?'#AFFCE8':'#FFB1A1')}}}
 p.pieces.forEach((q,i)=>{const x=24+i*165,y=526,active=p.selected===i||drag?.slot===i;rr(c,x,y,160,102,17,active?'#F5E7D1':'#3B4B63',active?'#F5BC77':'#657792');if(q){const g=trayLayout(q,i);if(drag?.slot!==i&&returning?.slot!==i)q.cells.forEach(([a,b])=>blockTile(c,g.x+a*g.sz,g.y+b*g.sz,g.sz,q.color));text(c,q.word,x+80,y+87,active?'#26354D':'#F1EDE6',q.word.length>12?13:15,'center',700)}else{text(c,'·',x+80,y+48,'#A9B9D1',24)}});
 if(drag){const q=drag.piece;c.save();c.shadowColor='#38482c66';c.shadowBlur=15;c.shadowOffsetY=6;for(const [dx,dy] of q.cells)blockTile(c,drag.px+dx*60,drag.py+dy*60,60,q.color,1,0.96);c.restore()}
 if(returning){const q=returning.piece,target=trayLayout(q,returning.slot),k=1-(1-returning.progress)**3,sz=60+(target.sz-60)*k,x=returning.px+(target.x-returning.px)*k,y=returning.py+(target.y-returning.py)*k;for(const [dx,dy] of q.cells)blockTile(c,x+dx*sz,y+dy*sz,sz,q.color)}
}

const forestPalettes={
 moss:['#F5E6C7','#ACC7A9','#A6BEA5','#699789','#365F54','#F7D99E','#493E3A','#816E55','#A9C18B'],
 river:['#E8E5DF','#9EC6D2','#9AB8BF','#6193A2','#306D79','#F3CF9C','#364A53','#7A8987','#A0C7B1'],
 amber:['#E6E4D4','#E9B886','#D6A47C','#B77D59','#835444','#F8DA91','#51413C','#9D765B','#E2BD73'],
 violet:['#F1E6E6','#BDAED5','#B3A5CD','#887CA9','#514E77','#F4CFA6','#453951','#796D91','#B8AADF'],
 mist:['#F0EBD5','#AED0BC','#B1CAC0','#7FA59A','#466F67','#F2D49A','#415550','#7A8D7F','#BCD6AE'],
 winter:['#F3EBE7','#AFCEDC','#A3BBCC','#7192A9','#416581','#F2C1A2','#3B4C62','#8096A8','#DDE9ED'],
 fern:['#F7E0B5','#ABC1A3','#A6B88D','#69936F','#305B48','#F0C27E','#473C33','#7E6650','#B2C77D'],
 coral:['#F8DCC8','#E2ACB0','#BDADB3','#729EAA','#346773','#FFE0A5','#3E4D57','#917C77','#9AC5BB'],
 opal:['#F6ECDE','#D1C5DD','#BFB0CF','#8E88B4','#535E82','#F5CD99','#4A4055','#8A819D','#CEC3E7'],
 lantern:['#DDD0C4','#BBA2BB','#A68DAF','#79698F','#514B70','#F9D17C','#3E3948','#846D7A','#E4C080'],
 scarlet:['#F5E0D4','#D7A39D','#C18C92','#926B80','#554D70','#F6CF9C','#443948','#977C80','#D6B0A4'],
 glacier:['#F1F1E9','#B0D9E0','#A5CCD9','#6FA7BD','#3E718B','#F5CAA7','#3E5267','#7897AA','#D4F0E8'],
 star:['#544D78','#496C8A','#667797','#4D6786','#293F60','#F7DCA5','#293449','#7984A0','#8FBEBA'],
 moon:['#34475E','#4D7781','#587E86','#3E6776','#254C56','#F2DCA1','#283C49','#6D8791','#8DBFB1']
};
const forestBackCache={};
function adventureTree(c,x,y,h,color,layer){
 const w=h*.20;c.fillStyle=color;c.beginPath();c.moveTo(x-w*.17,y);c.quadraticCurveTo(x+w*.1,y-h*.35,x-w*.04,y-h*.76);c.lineTo(x+w*.13,y-h*.75);c.quadraticCurveTo(x+w*.1,y-h*.2,x+w*.26,y);c.closePath();c.fill();
 for(let k=0;k<4;k++){const side=k%2?1:-1,yy=y-h*(.43+k*.11),xx=x+side*w*(.4+k*.16);line(c,x,yy+13,xx,yy-h*.12,color,h*.026);ellipse(c,xx,yy-h*.15,w*(1.04+k*.1),h*.12,color,side*.25)}
 ellipse(c,x,y-h*.82,w*1.25,h*.19,color,.13);if(layer===2)line(c,x+w*.05,y-h*.64,x+w*.14,y-14,'#fff4db18',3)
}
function adventureBackground(c,l){
 const col=forestPalettes[l.scene],cached=forestBackCache[l.scene];if(cached){c.drawImage(cached,0,0);return}
 const canvas=root.document?.createElement?.('canvas');if(canvas){canvas.width=760;canvas.height=480}const a=canvas?.getContext?.('2d')||c;
 a.fillStyle=gradient(a,0,0,760,480,col[0],col[1]);a.fillRect(0,0,760,480);
 for(let k=0;k<7;k++)ellipse(a,590,105,79-k*7,79-k*7,k===6?col[5]:'#fff8d708');
 for(let i=0;i<5;i++){let x=72+i*158,y=55+(i%2)*24;ellipse(a,x,y,75,12,'#fff9ee25');ellipse(a,x+32,y+8,49,8,'#fff5e51b')}
 if(l.scene==='star'||l.scene==='moon'){for(let i=0;i<36;i++){const x=(i*179+24)%760,y=16+(i*59)%195;circle(a,x,y,i%5===0?1.8:.8,'#FFF2C7AE')}}
 for(let k=0;k<3;k++){const y=267+k*60;a.beginPath();a.moveTo(0,480);a.lineTo(0,y);for(let x=0;x<=780;x+=20)a.lineTo(x,y+Math.sin(x*.009+k*2)*37+Math.sin(x*.021+k)*12);a.lineTo(760,480);a.closePath();a.fillStyle=col[2+k];a.fill();
 for(let i=0;i<12;i++){const x=(i*77+k*47)%790-14,h=80+k*61+(i*37%68);adventureTree(a,x,y+47+(i%4)*10,h,col[2+k],k)}
 }
 // Overhead branches form a frame and give the forest a near foreground.
 for(const side of [-1,1]){const x=side<0?-18:778;a.save();a.globalAlpha=.83;line(a,x,1,x+side*-87,157,col[4],23);for(let i=0;i<5;i++){const xx=x-side*(22+i*36),yy=12+(i%3)*21;ellipse(a,xx,yy,48,24,col[4],side*.25);ellipse(a,xx+side*9,yy-12,32,15,col[3],-.4);for(let k=0;k<3;k++)leaf(a,xx-15+k*14,yy+22,24,9,col[3],(k-1)*.65)}a.restore()}
 // Fine paper-grain dots and softly lit understory.
 for(let i=0;i<140;i++){const x=(i*197+21)%760,y=70+(i*83)%360;ellipse(a,x,y,1+(i%2),.7,'#fff6da15')}
 for(let i=0;i<14;i++){const x=(i*59+13)%760,y=396+(i%3)*10;for(let j=0;j<3;j++)leaf(a,x+j*11,y-j*8,35,13,col[3],-.7+j*.7)}
 if(canvas){forestBackCache[l.scene]=canvas;c.drawImage(canvas,0,0)}
}
function adventureGround(c,x,y,w,height,col,kind='stone'){
 const wood=kind==='bridge'||kind==='ferry'||kind==='rope';
 rr(c,x+2,y+4,w-2,height,8,'#27392f60');rr(c,x,y,w,height,7,wood?'#795a43':col[6]);
 if(wood){for(let i=5;i<w-2;i+=23){rr(c,x+i,y+2,Math.min(21,w-i),height-4,3,'#ba9263');line(c,x+i+4,y+6,x+i+12,y+6,'#e5c69a',1.3)}line(c,x+3,y+height-3,x+w-3,y+height-3,'#553e33',2)}
 else{rr(c,x,y,w,9,4,col[8]);for(let j=12;j<w-8;j+=24){line(c,x+j,y+13,x+j+5,y+height-3,col[7],2);leaf(c,x+j,y+1,10,3,col[5],-.8);if(j%48===12&&height>20){line(c,x+j,y+9,x+j+7,y+height+8,col[7],1.6);leaf(c,x+j+7,y+height+4,8,3,col[4],1)}}}
}
function adventurer(c,v,t,local){
 const moving=v.grounded&&Math.abs(v.vx)>5,step=moving?Math.sin(v.stride||0):0,dir=v.face||1,air=!v.grounded,land=(v.landAge||0)/.22,body=['#477963','#C57A58','#557CAC','#8B6AA8'][v.index]||'#477963',accent=['#B4CF9E','#F6C18C','#C0D6F4','#E0CFEE'][v.index]||'#B4CF9E';
 if(v.grounded){ellipse(c,v.x,v.y+1,18,4,'#1e302752');if(local)ellipse(c,v.x,v.y+2,12,2.4,'#f6e3a0bb')}
 if(land>.01)for(let i=0;i<5;i++){const f=1-land;ellipse(c,v.x+(i-2)*(7+12*f),v.y-2-f*9,3*land+1,2*land+1,'#f6e5c67a')}
 c.save();c.translate(v.x,v.y);c.scale(dir*(1+land*.09),1-land*.13);const bob=moving?Math.abs(step)*2:Math.sin(t*2.3+v.index)*.55;c.translate(0,-bob);
 if(air)c.rotate((v.vy<0?-.07:.05));else c.rotate(moving?-.045*Math.abs(step):0);
 // Rucksack, soft boots, walking cycle, cloak and scarf.
 rr(c,-20,-31,13,21,6,'#a7815e','#584942');rr(c,-18,-29,9,9,3,'#d1ac82');
 for(const d of [-1,1]){const k=air?d*4:step*d*7,yy=air?4:Math.max(0,-step*d)*5;line(c,d*6,-12,d*6+k,-4-yy,'#56453b',7);rr(c,d*6+k-3,-7-yy,11,6,3,'#403b33');line(c,d*6+k,-6-yy,d*6+k+4,-6-yy,'#9e866b',1.2)}
 rr(c,-13,-34,26,26,10,body,'#524b40');rr(c,-10,-19,20,7,3,accent);circle(c,1,-19,2.2,'#d6a14d');
 for(const d of [-1,1]){const k=air?d*4:step*d*5;line(c,d*10,-28,d*13-k,-15+(air?-5:k),body,7);circle(c,d*13-k,-15+(air?-5:k),3.2,'#e5b98e')}
 circle(c,-1,-42,14,'#654b3b');ellipse(c,3,-40,11.8,12,'#edc49c');ellipse(c,10,-39,2.2,2.3,'#b98466');circle(c,5,-42,1.5,'#3a352d');circle(c,11,-42,1.3,'#3a352d');ellipse(c,9,-37,3,1.7,'#d69b86');
 rr(c,-15,-55,29,12,5,body,'#524b40');ellipse(c,0,-55,13,6,body);line(c,-13,-47,17,-47,accent,3);leaf(c,-7,-57,14,6,accent,-.9);
 rr(c,-14,-32,25,6,3,accent);c.beginPath();c.moveTo(-11,-30);c.quadraticCurveTo(-22,-24-(air?5:step*3),-23,-18-(air?8:step*4));c.lineTo(-13,-23);c.closePath();c.fillStyle=accent;c.fill();c.restore();
}
function adventureSwitch(c,s,p,q,i,t){
 const active=!!s.switches[i],ready=s.padReady?.[i],owner=q.role===0?'#4f8c73':'#c67d57',local=E.platformOwned(s,p,q),target=E.platformNear(s,p)===i,ls=s.players.length>1;
 if(q.kind==='plate'||q.kind==='sync'){
  ellipse(c,q.x,q.y-1,25,5,'#354b4166');rr(c,q.x-24,q.y-9+(ready?3:0),48,9,4,active||ready?'#efe1a3':owner,'#684f40');rr(c,q.x-17,q.y-7+(ready?3:0),34,3,2,'#fff1cf');if(q.kind==='sync'){circle(c,q.x,q.y-17,7,active?'#fff3ad':'#d6bc99',owner);if(ready&&!active)circle(c,q.x,q.y-17,10,'#f7e9a140')}
 }else{
  rr(c,q.x-17,q.y-11,34,11,4,'#635845','#a99471');rr(c,q.x-13,q.y-14,26,5,3,owner);const d=active?14:-14;line(c,q.x,q.y-12,q.x+d,q.y-35,'#594e40',7);circle(c,q.x+d,q.y-35,7,active?'#dbed9f':owner,'#fff5d4');circle(c,q.x+d-2,q.y-37,2,'#fff6de');
 }
 if(active)circle(c,q.x,q.y-65,10,'#dbe6b0','#fff6de'),text(c,'✓',q.x,q.y-65,'#3b604b',15);
 else{const word=q.kind==='plate'?'Hold':q.kind==='sync'?'Stand':q.en.includes('ferry')?'Ferry':q.en.includes('bridge')?'Bridge':q.en.includes('bell')?'Bell':'Pull';const yy=q.y-73+Math.sin(t*3+i)*2;rr(c,q.x-33,yy-11,66,22,9,local?'#faf0d9':'#273e38e8',local?owner:'#f7ece05c');text(c,word,q.x,yy,local?'#344b38':'#f7efdb',12);if(ls){circle(c,q.x-27,yy-13,7,owner,'#fff9e1');text(c,q.role+1,q.x-27,yy-13,'#fff',9)}if(target&&local&&!ready){ellipse(c,q.x,q.y-45,8,3,'#fbf0c699')}}
}
function platform(c,s,p,t){
 const l=E.LEVELS[s.level],col=forestPalettes[l.scene];adventureBackground(c,l);
 // Drift motes and water reflections in low ravines.
 for(let i=0;i<15;i++){const x=(i*127+Math.sin(t*.4+i)*20+22+760)%760,y=80+(i*83)%315+Math.cos(t*.85+i)*6;circle(c,x,y,1.3+(i%3)*.45,'#fff3b9a0')}
 for(let i=0;i<8;i++){const y=445+i*5;c.fillStyle=i%2?'#c6ded13c':'#548c8c34';c.fillRect(0,y,760,2);line(c,(i*193+t*13)%760,y,((i*193+t*13)%760)+44,y,'#e4edce6b',1.2)}
 for(const [a,b] of l.floor)adventureGround(c,a,436,b-a,44,col);
 for(const [x,y,w] of l.platforms)adventureGround(c,x,y,w,17,col);
 if(l.bridge&&s.switches[0]){const [x,y,w]=l.bridge;adventureGround(c,x,y,w,15,col,'bridge');for(let i=0;i<5;i++)line(c,x+i*w/4,y-15,x+i*w/4,y+12,'#9e7957',3);line(c,x,y-14,x+w,y-14,'#c5a77b',2)}
 if(l.extra&&s.switches[0])for(const [x,y,w] of l.extra){line(c,x,55,x,y+8,'#c2a47c',2);line(c,x+w,55,x+w,y+8,'#c2a47c',2);adventureGround(c,x,y,w,15,col,'rope')}
 const f=E.platformFerry(s);if(l.ferry){line(c,l.ferry.from+55,102,l.ferry.to+55,102,'#79664b',3);if(f){line(c,f.x+11,102,f.x+11,f.y,'#b29b74',2);line(c,f.x+f.w-11,102,f.x+f.w-11,f.y,'#b29b74',2);adventureGround(c,f.x,f.y,f.w,18,col,'ferry');circle(c,f.x+55,102,8,'#bda17a','#746049')}}
 for(const g of l.gates){const open=E.platformGateOpen(s,g);if(!open){rr(c,g.x-10,9,20,462,8,'#254d4490','#b3ba86');for(let y=14;y<465;y+=32){leaf(c,g.x-6,y,22,7,col[8],.8);leaf(c,g.x+6,y+13,22,7,col[5],-.85)}line(c,g.x,15,g.x,468,'#d7d7a16e',2);circle(c,g.x,192,13,'#35584a','#f2d897');rr(c,g.x-5,192,10,8,2,'#e6cf90');line(c,g.x-3,192,g.x-3,187,'#e6cf90',2)}else{ellipse(c,g.x,435,14,4,'#e6f0c18f');for(let y=35;y<430;y+=48)circle(c,g.x+Math.sin(t*1.5+y)*6,y,1.7,'#e6f0c18c')}}
 l.switches.forEach((q,i)=>adventureSwitch(c,s,p,q,i,t));
 const gate=l.gate,open=s.switches.every(Boolean);rr(c,gate.x-27,gate.y-76,54,76,23,'#907a58','#f2d8a0');rr(c,gate.x-19,gate.y-65,38,65,18,open?'#e9edbb':'#375449');if(open){ellipse(c,gate.x,gate.y-30,13,24,'#fff5c787');for(let i=0;i<4;i++)circle(c,gate.x-10+i*6,gate.y-16-((t*18+i*13)%44),2,'#fffde2')}else{line(c,gate.x,gate.y-59,gate.x,gate.y-4,'#a7a078',2);circle(c,gate.x+10,gate.y-30,3,'#d4ba72')}
 titleChip(c,open?'Exit':'Locked',gate.x-34,gate.y-106,68);
 s.gems.forEach(q=>{if(!q.taken){const y=q.y+Math.sin(t*2+q.x)*3;ellipse(c,q.x,y,15,11,'#fff0b64a');leaf(c,q.x,y,21,8,'#f5d18a',-.65);circle(c,q.x+4,y-3,3,'#fffae3')}});
 for(const v of [...s.players].sort((a,b)=>a.y-b.y))adventurer(c,v,t,v.id===p.id)
}
function car(c,x,y,color,n,scale=1){c.save();c.translate(x,y);c.scale(scale,scale);ellipse(c,0,13,31,13,'#17223082');rr(c,-26,-19,9,28,5,'#192536');rr(c,17,-19,9,28,5,'#192536');rr(c,-25,8,10,24,5,'#192536');rr(c,15,8,10,24,5,'#192536');rr(c,-22,-40,44,68,13,color,'#192B3D');rr(c,-17,-33,34,25,9,'#273C52','#DCE5E4');rr(c,-15,-6,30,16,5,'#4C6277');rr(c,-22,9,44,16,5,color,'#1D2A3C');rr(c,-20,13,13,7,3,'#FF9F80');rr(c,7,13,13,7,3,'#FF9F80');rr(c,-21,22,42,6,3,'#24364B');rr(c,-7,15,14,6,2,'#F3E5C2');text(c,n,0,-17,'#FAF0D4',12,'center',800);c.restore()}
const raceLandscapeCache=new Map();
function raceLandscape(c,w,h,track){
 const cached=raceLandscapeCache.get(track.scene);if(cached){c.drawImage(cached,0,0);return}const target=c,canvas=root.document?.createElement?.('canvas');if(canvas){canvas.width=w;canvas.height=h;c=canvas.getContext('2d')}
 const col=track.colors;c.fillStyle=gradient(c,0,0,w,h,col[0],col[1]);c.fillRect(0,0,w,h);
 if(track.weather==='stars'){for(let i=0;i<44;i++)circle(c,(i*103+23)%w,15+(i*47)%180,1+i%3*.35,'#FDF5D5');circle(c,411,88,47,col[5]);circle(c,427,74,41,col[0])}else{circle(c,404,104,54,col[5]);if(track.weather==='mist'||track.weather==='snow')for(let i=0;i<4;i++)ellipse(c,83+i*152,80+i%2*35,75,12,'#FFFEF34A')}
 for(let j=0;j<3;j++){const y=200+j*48;c.beginPath();c.moveTo(0,h);c.lineTo(0,y);for(let x=0;x<=w;x+=22)c.lineTo(x,y+Math.sin(x*.018+j*2)*36+Math.cos(x*.011+j)*29);c.lineTo(w,h);c.closePath();c.fillStyle=col[2+j];c.fill()}
 if(track.weather==='snow'){for(let i=0;i<8;i++){let x=32+i*73;c.beginPath();c.moveTo(x-35,215+i%2*14);c.lineTo(x,153+i%3*19);c.lineTo(x+36,215+i%2*14);c.lineTo(x+8,193);c.lineTo(x,203);c.lineTo(x-14,187);c.closePath();c.fillStyle='#F3F2E8';c.fill()}}
 for(let i=0;i<10;i++){const z=i/9,y=300+z*231,h2=22+z*105,w2=10+z*65;for(const side of [-1,1])tree(c,270+side*(45+z*247+w2*.5),y,h2,col[4],track.weather==='snow')}
 if(canvas){raceLandscapeCache.set(track.scene,canvas);target.drawImage(canvas,0,0)}
}
function race(c,s,p,t){const w=540,h=620,track=E.raceTrack(s),col=track.colors;raceLandscape(c,w,h,track);const horizon=310,near=555;const roadHalf=y=>8+Math.max(0,y-horizon)/(h-horizon)*292;
 const center=d=>270+(E.raceCurve(s,d)-E.raceCurve(s,p.dist))*54;
 function project(d,lane){let z=d-p.dist;if(z<-36||z>230)return null;let u=1-Math.max(0,z)/230,progress=Math.pow(u,2.2),y=horizon+(near-horizon)*progress+(z<0?-z*2:0);return{x:center(d)+lane*roadHalf(y)*.60,y,scale:.18+progress*.94,d}}
 // Curved perspective ribbon: geometry, markings and collisions use the same lane coordinates.
 const road=[];for(let z=230;z>=-34;z-=4){const a=project(p.dist+z,0);if(a)road.push(a)}c.beginPath();road.forEach((a,i)=>{const x=a.x-roadHalf(a.y);if(i===0)c.moveTo(x,a.y);else c.lineTo(x,a.y)});for(let i=road.length-1;i>=0;i--){const a=road[i];c.lineTo(a.x+roadHalf(a.y),a.y)}c.closePath();c.fillStyle=gradient(c,270,horizon,300,h-horizon,col[6],col[7]);c.fill();
 for(let i=0;i<road.length-1;i++){const a=road[i],b=road[i+1];for(const side of [-1,1])line(c,a.x+side*roadHalf(a.y),a.y,b.x+side*roadHalf(b.y),b.y,i%6<3?'#F6E2C8':'#CB826C',Math.max(2,a.scale*7))}
 const phase=p.dist%24;for(let i=12;i>=-1;i--){let d=p.dist+i*24-phase;if(d<p.dist-34)continue;let a=project(d,0),b=project(d+9,0);if(!a||!b)continue;for(const lane of [-.5,.5])line(c,a.x+lane*roadHalf(a.y)*.67,a.y,b.x+lane*roadHalf(b.y)*.67,b.y,'#f7f4d7d9',Math.max(1,a.scale*3));for(const side of [-1,1]){const x=a.x+side*roadHalf(a.y)*1.10;line(c,x,a.y-17*a.scale,x,a.y+3*a.scale,'#E6E5CE',3*a.scale);circle(c,x,a.y-17*a.scale,Math.max(1,2.8*a.scale),'#ECC47F')}}
 const objects=[];for(let i=0;i<s.obstacles.length;i++){let o=s.obstacles[i],v=project(o.d,o.lane);if(v&&!p.hits.includes(i))objects.push({...v,type:'obstacle',kind:o.kind})}for(let i=0;i<(s.pickups||[]).length;i++){let o=s.pickups[i],v=project(o.d,o.lane);if(v&&!p.coins?.includes(i))objects.push({...v,type:'coin'})}
 for(const v of s.players.filter(v=>v.id!==p.id)){let q=project(v.dist,v.lane);if(q)objects.push({...q,type:'car',v})}
 objects.sort((a,b)=>a.y-b.y).forEach(o=>{let k=o.scale;if(o.type==='obstacle'){if(o.kind===1){ellipse(c,o.x,o.y+7*k,21*k,8*k,'#162A39A0');for(const d of [-1,1]){c.beginPath();c.moveTo(o.x+d*12*k,o.y-25*k);c.lineTo(o.x+d*12*k-7*k,o.y+10*k);c.lineTo(o.x+d*12*k+7*k,o.y+10*k);c.closePath();c.fillStyle='#E8955D';c.fill();line(c,o.x+d*12*k-4*k,o.y-1*k,o.x+d*12*k+4*k,o.y-1*k,'#FFF0D5',4*k)}}else if(o.kind===2){rr(c,o.x-20*k,o.y-15*k,40*k,30*k,7,'#645F72','#DFC7A6');line(c,o.x-12*k,o.y-4*k,o.x+12*k,o.y-4*k,'#E8D7B4',3*k);line(c,o.x-12*k,o.y+6*k,o.x+12*k,o.y+6*k,'#E8D7B4',3*k)}else{rr(c,o.x-24*k,o.y-12*k,48*k,26*k,4,'#7B4340','#F4CA91');for(let b=0;b<3;b++)line(c,o.x+(-18+b*16)*k,o.y+11*k,o.x+(-6+b*16)*k,o.y-9*k,'#F2C078',5*k)}}else if(o.type==='coin'){circle(c,o.x,o.y-10*k,11*k,'#f6cf60','#fff3bd');text(c,'✦',o.x,o.y-10*k,'#613d20',Math.max(8,13*k))}else car(c,o.x,o.y,carColors[o.v.index],o.v.index+1,k)});
 const finish=project(s.length,0);if(finish){let half=roadHalf(finish.y);for(let i=0;i<14;i++)for(let j=0;j<2;j++){c.fillStyle=(i+j)%2?'#f7f5dd':'#232a26';c.fillRect(finish.x-half+i*half/7,finish.y+j*6*finish.scale,half/7+1,6*finish.scale)}}
 let x=center(p.dist)+p.lane*roadHalf(near)*.60;if(p.boost>0){for(let i=0;i<9;i++)line(c,x-34+i*8,near+10,x-34+i*8,near+40+Math.sin(t*22+i)*16,'#ffe19bd0',4)}c.save();c.translate(x,near);c.rotate((p.steer||0)*.065);car(c,0,0,carColors[p.index],p.index+1,1.15);c.restore();
 if(track.weather==='snow'&&!root.matchMedia?.('(prefers-reduced-motion: reduce)').matches)for(let i=0;i<22;i++){const sx=(i*97+t*11)%w,sy=(i*61+t*(9+i%4*5))%h;circle(c,sx,sy,1+i%3*.7,'#FFF9ED85')}
 rr(c,108,12,324,32,11,'#152421df');text(c,Math.round(p.speed*2)+' km/h · '+Math.round(p.dist/s.length*100)+'%',270,28,cream,16);rr(c,40,50,460,8,4,'#152421a0');rr(c,40,50,Math.max(4,460*p.dist/s.length),8,4,'#d9eabe');
}
function ingredient(c,x,y,item,size=14){const col={tomato:'#c76955',potato:'#c4a167',onion:'#b7a3b8',carrot:'#d58e50'}[item]||'#a2ba87';if(item==='carrot'){c.save();c.translate(x,y);c.rotate(.5);c.beginPath();c.moveTo(-size*.5,-size*.3);c.lineTo(size*.4,-size*.3);c.lineTo(0,size);c.closePath();c.fillStyle=col;c.fill();leaf(c,0,-size*.4,size,.28*size,'#638a61',-1);c.restore()}else{ellipse(c,x,y,size*.8,size*.66,col);if(item==='tomato')leaf(c,x,y-size*.55,size*.9,size*.28,'#67865b',-.45);if(item==='onion')line(c,x,y-size*.65,x+4,y-size, '#758c62',2)}}
function chef(c,v,t,local){
 const step=v.walking?Math.sin(v.stride||0):0,bob=Math.abs(step)*3+Math.sin(t*3)*.7,side=v.faceX||0,back=v.faceY<-.6,cloth=['#377968','#bd6650','#52789a','#86618c'][v.index];
 c.save();c.translate(v.x,v.y);ellipse(c,0,9,20,7,'#47352643');
 if(local)ellipse(c,0,9,14,4,'#f7de8c99');
 for(const d of [-1,1]){line(c,d*5,-4,d*7+side*step*d*5,5-step*d*5,'#534238',7);ellipse(c,d*7+side*step*d*5,6-step*d*5,6,4,'#412e29')}
 c.translate(0,-bob);rr(c,-13,-24,26,26,9,'#fff4d8','#684938');rr(c,-11,-18,22,19,5,cloth);
 for(const d of [-1,1]){const y=-8+d*step*5-(v.busy>0?Math.abs(Math.sin(t*13))*8:0);line(c,d*12,-19,d*15,y,'#fff5da',8);circle(c,d*15,y,4,'#cf905d')}
 circle(c,0,-33,15,'#56392d');if(!back){ellipse(c,side*3,-30,13,12,'#edb782');for(const d of [-1,1]){ellipse(c,d*5+side*5,-31,1.7,Math.sin(t*2+v.index)>.992?.4:2.5,'#352922');ellipse(c,d*8+side*4,-27,3,1.6,'#d58966')}line(c,side*5-2,-25,side*5+2,-25,'#884d37',1.2)}
 rr(c,-15,-48,30,10,4,'#f6e5c7');for(const d of [-1,0,1])circle(c,d*10,-49-(d===0?5:0),9,'#fff7df');
 if(v.carry){ellipse(c,12,-9,15,6,'#fff9e5','#b18456');ingredient(c,12,-15,v.carry.item,12);if(v.carry.plated)circle(c,25,-22,8,'#F8DC9A');if(v.carry.method)text(c,'✓',25,-22,'#225b42',16)}
 if(v.busy>0){rr(c,-24,-74,48,7,4,'#39483a');rr(c,-24,-74,Math.max(1,48*(1-v.busy/(v.preparing==='cook'?2:.9))),7,4,'#ffdd80')}
 c.restore()
}
function kitchen(c,s,p,t){
 c.fillStyle='#71554A';c.fillRect(0,0,720,540);
 for(let j=0;j<15;j++)for(let i=-1;i<6;i++){const x=i*148+(j%2)*74,y=j*38;rr(c,x,y,147,37,3,['#D4B798','#C7A88B','#DEC2A2','#CFAD8D'][(i+5+j*3)%4]);for(let k=0;k<3;k++)line(c,x+12+k*16,y+7+k*10,x+76+k*23,y+8+k*10,'#894a2520',1.4)}
 rr(c,0,0,720,48,0,'#2E5860');line(c,0,47,720,47,'#84583b',7);
 for(let i=0;i<9;i++){const x=40+i*82;rr(c,x-31,3,62,33,5,'#8BB6BC','#ECD6B1');line(c,x,4,x,35,'#f1dba8',3);line(c,x-30,19,x+30,19,'#f1dba8',2);for(let k=0;k<5;k++)leaf(c,x-28+k*6,38-k%2*6,16,7,'#54794b',k*.9)}
 rr(c,213,193,298,182,44,'#385F69');rr(c,220,200,284,168,40,'#527D82','#EAC89A');for(let i=0;i<11;i++)for(const y of [215,352]){const x=247+i*23;leaf(c,x,y,14,6,'#f4cd99',i%2?.65:-.65)}
 for(let i=0;i<12;i++){const a=i*Math.PI/6;leaf(c,362+Math.cos(a)*42,283+Math.sin(a)*42,46,14,'#DDB78A',a)}
 const near=E.kitchenNear(p),goal=E.kitchenGoal(s,p)[2];
 for(const q of E.KITCHEN){const {x,y,kind:k}=q,focus=near.kind===k&&near.d<=88;
 rr(c,x-50,y-28,104,72,13,'#50332144');rr(c,x-49,y-35,98,71,10,'#3C6668','#31494E');rr(c,x-49,y-38,98,55,10,'#F1D7AA','#FFF2D6');rr(c,x-44,y-33,88,44,8,'#C9A17B');
 if(k===goal||focus)rr(c,x-53,y-42,106,82,13,null,focus?'#fffbea':'#ffe39b');
 if(k===goal)text(c,'▼',x,y-50+3*Math.sin(t*4),'#fff2aa',21);
 if(k==='cook'){rr(c,x-39,y-31,78,40,7,'#384a47');ellipse(c,x,y,24,7,'#ff9b44');rr(c,x-22,y-21,44,22,7,'#71918a');ellipse(c,x,y-21,23,8,'#c67741','#eee2bc');for(let i=0;i<3;i++){let u=(t*.8+i/3)%1;ellipse(c,x-12+i*12+Math.sin(u*6)*4,y-25-u*32,3+u*3,5+u*4,'rgba(255,250,226,'+(.8-u*.8)+')')}}
 else if(k==='chop'){rr(c,x-35,y-29,70,35,6,'#f2cf91');ingredient(c,x-12,y-10,'carrot',15);const lift=s.players.some(v=>v.busy>0&&v.preparing==='chop')?Math.abs(Math.sin(t*13))*13:0;line(c,x,y-8-lift,x+20,y-17-lift,'#edf1de',9);line(c,x+20,y-17-lift,x+31,y-23-lift,'#593c31',6)}
 else if(k==='serve'||k==='counter'||k==='plate'){ellipse(c,x,y-11,32,17,'#fff4d7','#537b6b');ellipse(c,x,y-11,23,11,'#e8ddbc');if(k==='plate'){for(let i=0;i<3;i++)ellipse(c,x,y-9-i*5,25,10,'#FFF6D8','#B7A07D')}if(k==='counter'&&s.counter)ingredient(c,x,y-15,s.counter.item,16);if(k==='serve'){circle(c,x,y-16,13,'#d69c42');circle(c,x,y-30,4,'#ffe8a0');line(c,x-17,y-8,x+17,y-8,'#866039',4)}}
 else for(let j=0;j<2;j++)for(let i=0;i<3;i++){ingredient(c,x-25+i*25+j*3,y-21+j*17,k,14);ellipse(c,x-29+i*25+j*3,y-24+j*17,3,2,'#ffffff62')}
 text(c,q.name,x,y+26,'#FFF3D9',15)}
 for(const v of [...s.players].sort((a,b)=>a.y-b.y))chef(c,v,t,v.id===p.id)
}
function treasure(c,s,p,t){const map=E.treasureMap(s),col=map.colors,landmarks=E.treasureLandmarks(s);c.fillStyle=gradient(c,0,0,720,540,col[0],col[1]);c.fillRect(0,0,720,540);for(const x of [113,360,609]){line(c,x,67,x,475,col[2]+'90',48)}for(const y of [124,260,405])line(c,64,y,655,y,col[2]+'90',46);for(let i=0;i<70;i++){let x=(i*137+35)%720,y=(i*71+17)%540;leaf(c,x,y,7+i%4,2,'#486F6D35',i%4)}rr(c,25,24,670,492,30,null,'#657F78');for(const w of map.walls){rr(c,w[0],w[1],w[2],w[3],13,col[3]);for(let x=w[0]+5;x<w[0]+w[2];x+=24){ellipse(c,x,w[1]+w[3]*.45,14,w[3]*.44,col[4],.25)}}
 for(const r of s.relics||[])if(!r.taken){circle(c,r.x,r.y,11,'#e9ca78','#fff0c5');text(c,'✦',r.x,r.y,'#493e26',15)}landmarks.forEach((q,i)=>{ellipse(c,q.x,q.y+12,42,22,'#81977e40');if(q.name==='Pond'){ellipse(c,q.x,q.y,41,26,'#4F98AD');ellipse(c,q.x-3,q.y-4,34,21,'#9ACAD2');leaf(c,q.x+10,q.y+6,17,5,'#7c9a67',.3)}else if(q.name==='Cabin'){rr(c,q.x-31,q.y-26,62,48,6,'#E0BA8E');c.beginPath();c.moveTo(q.x-40,q.y-20);c.lineTo(q.x,q.y-58);c.lineTo(q.x+40,q.y-20);c.closePath();c.fillStyle='#A96755';c.fill();rr(c,q.x-9,q.y-6,18,28,3,'#7d6650')}else if(q.name==='Bridge'){rr(c,q.x-37,q.y-18,74,36,7,'#91b5b1');rr(c,q.x-26,q.y-22,52,44,4,'#bc9566');for(let y=q.y-16;y<q.y+22;y+=8)line(c,q.x-22,y,q.x+22,y,'#8d6e4f',2)}else if(q.name==='Well'){ellipse(c,q.x,q.y,28,25,'#9fae9a');ellipse(c,q.x,q.y-4,19,15,'#577d78');line(c,q.x-22,q.y-34,q.x-22,q.y+7,'#8c7359',5);line(c,q.x+22,q.y-34,q.x+22,q.y+7,'#8c7359',5);rr(c,q.x-28,q.y-38,56,8,4,'#af8e6c')}else if(q.name==='Bench'){rr(c,q.x-29,q.y-18,58,14,4,'#a78560');rr(c,q.x-29,q.y+2,58,15,4,'#b9926c');line(c,q.x-22,q.y+14,q.x-22,q.y+22,'#6d6957',4);line(c,q.x+22,q.y+14,q.x+22,q.y+22,'#6d6957',4)}else if(q.name==='Tree stump'){ellipse(c,q.x,q.y+3,26,22,'#987854');ellipse(c,q.x,q.y-6,26,19,'#c8a675');ellipse(c,q.x,q.y-6,17,12,'#b99163');ellipse(c,q.x,q.y-6,8,6,'#c8a675')}else{rr(c,q.x-7,q.y-3,14,27,5,'#f0ddbe');ellipse(c,q.x,q.y-8,27,18,'#bc7763');circle(c,q.x-8,q.y-13,4,'#f4e2c4');circle(c,q.x+11,q.y-5,4,'#f4e2c4')}titleChip(c,q.name,q.x-44,q.y+29,88);
 if(s.found<s.clues.length&&i===s.clues[s.found]){rr(c,q.x-20,q.y-49,40,28,6,'#AD764B','#F3CB88');rr(c,q.x-20,q.y-49,40,11,5,'#E5B97A');line(c,q.x,q.y-46,q.x,q.y-22,'#6A4633',3);rr(c,q.x-4,q.y-40,8,9,2,s.hasKey?'#CFE0A4':'#553F35');}
 if(s.found<s.clues.length&&!s.hasKey&&i===s.keys[s.found]&&Math.hypot(p.x-q.x,p.y-q.y)<105){const yy=q.y-53+Math.sin(t*4)*3;circle(c,q.x-6,yy,6,'#F5D18B','#825A3E');line(c,q.x,yy,q.x+15,yy,'#F5D18B',5);line(c,q.x+12,yy,q.x+12,yy+6,'#F5D18B',4)}
 
 if(s.clues.slice(0,s.found).includes(i)){rr(c,q.x-21,q.y-49,42,31,6,'#AE754B','#F3CB88');rr(c,q.x-21,q.y-49,42,12,5,'#E4BA72');line(c,q.x,q.y-48,q.x,q.y-20,'#70533B',4);circle(c,q.x+28,q.y-18,10,'#557d5d');text(c,'✓',q.x+28,q.y-18,cream,13)}
 });s.players.forEach(v=>adventurer(c,{...v,grounded:true,vx:v.walking?100:0,face:v.faceX<0?-1:1,stride:v.stride||0},t,v.id===p.id));
}
function minimap(c,s,p,cam){const W=c.canvas.width,H=c.canvas.height,dim=E.GAME[s.game],w=Math.min(W*.27,H*.24),h=w*dim.h/dim.w,x=W-w-7,y=9,sc=w/dim.w;c.save();rr(c,x-4,y-4,w+8,h+8,7,'#11241eea','#d5e3cda0');c.translate(x,y);c.scale(sc,sc);
 if(s.game==='platform'){const l=E.LEVELS[s.level];E.platformSurfaces(s).forEach(([x,y,w])=>{c.fillStyle='#b8c99e';c.fillRect(x,y,w,13)});l.gates.forEach(g=>{if(!E.platformGateOpen(s,g)){c.fillStyle='#e9bb7f';c.fillRect(g.x-6,20,12,416)}});l.switches.forEach((v,i)=>circle(c,v.x,v.y-15,14,s.switches[i]?'#dce9a6':v.role===0?'#70b29a':'#e6a575'));circle(c,l.gate.x,l.gate.y-30,15,'#ead8a5')}
 if(s.game==='kitchen')E.KITCHEN.forEach(v=>{rr(c,v.x-28,v.y-20,56,40,7,'#dec69b');text(c,v.name.slice(0,1),v.x,v.y,'#26372c',28)});
 if(s.game==='treasure'){E.treasureMap(s).walls.forEach(v=>{c.fillStyle='#72936c';c.fillRect(...v)});E.treasureLandmarks(s).forEach((v,i)=>circle(c,v.x,v.y,16,s.clues.slice(0,s.found).includes(i)?'#91c981':'#e3c16e'))}
 c.strokeStyle='#f2eac5a0';c.lineWidth=5;c.strokeRect(cam.x,0,cam.w,cam.h);s.players.forEach(v=>circle(c,v.x,v.y,17,v.id===p.id?'#fff9dc':carColors[v.index]));c.restore()}
function draw(ctx,s,id,t=0,camera=null){if(!ctx||!s)return;const p=s.players.find(v=>v.id===id)||s.players[0];const {w,h}=E.GAME[s.game];ctx.save();ctx.clearRect(0,0,ctx.canvas.width,ctx.canvas.height);if(camera){ctx.scale(ctx.canvas.width/camera.w,ctx.canvas.height/camera.h);ctx.translate(-camera.x,-camera.y)}else ctx.scale(ctx.canvas.width/w,ctx.canvas.height/h);({merge,blocks:block,platform,race,kitchen,treasure})[s.game](ctx,s,p,t);ctx.restore();if(camera)minimap(ctx,s,p,camera)}
function loaded(img){return !img||img.complete?Promise.resolve():new Promise(resolve=>{img.addEventListener('load',resolve,{once:true});img.addEventListener('error',resolve,{once:true})})}
root.VTGameArt={draw,BLOCK,assetsReady:()=>ready(atlas)&&ready(sprites),gardenReady:()=>ready(gardenAtlas),assetsSettled:()=>Promise.all([loaded(atlas),loaded(sprites),loaded(gardenAtlas)])};
})(typeof globalThis!=='undefined'?globalThis:this);
