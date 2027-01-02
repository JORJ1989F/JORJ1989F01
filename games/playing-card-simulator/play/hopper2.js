GKEY='hopper2';
/* Pipe Hopper: side-scrolling platformer, 50 levels */
var T=16,VW=18,VH=15,W0=VW*T,H0=VH*T;
var LV={tiles:[],len:100,en:[],it:[],coins:[],cont:{},cam:0,flag:0,theme:0,time:200,pops:[]},PL={};
var THEMES=[['#6ec6ff','#d8f3ff','#8a5a2b','#5fbf4a'],['#ff9d6e','#ffe0b0','#7a4a2b','#9ac43a'],['#14163a','#2b2f66','#4a4a6a','#2f8f7a'],['#1b1b24','#2a2a38','#555566','#7a3a3a']];
function lvp(n){return {len:Math.min(260,96+n*3),gap:Math.min(6,2+Math.floor(n/10)),dens:.25+n*.012,time:Math.round(170+Math.min(n,50)*1.8),spiky:n>=6,bat:n>=15,theme:n%10===0?3:(n%4===3?2:n%4===1?1:0),boss:n%10===0}}
function solid(t){return t===1||t===2||t===3||t===4||t===5||t===6}
function tileAt(x,y){if(x<0)return 4;if(x>=LV.len)return 4;if(y<0)return 0;if(y>=VH)return 0;return LV.tiles[x][y]}
function gen(n){var p=lvp(n),r=A.rnd(n*6007+11),len=p.len;LV.len=len;LV.theme=p.theme;LV.en=[];LV.it=[];LV.coins=[];LV.cont={};LV.pops=[];LV.cam=0;LV.time=p.time;LV.tiles=[];
  for(var x=0;x<len;x++){var col=new Array(VH).fill(0);col[12]=col[13]=col[14]=1;LV.tiles.push(col)}
  var x2=12;while(x2<len-14){var roll=r(),d=n/50;
    if(roll<.18+d*.08){var w=2+Math.floor(r()*(p.gap-1));for(var i=0;i<w;i++){LV.tiles[x2+i][12]=LV.tiles[x2+i][13]=LV.tiles[x2+i][14]=0}
      if(w>=4&&n<35){for(var j=0;j<2;j++)LV.tiles[x2+1+j][9]=2;LV.coins.push([x2+w/2,8])}x2+=w+3+Math.floor(r()*2)}
    else if(roll<.36){var h=2+Math.floor(r()*2);for(var a=0;a<2;a++)for(var b=0;b<h;b++)LV.tiles[x2+a][11-b]=5;x2+=5}
    else if(roll<.46){var s=3+Math.floor(r()*2);for(var k=0;k<s;k++)for(var m=0;m<=k;m++)LV.tiles[x2+k][11-m]=4;x2+=s+2}
    else if(roll<.7){var bl=3+Math.floor(r()*4),yy=r()<.5?8:9;for(var q=0;q<bl;q++){var tt=(q%2===1&&r()<.7)?3:2;LV.tiles[x2+q][yy]=tt;if(tt===3)LV.cont[(x2+q)+','+yy]=r()<.25?'m':'c'}
      if(r()<.5)for(var c2=0;c2<bl;c2++)LV.coins.push([x2+c2+.5,yy-2]);
      if(r()<.5)LV.en.push(mkEn(x2+1,11,'walk',n,r));x2+=bl+2}
    else{var ne=1+(r()<p.dens?1:0);for(var e=0;e<ne;e++){var ty=r();LV.en.push(mkEn(x2+e*2,11,ty<.2&&p.spiky?'spike':ty<.3&&p.bat?'bat':'walk',n,r))}x2+=4+Math.floor(r()*3)}}
  if(p.boss){for(var u=0;u<5;u++)LV.en.push(mkEn(len-30+u*4,11,'spike',n,r))}
  LV.flag=len-6;for(var f=0;f<9;f++)LV.tiles[LV.flag][11-f]=0;
  for(var z=len-12;z<len;z++){LV.tiles[z][12]=LV.tiles[z][13]=LV.tiles[z][14]=1}
  LV.en=LV.en.filter(function(e){var col=LV.tiles[Math.floor(e.x/T)];return e.type==='bat'||!col||col[12]===1||e.y<12*T})}
