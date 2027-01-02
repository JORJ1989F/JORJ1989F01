GKEY='hopper3';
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

/* ===== Pipe Hopper 3: power-ups, P-meter flight, shells, plants, bosses ===== */
LV.veg=[];LV.thr=[];LV.proj=[];LV.cher=[];LV.fb=[];LV.plants=[];LV.boss=null;
var SONG3={tempo:144,wave:'square',lead:[76,0,79,0,83,0,79,0,77,0,81,0,84,0,81,0,79,0,83,0,86,0,83,0,84,0,83,0,79,0,76,0],bass:[52,0,52,0,59,0,59,0,53,0,53,0,60,0,60,0,55,0,55,0,62,0,62,0,48,0,55,0,52,0,52,0],drum:[2,1,1,1,2,1,2,1]};
function extras(n){var r=A.rnd(n*911+7);LV.fb=[];LV.plants=[];LV.boss=null;
  LV.en.forEach(function(e){e.v0=e.vx;if(e.type==='walk'&&n>=3&&r()<.35)e.kp=1});
  for(var x=1;x<LV.len;x++)for(var y=1;y<12;y++)if(LV.tiles[x][y]===5&&!LV.tiles[x][y-1]&&(!LV.tiles[x-1]||LV.tiles[x-1][y]!==5)&&n>=2&&r()<.55){LV.plants.push({cx:(x+1)*T,ty:y*T,t:r()*6,dead:0})}
  if(n%10===0){LV.en=LV.en.filter(function(e){return e.x<(LV.len-34)*T});LV.boss={x:(LV.len-18)*T,y:10*T,w:16,h:16,vx:-55,vy:0,hp:3,inv:0,t:0,dead:0}}
  PL.pw=PL.pw||0;PL.pm=0;PL.flyT=0;PL.spin=0}
function pw(){return PL.pw||0}
function hurt(){if(PL.inv>0)return;A.sfx('hit');if(PL.pw>=2){PL.pw=1;PL.inv=1.6;return}if(PL.big){PL.big=false;PL.pw=0;PL.h=14;PL.y+=8;PL.inv=1.6;return}die()}
function die(){if(A.state!=='play')return;if(A.hurt())return;var keep=PL.coins;gen(A.level);PL.big=false;PL.pw=0;PL.coins=keep;respawn();extras(A.level)}
function pop(x,y,s){LV.pops.push({x:x,y:y,t:.6,s:s})}
function bump3(tx,ty){var t=tileAt(tx,ty);
  if(t===3){LV.tiles[tx][ty]=6;var c=LV.cont[tx+','+ty];A.sfx('bump');if(c==='m'){var big=PL.big;LV.it.push({x:tx*T+2,y:(ty-1)*T,w:12,h:12,vx:40,vy:-80,type:big?(((tx+ty)%2)?'l':'f'):'m'})}else{A.score+=100;PL.coins++;pop(tx*T+8,ty*T-4,'+100');A.sfx('coin');if(PL.coins>=100){PL.coins-=100;A.lives++;pop(PL.x,PL.y-10,'1UP')}}}
  else if(t===2){if(PL.big){LV.tiles[tx][ty]=0;A.score+=50;pop(tx*T+8,ty*T,'💥');A.burst(tx*T+8-LV.cam,ty*T+8,'#c0693c',8,70);A.sfx('bump')}}}
function flap(){var p=PL;if(pw()===2&&!p.ground&&(p.pm>=1||p.flyT>0)){if(p.flyT<=0)p.flyT=5;p.vy=-125;A.sfx('hop');return true}return false}
function fire(){var p=PL;if(A.state!=='play')return;
  if(pw()===3&&LV.fb.length<2){LV.fb.push({x:p.x+(p.face>0?10:-2),y:p.y+8,w:6,h:6,vx:p.face*170,vy:20});A.sfx('shoot')}
  else if(pw()===2&&p.spin<=0){p.spin=.32;A.sfx('rot')}}