function mkEn(cx,cy,type,n,r){var e={x:cx*T+2,y:cy*T-(type==='bat'?60-Math.floor(r()*40):0)+(type==='bat'?0:0),type:type,w:12,h:12,vx:-(22+n*.5),vy:0,dead:0,base:0,t:r()*6};if(type==='bat'){e.by=e.y;e.vx=-40}if(type==='spike'){e.h=13;e.vx*=.8}return e}
function body(b,dt,bump){var hit={x:0,y:0};
  b.x+=b.vx*dt;var x0=Math.floor(b.x/T),x1=Math.floor((b.x+b.w-.01)/T),y0=Math.floor(b.y/T),y1=Math.floor((b.y+b.h-.01)/T);
  for(var tx=x0;tx<=x1;tx++)for(var ty=y0;ty<=y1;ty++)if(solid(tileAt(tx,ty))){if(b.vx>0){b.x=tx*T-b.w-.01;hit.x=1}else if(b.vx<0){b.x=(tx+1)*T+.01;hit.x=-1}b.vx=b.vx;}
  b.y+=b.vy*dt;x0=Math.floor(b.x/T);x1=Math.floor((b.x+b.w-.01)/T);y0=Math.floor(b.y/T);y1=Math.floor((b.y+b.h-.01)/T);
  for(var tx2=x0;tx2<=x1;tx2++)for(var ty2=y0;ty2<=y1;ty2++)if(solid(tileAt(tx2,ty2))){if(b.vy>0){b.y=ty2*T-b.h-.01;hit.y=1;b.vy=0}else if(b.vy<0){b.y=(ty2+1)*T+.01;hit.y=-1;b.vy=0;if(bump)bump(tx2,ty2)}}
  return hit}
function bumpTile(tx,ty){var t=tileAt(tx,ty);
  if(t===3){LV.tiles[tx][ty]=6;var c=LV.cont[tx+','+ty];if(c==='m'&&!PL.big){LV.it.push({x:tx*T+2,y:(ty-1)*T,w:12,h:12,vx:40,vy:-80,type:'m'})}else{A.score+=100;PL.coins++;LV.pops.push({x:tx*T+8,y:ty*T-4,t:.6,s:'+100'});coinUp()}}
  else if(t===2){if(PL.big){LV.tiles[tx][ty]=0;A.score+=50;LV.pops.push({x:tx*T+8,y:ty*T,t:.5,s:'💥'})}}}
function coinUp(){if(PL.coins>=100){PL.coins-=100;A.lives++;LV.pops.push({x:PL.x,y:PL.y-10,t:1,s:'1UP'})}}
function respawn(){PL.x=3*T;PL.y=10*T;PL.vx=0;PL.vy=0;PL.w=12;PL.h=big()?22:14;PL.inv=1.5;PL.face=1;LV.cam=0}
function big(){return PL.big}
var SONG_H={tempo:150,wave:'square',lead:[72,0,72,0,72,0,76,0,79,0,0,0,67,0,0,0,64,0,0,67,0,0,64,0,60,0,62,64,0,0,0,0],bass:[48,0,55,0,48,0,55,0,43,0,50,0,43,0,50,0,41,0,48,0,41,0,48,0,43,0,50,0,48,0,0,0],drum:[2,0,1,0,2,0,1,1]};
var BASE={song:SONG_H,name:'Pipe Hopper',emoji:'🍄',tag:'Run and jump through 50 side-scrolling levels to the flagpole.',W:W0,H:H0,
 ctl:[['l','','◀','tall'],['r','','▶','tall'],['b','Run','💨','tall'],['a','Jump','⬆','tall big']],
 how:'<p><b>Goal:</b> reach the flagpole at the end of each level before time runs out.</p><p><b>Controls:</b> ◀ ▶ to move, hold 💨 to run, ⬆ to jump (hold for a higher jump). Stomp the blobs from above; spiky shells hurt if you land on them. Bump blocks from below for coins and power-ups. Mushrooms make you big so you can smash bricks and survive a hit. 100 coins give an extra life.</p>',
 lvInfo:function(n){var p=lvp(n);return p.len+' tiles, '+p.time+'s'+(p.spiky?', spiky shells':'')+(p.bat?', bats':'')+(p.boss?' · CASTLE':'')},
 start:function(n){PL={big:PL&&PL.big&&0,coins:0,face:1,t:0};gen(n);PL.big=false;respawn()},
 update:function(dt){var p=PL,run=A.inp.b?1:0,tgt=(A.inp.r?1:0)-(A.inp.l?1:0),mx=run?140:92;LV.time-=dt;if(LV.time<=0){return die()}
  if(p.inv>0)p.inv-=dt;
  var acc=(p.vy===0?620:380)*dt;if(tgt){p.vx+=tgt*acc;p.face=tgt}else{var f=(p.vy===0?700:150)*dt;p.vx=Math.abs(p.vx)<=f?0:p.vx-Math.sign(p.vx)*f}p.vx=A.clamp(p.vx,-mx,mx);
  p.coy=(p.coy||0)-dt;if(p.ground)p.coy=.09;
  if(p.jreq>0){p.jreq-=dt;if(p.coy>0){p.vy=-285-(Math.abs(p.vx)>100?20:0);p.coy=0;p.jreq=0;p.ground=false;p.jump=1}}
  var g=(p.vy<0&&A.inp.a)?560:1000;p.vy=Math.min(p.vy+g*dt,420);
  var h=body(p,dt,bumpTile);p.ground=h.y===1;if(p.ground)p.jump=0;
  if(p.x<LV.cam)p.x=LV.cam;if(p.y>VH*T+20)return die();
  LV.cam=A.clamp(Math.max(LV.cam,p.x-W0*.4),0,LV.len*T-W0);
  // enemies
  LV.en.forEach(function(e){if(e.dead){e.dead-=dt;return}if(Math.abs(e.x-p.x)>W0+40)return;e.t+=dt;
    if(e.type==='bat'){e.x+=e.vx*dt;e.y=e.by+Math.sin(e.t*3)*18}else{e.vy=Math.min((e.vy||0)+900*dt,400);var hh=body(e,dt);if(hh.x)e.vx=-e.vx;if(e.y>VH*T+30)e.dead=.01;
      if(e.type==='walk'&&hh.y===1){var ax=Math.floor((e.x+(e.vx>0?e.w+2:-2))/T),ay=Math.floor((e.y+e.h+2)/T);if(!solid(tileAt(ax,ay)))e.vx=-e.vx}}
    if(p.inv<=0&&!p.dead&&ov(p,e)){var fall=p.vy>40&&(p.y+p.h-e.y)<10;
      if(fall&&e.type!=='spike'){e.dead=.3;p.vy=-190-(A.inp.a?80:0);A.score+=100;A.sfx('stomp');LV.pops.push({x:e.x,y:e.y,t:.5,s:'+100'})}
      else if(fall&&e.type==='spike'){hurt()}else hurt()}});
  LV.en=LV.en.filter(function(e){return !(e.dead&&e.dead<=0.001)});
  LV.it.forEach(function(it){it.vy=Math.min((it.vy||0)+900*dt,300);var hh=body(it,dt);if(hh.x)it.vx=-it.vx;if(ov(p,it)){it.got=1;if(!p.big){p.big=true;p.y-=8;p.h=22}A.score+=200;LV.pops.push({x:it.x,y:it.y,t:.6,s:'BIG!'})}});LV.it=LV.it.filter(function(i){return !i.got&&i.y<VH*T+30});
  LV.coins=LV.coins.filter(function(c){if(Math.abs(c[0]*T-p.x-6)<10&&Math.abs(c[1]*T-p.y-p.h/2)<14){A.score+=50;p.coins++;A.sfx('coin');coinUp();return false}return true});
  LV.pops.forEach(function(q){q.t-=dt;q.y-=20*dt});LV.pops=LV.pops.filter(function(q){return q.t>0});
  if(p.x+p.w>LV.flag*T){var hgt=A.clamp(Math.round((12*T-p.y)/T),0,9);A.score+=100*hgt+Math.round(LV.time)*5;A.win()}
 },
 press:function(k){if(k==='a'){PL.jreq=.12;A.sfx('hop')}},release:function(k){},
 drag:function(x,y,m){if(m==='down'){PL.jreq=.12;A.inp.a=true}else if(m==='up'){A.inp.a=false}},
 draw:function(c){var th=THEMES[LV.theme]||THEMES[0],cam=Math.round(LV.cam);
  var gr=c.createLinearGradient(0,0,0,H0);gr.addColorStop(0,th[0]);gr.addColorStop(1,th[1]);c.fillStyle=gr;c.fillRect(0,0,W0,H0);
  c.fillStyle='rgba(255,255,255,.55)';for(var i=0;i<6;i++){var cx=((i*170-cam*.3)%(W0+120)+W0+120)%(W0+120)-40;c.beginPath();c.ellipse(cx,34+(i%3)*20,26,9,0,0,7);c.fill()}
  c.fillStyle=LV.theme===2||LV.theme===3?'#262b55':'#4aa66a';for(var j=0;j<5;j++){var hx=((j*210-cam*.5)%(W0+240)+W0+240)%(W0+240)-60;c.beginPath();c.moveTo(hx,12*T);c.lineTo(hx+50,12*T-46);c.lineTo(hx+100,12*T);c.fill()}
  var x0=Math.floor(cam/T),x1=Math.min(LV.len-1,x0+VW+1);
  for(var x=x0;x<=x1;x++)for(var y=0;y<VH;y++){var t=LV.tiles[x]&&LV.tiles[x][y];if(!t)continue;var px=x*T-cam,py=y*T;
    if(t===1){c.fillStyle=th[2];c.fillRect(px,py,T,T);if(y===12){c.fillStyle=th[3];c.fillRect(px,py,T,4)}c.fillStyle='rgba(0,0,0,.15)';c.fillRect(px+T-1,py,1,T)}
    else if(t===2){c.fillStyle='#c0693c';c.fillRect(px,py,T,T);c.fillStyle='#8a4524';c.fillRect(px,py+7,T,1);c.fillRect(px+7,py,1,7);c.fillRect(px+3,py+8,1,8);c.fillRect(px+11,py+8,1,8)}
    else if(t===3){c.fillStyle='#ffc83d';c.fillRect(px,py,T,T);c.fillStyle='#b8860b';c.strokeStyle='#b8860b';c.strokeRect(px+.5,py+.5,T-1,T-1);c.fillStyle='#fff';c.font='bold 12px Rokkitt,Georgia,serif';c.textAlign='center';c.fillText('?',px+8,py+12)}
    else if(t===4){c.fillStyle='#9aa0ad';c.fillRect(px,py,T,T);c.fillStyle='#c9ced9';c.fillRect(px,py,T,2);c.fillStyle='#6b7080';c.fillRect(px,py+T-2,T,2)}
    else if(t===5){c.fillStyle='#17a89a';c.fillRect(px,py,T,T);c.fillStyle='#4ed6c8';c.fillRect(px,py,3,T);c.fillStyle='#0e6f66';c.fillRect(px+T-3,py,3,T);if(!LV.tiles[x][y-1]){c.fillStyle='#17a89a';c.fillRect(px-1,py,T+2,6)}}
    else if(t===6){c.fillStyle='#8a7a5a';c.fillRect(px,py,T,T)}}
  c.fillStyle='#fff';c.fillRect(LV.flag*T-cam+6,12*T-9*T,3,9*T);c.fillStyle='#f25f5c';c.beginPath();c.moveTo(LV.flag*T-cam+9,3*T);c.lineTo(LV.flag*T-cam+31,3*T+8);c.lineTo(LV.flag*T-cam+9,3*T+16);c.fill();c.fillStyle='#ffd166';c.beginPath();c.arc(LV.flag*T-cam+7.5,3*T-3,3.5,0,7);c.fill();
  c.fillStyle='#ffd23d';LV.coins.forEach(function(q){c.beginPath();c.ellipse(q[0]*T-cam,q[1]*T,4*Math.abs(Math.cos(A.t*4)),6,0,0,7);c.fill()});
  LV.en.forEach(function(e){var px=e.x-cam;if(px<-20||px>W0+20)return;
    if(e.type==='walk'){c.fillStyle='#6fd36f';c.beginPath();c.ellipse(px+6,e.y+(e.dead?9:6),7,e.dead?3:6.5,0,0,7);c.fill();if(!e.dead){c.fillStyle='#fff';c.fillRect(px+2,e.y+2,3,4);c.fillRect(px+7,e.y+2,3,4);c.fillStyle='#111';c.fillRect(px+3,e.y+4,1.5,2);c.fillRect(px+8,e.y+4,1.5,2);c.fillStyle='#3b8f3b';c.fillRect(px+1+Math.sin(A.t*10)*1,e.y+10,4,2);c.fillRect(px+7-Math.sin(A.t*10)*1,e.y+10,4,2)}}
    else if(e.type==='spike'){c.fillStyle='#8e44ad';c.beginPath();c.arc(px+6,e.y+8,6.5,Math.PI,0);c.fill();c.fillRect(px-.5,e.y+8,13,5);c.fillStyle='#f1c40f';for(var s=0;s<3;s++){c.beginPath();c.moveTo(px+1+s*4,e.y+3);c.lineTo(px+3+s*4,e.y-3);c.lineTo(px+5+s*4,e.y+3);c.fill()}}
    else{c.fillStyle='#4a2f6b';c.beginPath();c.ellipse(px+6,e.y+6,6,4,0,0,7);c.fill();var w=Math.sin(A.t*18)*5;c.fillRect(px-4,e.y+4-w,5,3);c.fillRect(px+11,e.y+4-w,5,3);c.fillStyle='#f55';c.fillRect(px+3,e.y+4,2,2);c.fillRect(px+7,e.y+4,2,2)}});
  LV.it.forEach(function(i){c.fillStyle='#ff6b6b';c.beginPath();c.arc(i.x-cam+6,i.y+5,6.5,Math.PI,0);c.fill();c.fillStyle='#fff';c.fillRect(i.x-cam+3,i.y+5,6,6);c.fillStyle='#fff';c.fillRect(i.x-cam+3,i.y,2,2)});
  var p=PL;if(!(p.inv>0&&Math.floor(A.t*16)%2)){var px2=p.x-cam,py2=p.y;c.fillStyle='#2e86de';c.fillRect(px2+1,py2+p.h*.45,10,p.h*.55);c.fillStyle='#f6c28b';c.beginPath();c.arc(px2+6,py2+p.h*.28,5.5,0,7);c.fill();c.fillStyle='#e84393';c.fillRect(px2,py2+p.h*.12-2,12,4);c.fillRect(px2+(p.face>0?5:-2),py2+p.h*.12,9,3);c.fillStyle='#111';c.fillRect(px2+(p.face>0?7:3),py2+p.h*.25,2,3);
    var lg=p.ground?Math.sin(A.t*20)*(Math.abs(p.vx)>10?3:0):0;c.fillStyle='#7a3b12';c.fillRect(px2+1+lg,py2+p.h-3,4,3);c.fillRect(px2+7-lg,py2+p.h-3,4,3)}
  LV.pops.forEach(function(q){c.fillStyle='#fff';c.font='bold 9px Rokkitt,Georgia,serif';c.textAlign='center';c.fillText(q.s,q.x-cam,q.y)});
  c.fillStyle='rgba(0,0,0,.45)';c.fillRect(0,0,W0,13);c.fillStyle='#fff';c.font='bold 9px Rokkitt,Georgia,serif';c.textAlign='left';c.fillText('🪙 '+(PL.coins||0),4,10);c.textAlign='center';c.fillText('Time '+Math.max(0,Math.ceil(LV.time)),W0/2,10);c.textAlign='right';c.fillText(Math.round(LV.cam/(LV.len*T-W0+1)*100)+'%',W0-4,10)}};