function update3(dt){var p=PL,tgt=(A.inp.r?1:0)-(A.inp.l?1:0),run=A.inp.b?1:0,full=p.pm>=1,mx=run?(full?172:136):90;LV.time-=dt;if(LV.time<=0)return die();
  if(p.inv>0)p.inv-=dt;if(p.spin>0)p.spin-=dt;
  var acc=(p.vy===0?600:380)*dt;if(tgt){p.vx+=tgt*acc;p.face=tgt}else{var f=(p.vy===0?680:150)*dt;p.vx=Math.abs(p.vx)<=f?0:p.vx-Math.sign(p.vx)*f}p.vx=A.clamp(p.vx,-mx,mx);
  if(p.ground){if(run&&Math.abs(p.vx)>=128)p.pm=Math.min(1.2,p.pm+dt/1.0);else p.pm=Math.max(0,p.pm-dt*.9);p.flyT=0}
  else if(p.flyT>0){p.flyT-=dt;p.pm=Math.max(.4,p.pm-dt*.05)}else p.pm=Math.max(0,p.pm-dt*.3);
  p.coy=(p.coy||0)-dt;if(p.ground)p.coy=.09;
  if(p.jreq>0){p.jreq-=dt;if(p.coy>0){p.vy=-285-(Math.abs(p.vx)>100?25:0)-(full?20:0);p.coy=0;p.jreq=0;p.ground=false;A.sfx('hop')}}
  var g=(p.vy<0&&A.inp.a)?560:1000;if(p.flyT>0)g=380;p.vy=Math.min(p.vy+g*dt,420);
  if(pw()===2&&p.vy>0&&A.inp.a&&!p.ground)p.vy=Math.min(p.vy,62);
  var h=body(p,dt,bump3);p.ground=h.y===1;
  if(p.x<LV.cam)p.x=LV.cam;if(p.y>VH*T+20)return die();if(p.y<-30){p.y=-30;p.vy=Math.max(p.vy,0)}
  LV.cam=A.clamp(Math.max(LV.cam,p.x-W0*.4),0,LV.len*T-W0);
  var reach=p.spin>0?{x:p.x-12,y:p.y-2,w:p.w+24,h:p.h+4}:null;
  LV.en.forEach(function(e){if(e.dead){e.dead-=dt;return}if(Math.abs(e.x-p.x)>W0+40)return;e.t+=dt;
    if(e.kick>0)e.kick-=dt;
    if(e.type==='bat'){e.x+=e.vx*dt;e.y=e.by+Math.sin(e.t*3)*18}else{e.vy=Math.min((e.vy||0)+900*dt,400);var hh=body(e,dt);if(hh.x){e.vx=-e.vx;if(e.shell)A.sfx('bump')}if(e.y>VH*T+30)e.dead=.01;
      if(e.type==='walk'&&!e.shell&&hh.y===1){var ax=Math.floor((e.x+(e.vx>0?e.w+2:-2))/T),ay=Math.floor((e.y+e.h+2)/T);if(!solid(tileAt(ax,ay)))e.vx=-e.vx}}
    if(e.shell&&e.vx){LV.en.forEach(function(o){if(o!==e&&!o.dead&&ov(e,o)){o.dead=.3;A.score+=200;pop(o.x,o.y,'+200');A.sfx('boom')}})}
    if(reach&&ov(reach,e)&&!e.dead){e.dead=.3;A.score+=100;pop(e.x,e.y,'+100');A.sfx('boom');A.burst(e.x-LV.cam+6,e.y+6,'#fff',6,60);return}
    if(!p.dead&&ov(p,e)){var fall=p.vy>40&&(p.y+p.h-e.y)<10;
      if(e.shell&&!e.vx){e.vx=(p.x+p.w/2<e.x+e.w/2?1:-1)*215;e.kick=.3;A.sfx('stomp');if(fall)p.vy=-170}
      else if(e.shell&&e.vx&&fall){e.vx=0;p.vy=-190;A.sfx('stomp')}
      else if(fall&&e.type!=='spike'){if(e.kp&&!e.shell){e.shell=1;e.h=10;e.y+=3;e.vx=0}else e.dead=.3;p.vy=-190-(A.inp.a?80:0);A.score+=100;pop(e.x,e.y,'+100');A.sfx('stomp')}
      else if(!(e.kick>0)&&p.inv<=0)hurt()}});
  LV.en=LV.en.filter(function(e){return !(e.dead&&e.dead<=0.001)});
  LV.plants.forEach(function(q){if(q.dead)return;q.t+=dt;var near=Math.abs(p.x+6-q.cx)<30,cyc=(q.t%3.2)/3.2,hh=near?0:(cyc<.5?Math.sin(cyc/.5*Math.PI)*16:0);q.h=hh;
    if(hh>5&&ov(p,{x:q.cx-6,y:q.ty-hh,w:12,h:hh})&&p.inv<=0)hurt();if(reach&&hh>3&&ov(reach,{x:q.cx-6,y:q.ty-hh,w:12,h:hh})){q.dead=1;A.score+=150;A.sfx('boom')}});
  LV.fb.forEach(function(f){f.vy+=640*dt;f.x+=f.vx*dt;f.y+=f.vy*dt;var tl=tileAt(Math.floor((f.x+3)/T),Math.floor((f.y+6)/T));
    if(solid(tl)){if(f.vy>0){f.y-=3;f.vy=-170}else f.dead=1}
    if(solid(tileAt(Math.floor((f.x+(f.vx>0?6:0))/T),Math.floor((f.y+2)/T))))f.dead=1;
    LV.en.forEach(function(e){if(!f.dead&&!e.dead&&ov(f,e)){e.dead=.3;f.dead=1;A.score+=200;pop(e.x,e.y,'+200');A.sfx('boom')}});
    LV.plants.forEach(function(q){if(!f.dead&&!q.dead&&q.h>3&&ov(f,{x:q.cx-6,y:q.ty-q.h,w:12,h:q.h})){q.dead=1;f.dead=1;A.score+=150;A.sfx('boom')}});
    var b=LV.boss;if(b&&!b.dead&&!f.dead&&b.inv<=0&&ov(f,b)){f.dead=1;hitBoss()}
    if(Math.abs(f.x-p.x)>W0)f.dead=1});LV.fb=LV.fb.filter(function(f){return !f.dead});
  var b=LV.boss;if(b&&!b.dead){b.t+=dt;if(b.inv>0)b.inv-=dt;b.vy=Math.min(b.vy+900*dt,400);var bh=body(b,dt);if(bh.x)b.vx=-b.vx;if(bh.y===1&&b.t>1.3){b.t=0;b.vy=-240;b.vx=(p.x<b.x?-1:1)*(55+(A.level/10)*10)}
    if(b.x<(LV.len-28)*T)b.vx=Math.abs(b.vx);if(b.x>(LV.len-9)*T)b.vx=-Math.abs(b.vx);
    if(reach&&b.inv<=0&&ov(reach,b))hitBoss();
    if(!p.dead&&b.inv<=0&&ov(p,b)){if(p.vy>40&&(p.y+p.h-b.y)<10){p.vy=-250;hitBoss()}else if(p.inv<=0)hurt()}}
  LV.it.forEach(function(it){it.vy=Math.min((it.vy||0)+900*dt,300);var hh=body(it,dt);if(hh.x)it.vx=-it.vx;if(ov(p,it)){it.got=1;A.sfx('power');
    if(it.type==='m'){if(!p.big){p.big=true;p.y-=8;p.h=22}p.pw=Math.max(p.pw,1);pop(it.x,it.y,'BIG!')}
    else{if(!p.big){p.big=true;p.y-=8;p.h=22}p.pw=it.type==='l'?2:3;pop(it.x,it.y,it.type==='l'?'LEAF!':'FIRE!')}A.score+=200}});LV.it=LV.it.filter(function(i){return !i.got});
  LV.coins=LV.coins.filter(function(c){if(Math.abs(c[0]*T-p.x-6)<10&&Math.abs(c[1]*T-p.y-p.h/2)<14){A.score+=50;p.coins++;A.sfx('coin');if(p.coins>=100){p.coins-=100;A.lives++;pop(p.x,p.y-10,'1UP')}return false}return true});
  LV.pops.forEach(function(q){q.t-=dt;q.y-=20*dt});LV.pops=LV.pops.filter(function(q){return q.t>0});
  if(p.x+p.w>LV.flag*T){if(LV.boss&&!LV.boss.dead){p.x=LV.flag*T-p.w-1;p.vx=0;if(!LV.wt||A.t-LV.wt>2.5){LV.wt=A.t;A.float(W0/2,60,'Defeat the boss first!','#ffd166')}}
    else{var ci=Math.floor(A.t*3)%3,bonus=[500,1500,3000][ci];A.score+=bonus+Math.round(LV.time)*5;A.float(W0/2,70,['🍄 +500','⭐ +1500','🌸 +3000'][ci],'#ffd166');A.win()}}}