function ov(a,b){return a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y}
function hurt(){if(PL.inv>0)return;if(PL.big){PL.big=false;PL.h=14;PL.y+=8;PL.inv=1.6;return}die()}
function die(){if(A.state!=='play')return;if(A.hurt())return;var keep=PL.coins;gen(A.level);PL.big=false;PL.coins=keep;respawn()}

/* ===== Pipe Hopper 2: grab & throw ===== */
LV.veg=[];LV.thr=[];LV.proj=[];LV.cher=[];LV.fb=[];LV.plants=[];LV.boss=null;
var CH=[['Marco','#e63946',1,1,1],['Lui','#2fa84f',1.14,.95,1],['Toadie','#4a6fe3',1,1.2,1],['Peachy','#ff7eb6',1,1,1]];
var VEG=['🥕','🍅','🧅','🥚'];
var SONG2={tempo:132,wave:'square',lead:[72,0,74,76,0,79,0,76,77,0,76,74,0,72,0,0,79,0,81,83,0,84,0,83,79,0,76,74,0,72,0,0],bass:[48,0,48,0,53,0,53,0,55,0,55,0,48,0,48,0,48,0,48,0,53,0,53,0,55,0,55,0,48,0,48,0],drum:[2,0,1,0,2,1,1,0]};
function chr(){return CH[(ST.char|0)%4]||CH[0]}
function extras(n){var r=A.rnd(n*733+5);LV.veg=[];LV.thr=[];LV.proj=[];LV.cher=LV.coins;LV.coins=[];LV.boss=null;
  for(var x=16;x<LV.len-14;x+=9+Math.floor(r()*6)){var col=LV.tiles[x];if(col&&col[12]===1&&!col[11])LV.veg.push({x:x*T+3,y:12*T-10,w:10,h:10,k:Math.floor(r()*3)})}
  LV.en.forEach(function(e){e.v0=e.vx;e.sh=1+r()*1.5;e.st=r()*2});
  if(n%10===0){LV.en=LV.en.filter(function(e){return e.x<(LV.len-34)*T});LV.boss={x:(LV.len-16)*T,y:12*T-24,w:20,h:24,hp:3,t:0,inv:0,dead:0}}
  PL.held=null;PL.star=0;PL.hov=0}
function die(){if(A.state!=='play')return;if(A.hurt())return;var keep=PL.coins,kc=PL.cher||0;gen(A.level);PL.big=false;PL.coins=keep;respawn();extras(A.level);PL.cher=kc}
function pop(x,y,s){LV.pops.push({x:x,y:y,t:.6,s:s})}
function grab(){var p=PL;if(A.state!=='play'||!LV.veg)return;
  if(p.held){var h=p.held;p.held=null;LV.thr.push({x:p.x+(p.face>0?5:-9),y:p.y-6,w:10,h:10,vx:p.face*195+p.vx*.3,vy:-80,life:3,k:h.k,src:h.e||null,pierce:h.e?3:1});A.sfx('shoot');return}
  var best=null,bd=1e9,cands=[];LV.veg.forEach(function(v){cands.push({o:v,t:0})});LV.en.forEach(function(e){if(e.stun>0&&!e.dead)cands.push({o:e,t:1})});LV.proj.forEach(function(q){if(q.boss)cands.push({o:q,t:2})});
  cands.forEach(function(c){var o=c.o,d=Math.abs(o.x+o.w/2-p.x-p.w/2)+Math.abs(o.y+o.h/2-p.y-p.h/2)*.7;if(d<28&&d<bd){bd=d;best=c}});
  if(best){var o=best.o;if(best.t===0){LV.veg=LV.veg.filter(function(v){return v!==o});p.held={k:o.k}}else if(best.t===1){LV.en=LV.en.filter(function(v){return v!==o});p.held={k:4,e:o}}else{LV.proj=LV.proj.filter(function(v){return v!==o});p.held={k:3}}A.sfx('pill')}}