function hitBoss(){var b=LV.boss;b.hp--;b.inv=1.2;A.sfx('hit');A.shake(5);pop(b.x,b.y-4,'OUCH!');if(b.hp<=0){b.dead=1;A.score+=1500;A.sfx('win');A.burst(b.x-LV.cam+8,b.y+8,'#ffd166',24,120)}}
var GAME=Object.assign({},BASE,{name:'Pipe Hopper 3',emoji:'🍃',tag:'Leaf flight, fire flowers, kickable shells and world bosses across 50 levels.',song:SONG3,
 ctl:[['l','','◀','tall'],['r','','▶','tall'],['b','Run·Attack','💨','tall'],['a','Jump·Fly','⬆','tall big']],
 how:'<p><b>Goal:</b> reach the end card. Every 10th level has a boss: stomp or burn it 3 times.</p><p><b>Controls:</b> ◀ ▶ move, hold 💨 to run (fill the ▶▶▶ P-meter), ⬆ jump. Tap 💨 for your attack.</p><p><b>Power-ups:</b> ? blocks give 🍄 (big). When big they give 🍃 leaf (tap 💨 to spin-attack, hold ⬆ to glide, with a full P-meter tap ⬆ repeatedly to FLY) or 🌼 fire flower (tap 💨 to throw bouncing fireballs).</p><p><b>Enemies:</b> stomp a green shell-walker to make a shell, touch it to kick it. Piranha plants hide when you stand near their pipe. Spiky shells can\'t be stomped.</p>',
 start:function(n){BASE.start(n);var k=PL.pw||0;PL.pw=0;extras(n);PL.pm=0},
 update:update3,
 press:function(k){if(k==='a'){if(!flap())PL.jreq=.12}else if(k==='b')fire()},release:function(){},
 drag:function(x,y,m){if(m==='down'){if(!flap())PL.jreq=.12;A.inp.a=true}else if(m==='up'){A.inp.a=false}},
 lvName:function(n){return 'World '+Math.ceil(n/5)+'-'+(((n-1)%5)+1)},
 lvInfo:function(n){return 'World '+Math.ceil(n/5)+'-'+(((n-1)%5)+1)+' · '+BASE.lvInfo(n)},
 draw:function(c){BASE.draw(c);var cam=Math.round(LV.cam),p=PL;c.textAlign='center';c.font='12px Rokkitt,Georgia,serif';
  LV.plants.forEach(function(q){if(q.dead||q.h<1)return;var x=q.cx-cam,y=q.ty-q.h;c.fillStyle='#2e9d3f';c.fillRect(x-1,y+4,2,q.h);c.fillStyle='#e63946';c.beginPath();c.arc(x,y+5,6,0,7);c.fill();c.fillStyle='#fff';c.fillRect(x-4,y+3,3,2);c.fillRect(x+1,y+3,3,2);c.fillStyle='#fff';c.beginPath();c.arc(x,y+8,2.5,0,Math.PI);c.fill()});
  LV.en.forEach(function(e){if(!e.kp||e.dead)return;var x=e.x-cam+6;if(e.shell){c.fillStyle='#1d8f3a';c.beginPath();c.ellipse(x,e.y+6,7,5.5,0,Math.PI,0);c.fill();c.fillRect(x-7,e.y+6,14,3);c.fillStyle='#e8f5c8';c.fillRect(x-3,e.y+2,6,2)}else{c.fillStyle='#1d8f3a';c.beginPath();c.ellipse(x,e.y+8,7,5,0,Math.PI,0);c.fill();c.fillStyle='#f4d35e';c.fillRect(x+(e.vx>0?2:-5),e.y-1,4,4)}});
  LV.it.forEach(function(i){if(i.type!=='m')c.fillText(i.type==='l'?'🍃':'🌼',i.x-cam+6,i.y+11)});
  LV.fb.forEach(function(f){c.fillStyle='#ff9f1c';c.beginPath();c.arc(f.x-cam+3,f.y+3,3.5,0,7);c.fill();c.fillStyle='#fff3b0';c.fillRect(f.x-cam+2,f.y+2,2,2)});
  var b=LV.boss;if(b&&!b.dead&&!(b.inv>0&&Math.floor(A.t*14)%2)){var bx=b.x-cam;c.fillStyle='#8a5a2b';c.fillRect(bx,b.y+4,16,12);c.fillStyle='#c0392b';c.beginPath();c.arc(bx+8,b.y+5,8,Math.PI,0);c.fill();c.fillStyle='#fff';c.fillRect(bx+3,b.y+6,4,4);c.fillRect(bx+9,b.y+6,4,4);c.fillStyle='#111';c.fillRect(bx+4,b.y+8,2,2);c.fillRect(bx+10,b.y+8,2,2);for(var i=0;i<b.hp;i++){c.fillStyle='#f25f5c';c.fillRect(bx+1+i*5,b.y-7,4,4)}}
  var gx=LV.flag*T-cam;c.fillStyle='#ffd166';c.fillRect(gx-4,2*T-4,24,22);c.strokeStyle='#8a6d1c';c.strokeRect(gx-3.5,2*T-3.5,23,21);c.font='14px Rokkitt,Georgia,serif';c.fillStyle='#000';c.fillText(['🍄','⭐','🌸'][Math.floor(A.t*3)%3],gx+8,2*T+12);
  if(p.pw>=2&&p.spin>0){c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=2;c.beginPath();c.arc(p.x-cam+6,p.y+p.h/2,16,A.t*30,A.t*30+4);c.stroke();c.lineWidth=1}
  if(!(p.inv>0&&Math.floor(A.t*16)%2)){var px=p.x-cam;if(p.pw===2){c.fillStyle='#b8793c';var tw=Math.sin(A.t*20)*2;c.fillRect(p.face>0?px-6:px+12,p.y+p.h*.6+tw,6,3);c.fillStyle='#8a5a2b';c.fillRect(px,p.y+1,12,3)}else if(p.pw===3){c.fillStyle='#fff';c.fillRect(px+1,p.y+p.h*.45,10,p.h*.55);c.fillStyle='#e63946';c.fillRect(px,p.y+1,12,4)}}
  c.fillStyle='rgba(0,0,0,.45)';c.fillRect(44,0,76,13);for(var i=0;i<6;i++){var on=p.pm*6>i;c.fillStyle=on?(p.pm>=1&&Math.floor(A.t*8)%2?'#fff':'#ffd166'):'rgba(255,255,255,.25)';c.beginPath();c.moveTo(46+i*8,3);c.lineTo(53+i*8,6.5);c.lineTo(46+i*8,10);c.fill()}
  c.fillStyle=p.pm>=1?'#ffd166':'#888';c.font='bold 9px Rokkitt,Georgia,serif';c.textAlign='left';c.fillText('P',97,10);c.fillText(['','BIG','🍃','🌼'][p.pw||0],107,10)}});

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