function update2(dt){var p=PL,c=chr(),tgt=(A.inp.r?1:0)-(A.inp.l?1:0),mx=100*c[3],cam=LV.cam;LV.time-=dt;if(LV.time<=0)return die();
  if(p.inv>0)p.inv-=dt;if(p.star>0)p.star-=dt;
  var acc=(p.vy===0?640:400)*dt;if(tgt){p.vx+=tgt*acc;p.face=tgt}else{var f=(p.vy===0?720:150)*dt;p.vx=Math.abs(p.vx)<=f?0:p.vx-Math.sign(p.vx)*f}p.vx=A.clamp(p.vx,-mx,mx);
  p.coy=(p.coy||0)-dt;if(p.ground){p.coy=.09;p.hov=1.1}
  if(p.jreq>0){p.jreq-=dt;if(p.coy>0){p.vy=-285*c[2];p.coy=0;p.jreq=0;p.ground=false;A.sfx('hop')}}
  var g=(p.vy<0&&A.inp.a)?560:1000;p.vy=Math.min(p.vy+g*dt,420);
  if((ST.char|0)===3&&p.vy>0&&A.inp.a&&p.hov>0){p.hov-=dt;p.vy=Math.min(p.vy,55)}
  var h=body(p,dt,bumpTile);p.ground=h.y===1;
  if(p.x<LV.cam)p.x=LV.cam;if(p.y>VH*T+20)return die();
  LV.cam=A.clamp(Math.max(LV.cam,p.x-W0*.4),0,LV.len*T-W0);
  LV.en.forEach(function(e){if(e.dead){e.dead-=dt;return}if(Math.abs(e.x-p.x)>W0+40)return;e.t+=dt;
    if(e.stun>0){e.stun-=dt;e.vx=0;e.vy=Math.min((e.vy||0)+900*dt,400);body(e,dt);if(e.stun<=0){e.stun=0;e.vx=e.v0||-25}}
    else{if(e.type==='bat'){e.x+=e.vx*dt;e.y=e.by+Math.sin(e.t*3)*18}else{e.vy=Math.min((e.vy||0)+900*dt,400);var hh=body(e,dt);if(hh.x)e.vx=-e.vx;if(e.y>VH*T+30)e.dead=.01;
        if(e.type==='walk'&&hh.y===1){var ax=Math.floor((e.x+(e.vx>0?e.w+2:-2))/T),ay=Math.floor((e.y+e.h+2)/T);if(!solid(tileAt(ax,ay)))e.vx=-e.vx}}
      if(e.type==='spike'){e.sh-=dt;if(e.sh<=0&&Math.abs(e.x-p.x)<150){e.sh=2.3;var d=p.x<e.x?-1:1;LV.proj.push({x:e.x+(d>0?10:-4),y:e.y+4,w:6,h:6,vx:d*95,vy:0});A.sfx('laser')}}}
    if(!p.dead&&ov(p,e)&&e.stun<=0){
      if(p.star>0){e.dead=.3;A.score+=200;pop(e.x,e.y,'+200');A.sfx('boom')}
      else{var fall=p.vy>40&&(p.y+p.h-e.y)<10;
        if(fall&&e.type==='bat'){e.dead=.3;p.vy=-190;A.score+=100;pop(e.x,e.y,'+100');A.sfx('stomp')}
        else if(fall){e.stun=4.5;e.vx=0;p.vy=-200-(A.inp.a?80:0);A.score+=100;pop(e.x,e.y-6,'STUN!');A.sfx('stomp')}
        else if(p.inv<=0)hurt()}}});
  LV.en=LV.en.filter(function(e){return !(e.dead&&e.dead<=0.001)});
  var b=LV.boss;if(b&&!b.dead){b.t+=dt;if(b.inv>0)b.inv-=dt;if(Math.abs(b.x-p.x)<W0){if(b.t>2.1){b.t=0;LV.proj.push({x:b.x-8,y:b.y+8,w:8,h:8,vx:-80,vy:0,boss:1});A.sfx('laser')}}if(ov(p,b)&&p.inv<=0&&p.star<=0)hurt()}
  LV.proj.forEach(function(q){q.x+=q.vx*dt;if(solid(tileAt(Math.floor((q.x+3)/T),Math.floor((q.y+3)/T)))||Math.abs(q.x-p.x)>W0+30)q.dead=1;
    if(!q.dead&&ov(p,q)&&!p.dead){if(p.star>0){q.dead=1}else if(p.inv<=0){q.dead=1;hurt()}}});LV.proj=LV.proj.filter(function(q){return !q.dead});
  LV.thr.forEach(function(t){t.vy+=650*dt;t.x+=t.vx*dt;t.y+=t.vy*dt;t.life-=dt;var tx=Math.floor((t.x+5)/T),ty=Math.floor((t.y+5)/T),tl=tileAt(tx,ty);
    if(solid(tl)){if(tl===2){LV.tiles[tx][ty]=0;A.score+=50;pop(tx*T+8,ty*T,'💥');A.burst(tx*T+8-LV.cam,ty*T+8,'#c0693c',8,70)}t.dead=1;A.sfx('bump')}
    LV.en.forEach(function(e){if(!t.dead&&!e.dead&&e!==t.src&&ov(t,e)){e.dead=.3;A.score+=200;pop(e.x,e.y,'+200');A.sfx('boom');A.burst(e.x-LV.cam+6,e.y+6,'#ffd166',8,70);if(--t.pierce<=0)t.dead=1}});
    var bb=LV.boss;if(bb&&!bb.dead&&!t.dead&&ov(t,bb)&&bb.inv<=0){t.dead=1;bb.hp--;bb.inv=1.1;A.sfx('hit');A.shake(5);pop(bb.x,bb.y-4,'OUCH!');if(bb.hp<=0){bb.dead=1;A.score+=1000;A.sfx('win');A.burst(bb.x-LV.cam+10,bb.y+10,'#ff7eb6',22,110)}}
    if(t.life<=0)t.dead=1});LV.thr=LV.thr.filter(function(t){return !t.dead});
  LV.it.forEach(function(it){it.vy=Math.min((it.vy||0)+900*dt,300);var hh=body(it,dt);if(hh.x)it.vx=-it.vx;if(ov(p,it)){it.got=1;if(!p.big){p.big=true;p.y-=8;p.h=22}A.score+=200;pop(it.x,it.y,'BIG!');A.sfx('power')}});LV.it=LV.it.filter(function(i){return !i.got});
  LV.cher=LV.cher.filter(function(q){if(Math.abs(q[0]*T-p.x-6)<11&&Math.abs(q[1]*T-p.y-p.h/2)<15){A.score+=50;p.cher=(p.cher||0)+1;A.sfx('coin');if(p.cher>=5){p.cher=0;p.star=8;A.banner('⭐ STAR POWER!',1.2);A.sfx('power')}return false}return true});
  LV.pops.forEach(function(q){q.t-=dt;q.y-=20*dt});LV.pops=LV.pops.filter(function(q){return q.t>0});
  if(p.x+p.w>LV.flag*T){if(LV.boss&&!LV.boss.dead){p.x=LV.flag*T-p.w-1;p.vx=0;if(!LV.wt||A.t-LV.wt>2.5){LV.wt=A.t;A.float(W0/2,60,'Beat the boss first!','#ffd166')}}
    else{var hgt=A.clamp(Math.round((12*T-p.y)/T),0,9);A.score+=100*hgt+Math.round(LV.time)*5;A.win()}}}
var GAME=Object.assign({},BASE,{name:'Pipe Hopper 2',emoji:'🥕',tag:'Pluck veggies, stomp-stun, then grab and THROW everything. 50 levels, 4 heroes.',song:SONG2,
 ctl:[['l','','◀','tall'],['r','','▶','tall'],['b','Grab','🥕','tall'],['a','Jump','⬆','tall big']],
 how:'<p><b>Goal:</b> reach the flag. Boss levels (every 10th) hide a spitting boss: catch or throw things at it 3 times.</p><p><b>Grab &amp; throw:</b> 🥕 picks up a veggie, a stunned enemy or a boss egg; press again to throw. Thrown things beat enemies and smash bricks. Jump on an enemy to stun it (it can then be grabbed). Spiky shooters fire sparks.</p><p><b>Cherries:</b> collect 5 for ⭐ star power. <b>Heroes</b> (in menu): Lui jumps high, Toadie is fast, Peachy hovers while you hold Jump.</p>',
 opts:function(){return seg('char','Hero','Each one plays differently',[[0,'Marco'],[1,'Lui'],[2,'Toadie'],[3,'Peachy']])},
 start:function(n){if(ST.char===undefined)ST.char=0;BASE.start(n);extras(n);PL.cher=0},
 update:update2,press:function(k){if(k==='a')PL.jreq=.12;else if(k==='b')grab()},release:function(){},
 drag:function(x,y,m){if(m==='down'){PL.jreq=.12;A.inp.a=true}else if(m==='up'){A.inp.a=false}},
 lvInfo:function(n){return BASE.lvInfo(n)+' · stun & throw'},
 draw:function(c){BASE.draw(c);var cam=Math.round(LV.cam),p=PL,ch=chr();c.font='12px Rokkitt,Georgia,serif';c.textAlign='center';
  LV.veg.forEach(function(v){c.fillText(VEG[v.k],v.x-cam+5,v.y+10)});
  LV.cher.forEach(function(q){c.fillText('🍒',q[0]*T-cam,q[1]*T+4)});
  LV.en.forEach(function(e){if(e.stun>0){c.fillStyle='rgba(0,0,0,.35)';c.fillRect(e.x-cam,e.y+e.h-3,12,3);c.fillText('💫',e.x-cam+6,e.y-2)}});
  LV.proj.forEach(function(q){c.fillStyle=q.boss?'#fff':'#ff9f1c';c.beginPath();c.arc(q.x-cam+4,q.y+4,q.boss?5:3.5,0,7);c.fill();if(q.boss){c.fillStyle='#ffd166';c.fillRect(q.x-cam+1,q.y+3,6,2)}});
  LV.thr.forEach(function(t){c.fillText(t.src?'😠':VEG[t.k],t.x-cam+5,t.y+10)});
  var b=LV.boss;if(b&&!b.dead){var bx=b.x-cam,by=b.y+Math.sin(A.t*4)*2;if(!(b.inv>0&&Math.floor(A.t*14)%2)){c.fillStyle='#ff7eb6';c.beginPath();c.ellipse(bx+10,by+13,10,11,0,0,7);c.fill();c.fillStyle='#fff';c.fillRect(bx+1,by+8,5,6);c.fillStyle='#111';c.fillRect(bx+3,by+9,2,3);c.fillStyle='#ff4d8d';c.fillRect(bx+6,by-2,8,4);c.fillStyle='#ffd166';c.fillRect(bx-4,by+12,6,5)}
    for(var i=0;i<b.hp;i++){c.fillStyle='#f25f5c';c.fillRect(bx+2+i*6,by-8,5,4)}}
  if(!(p.inv>0&&Math.floor(A.t*16)%2)){var px=p.x-cam;c.fillStyle=ch[1];c.fillRect(px+1,p.y+p.h*.45,10,p.h*.55);c.fillRect(px,p.y+p.h*.05,12,4);if(p.star>0){c.strokeStyle='hsl('+(A.t*600%360)+',100%,60%)';c.lineWidth=2;c.strokeRect(px-1,p.y-1,14,p.h+2);c.lineWidth=1}}
  if(p.held){var hx=p.x-cam+6,hy=p.y-3;c.font='13px Rokkitt,Georgia,serif';c.fillText(p.held.e?'😠':VEG[p.held.k],hx,hy)}
  c.font='bold 9px Rokkitt,Georgia,serif';c.fillStyle='#fff';c.textAlign='left';c.fillText('🍒 '+(p.cher||0)+'/5'+(p.star>0?' ⭐'+Math.ceil(p.star):''),50,10)}});

/* touch gestures for Pipe Hopper 1-3: swipe up = jump, swipe left/right = move, press & hold = grab / run */
(function(){
var S={on:0,x:0,y:0,t:0,l:0,r:0,hold:0,moved:0,jump:0,ht:0},DZ=10,UP=12;
function dir(l,r){if(S.l&&!l){A.release('l');S.l=0}if(S.r&&!r){A.release('r');S.r=0}if(l&&!S.l){A.press('l');S.l=1}if(r&&!S.r){A.press('r');S.r=1}}
function clear(){clearTimeout(S.ht);dir(0,0);if(S.hold){A.release('b');S.hold=0}if(S.jump){A.release('a');S.jump=0}}
GAME.drag=function(x,y,m){
  if(m==='down'){clear();S.on=1;S.x=x;S.y=y;S.t=performance.now();S.moved=0;S.ht=setTimeout(function(){if(S.on&&!S.hold){S.hold=1;A.press('b');if(window.navigator.vibrate)try{navigator.vibrate(12)}catch(e){}}},280);return}
  if(m==='move'&&S.on){var dx=x-S.x,dy=y-S.y;
    if(dy<-UP&&-dy>Math.abs(dx)*.7&&!S.jump){S.jump=1;S.moved=1;clearTimeout(S.ht);A.press('a')}
    if(Math.abs(dx)>DZ){S.moved=1;clearTimeout(S.ht);dir(dx<0,dx>0)}else if(S.l||S.r){dir(0,0)}
    return}
  if(m==='up'){var tap=S.on&&!S.moved&&!S.hold&&performance.now()-S.t<260;S.on=0;clear();if(tap){A.press('a');setTimeout(function(){A.release('a')},110)}}
};
GAME.how=(GAME.how||'')+'<p><b>Touch:</b> swipe up to jump, swipe left or right to move (keep your finger down to keep going), press and hold to grab or run. Tap to jump.</p>';
})();

A.init(GAME);
