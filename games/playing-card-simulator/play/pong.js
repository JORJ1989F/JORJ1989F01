GKEY='pong';
/* Paddle Duel: pong vs computer, 50 difficulty levels */
var W0=300,H0=420;
var PG={px:150,ax:150,pw:70,aw:70,balls:[],ps:0,as:0,hold:0,bump:null,t:0,serve:1,tx:null,trail:[],flash:0};
function lvp(n){return {bs:210+n*4.2,as:110+n*5.5,err:Math.max(0,58-n*1.25),pw:Math.max(42,86-n*.75),aw:Math.min(96,64+n*.5),predict:n>=15,bump:n>=25,multi:n>=40,goal:n>=30?7:5,react:Math.max(.03,.28-n*.005)}}
function newBall(dir){var p=PG.p,a=(Math.random()*.9-.45),sp=p.bs;return {x:W0/2,y:H0/2,vx:Math.sin(a)*sp,vy:Math.cos(a)*sp*dir,sp:sp,hits:0}}
var SONG_P={tempo:156,wave:'triangle',lead:[69,0,72,0,76,0,72,0,69,0,74,0,77,0,74,0,67,0,71,0,74,0,71,0,69,72,76,0,81,0,0,0],bass:[45,0,0,45,45,0,0,45,43,0,0,43,43,0,0,43,41,0,0,41,41,0,0,41,45,0,0,45,45,0,0,0],drum:[2,1,2,1]};
var GAME={song:SONG_P,name:'Paddle Duel',emoji:'🏓',tag:'Pong against a computer that gets smarter across 50 levels.',W:W0,H:H0,noHud:true,
 ctl:[['l','','◀','big'],['r','','▶','big']],
 how:'<p><b>Goal:</b> score before the computer does. First to the goal (5, then 7 from level 30) wins the level.</p><p><b>Controls:</b> drag anywhere to slide your paddle, or use ◀ ▶. Hit the ball with the edge of the paddle for sharper angles. Later levels add a moving bumper and a second ball.</p>',
 lvInfo:function(n){var p=lvp(n);return 'first to '+p.goal+', ball speed '+Math.round(p.bs)+', CPU skill '+Math.round(100-p.err/.58)+'%'+(p.bump?', bumper':'')+(p.multi?', multiball':'')},
 start:function(n){var p=lvp(n);PG.p=p;PG.pw=p.pw;PG.aw=p.aw;PG.px=PG.ax=150;PG.ps=0;PG.as=0;PG.balls=[];PG.hold=1;PG.serve=1;PG.t=0;PG.tx=null;PG.bump=p.bump?{x:150,y:H0/2,v:70,w:56}:null;PG.aerr=0;PG.extra=0;hud()},
 drag:function(x,y,ph){if(ph==='up'){PG.tx=null;return}PG.tx=x},
 update:function(dt){var p=PG.p;PG.t+=dt;if(PG.flash>0)PG.flash-=dt;
  var sp=340;if(A.inp.l)PG.tx=null,PG.px-=sp*dt;if(A.inp.r)PG.tx=null,PG.px+=sp*dt;
  if(PG.tx!=null){var d=PG.tx-PG.px;PG.px+=A.clamp(d,-700*dt,700*dt)}PG.px=A.clamp(PG.px,PG.pw/2,W0-PG.pw/2);
  if(PG.bump){PG.bump.x+=PG.bump.v*dt;if(PG.bump.x<40||PG.bump.x>W0-40)PG.bump.v*=-1}
  if(PG.hold>0){PG.hold-=dt;if(PG.hold<=0){PG.balls=[newBall(PG.serve)];PG.extra=0}hud();aiMove(dt,null);return}
  if(p.multi&&PG.balls.length===1&&PG.t>8&&!PG.extra){PG.extra=1;PG.balls.push(newBall(-PG.serve))}
  var target=PG.balls.reduce(function(a,b){return b.vy<0&&(!a||b.y<a.y)?b:a},null)||PG.balls[0];
  aiMove(dt,target);
  PG.balls.forEach(function(b){b.x+=b.vx*dt;b.y+=b.vy*dt;
    if(b.x<6){b.x=6;b.vx=Math.abs(b.vx)}if(b.x>W0-6){b.x=W0-6;b.vx=-Math.abs(b.vx)}
    if(PG.bump&&Math.abs(b.y-PG.bump.y)<8&&Math.abs(b.x-PG.bump.x)<PG.bump.w/2+4){b.vy*=-1;b.y+=b.vy>0?9:-9;b.vx+=(b.x-PG.bump.x)*3}
    if(b.vy>0&&b.y>H0-30&&b.y<H0-18){var dx=(b.x-PG.px)/(PG.pw/2);if(Math.abs(dx)<=1.12){b.hits++;var sp2=Math.min(b.sp*1.5,Math.hypot(b.vx,b.vy)*1.035);var ang=dx*1.0;b.vx=Math.sin(ang)*sp2;b.vy=-Math.cos(ang)*sp2;b.y=H0-31;PG.flash=.08;A.sfx('pong')}}
    if(b.vy<0&&b.y<30&&b.y>18){var dx2=(b.x-PG.ax)/(PG.aw/2);if(Math.abs(dx2)<=1.12){var sp3=Math.min(b.sp*1.5,Math.hypot(b.vx,b.vy)*1.03),ang2=dx2*1.0;b.vx=Math.sin(ang2)*sp3;b.vy=Math.cos(ang2)*sp3;b.y=31;A.sfx('ping');PG.aerr=(Math.random()*2-1)*p.err}}
    if(b.y>H0+10){b.out=-1}else if(b.y<-10){b.out=1}});
  var gone=PG.balls.filter(function(b){return b.out});
  if(gone.length){var g=gone[0];PG.balls=PG.balls.filter(function(b){return !b.out});
    if(g.out>0){PG.ps++;A.score+=100;A.sfx('coin')}else{PG.as++;A.sfx('hit');A.shake(4)}
    hud();if(PG.ps>=p.goal){A.score+=PG.ps*50;return A.win()}if(PG.as>=p.goal)return A.lose();
    if(!PG.balls.length){PG.hold=1;PG.serve=g.out>0?-1:1;PG.extra=PG.balls.length}}
 },
 draw:function(c){c.fillStyle='#071a14';c.fillRect(0,0,W0,H0);c.strokeStyle='rgba(255,255,255,.25)';c.setLineDash([8,8]);c.beginPath();c.moveTo(0,H0/2);c.lineTo(W0,H0/2);c.stroke();c.setLineDash([]);
  c.fillStyle=PG.flash>0?'#fff':'#5ef3a0';rr(c,PG.px-PG.pw/2,H0-30,PG.pw,10);c.fillStyle='#ff7b7b';rr(c,PG.ax-PG.aw/2,20,PG.aw,10);
  if(PG.bump){c.fillStyle='#ffd166';rr(c,PG.bump.x-PG.bump.w/2,PG.bump.y-5,PG.bump.w,10)}
  c.fillStyle='#fff';PG.balls.forEach(function(b){c.beginPath();c.arc(b.x,b.y,6,0,7);c.fill()});
  if(PG.hold>0){c.fillStyle='rgba(255,255,255,.7)';c.font='bold 16px Rokkitt,Georgia,serif';c.textAlign='center';c.fillText('Get ready…',W0/2,H0/2-30)}
  c.fillStyle='rgba(255,255,255,.15)';c.font='bold 60px Rokkitt,Georgia,serif';c.textAlign='center';c.fillText(PG.as,W0/2,H0/2-60);c.fillText(PG.ps,W0/2,H0/2+90)}};
function rr(c,x,y,w,h){c.beginPath();c.roundRect?c.roundRect(x,y,w,h,5):c.rect(x,y,w,h);c.fill()}
function aiMove(dt,b){var p=PG.p;if(!b){PG.ax+=A.clamp(150-PG.ax,-p.as*dt,p.as*dt);return}
  var tx=b.x;if(p.predict&&b.vy<0){var t=(b.y-25)/-b.vy,x=b.x+b.vx*t;var w=W0-12;x=((x-6)%(2*w)+2*w)%(2*w);if(x>w)x=2*w-x;tx=x+6}
  else if(b.vy>0)tx=W0/2+(b.x-W0/2)*.35;
  tx+=PG.aerr||0;var d=tx-PG.ax;if(Math.abs(d)>p.react*p.as*.4)PG.ax+=A.clamp(d,-p.as*dt,p.as*dt);PG.ax=A.clamp(PG.ax,PG.aw/2,W0-PG.aw/2)}
function hud(){A.setHud([['You',PG.ps+' / '+PG.p.goal],['Level',A.level],['CPU',PG.as+' / '+PG.p.goal]])}

/* Paddle Duel extras: ball trail, power-ups, rally bonus, match point, spark hits */
(function(){var U=GAME.update,D=GAME.draw,S=GAME.start,sfx0=A.sfx;var X=window.__X={pu:[],tr:[],rally:0,wide:0,mp:0};
var PUS={W:['#5ef3a0','Wide paddle'],S:['#4cc9f0','Slow ball'],M:['#ffd166','Multiball'],F:['#ff9f1c','Fast paddle']};
function spawn(){var ks=Object.keys(PUS),k=ks[Math.floor(Math.random()*ks.length)];if(PG.balls.length)X.pu.push({x:PG.balls[0].x,y:34,k:k})}
A.sfx=function(n){if(n==='pong'||n==='ping'){X.rally++;if(X.rally>=8&&X.rally%4===0){A.score+=25*X.rally/4;A.float(W0/2,H0/2+8,'RALLY x'+X.rally+'!','#ffd166')}
    var b=PG.balls[0];if(b)A.burst(b.x,n==='pong'?H0-32:30,n==='pong'?'#5ef3a0':'#ff7b7b',6,70);if(n==='ping'&&Math.random()<.28&&X.pu.length<2)spawn()}
  if(n==='hit'||(n==='coin'&&PG.hold>0))X.rally=0;sfx0(n)};
GAME.start=function(n){S(n);X.pu=[];X.tr=[];X.rally=0;X.wide=0;X.mp=0;X.fast=0};
GAME.update=function(dt){var p=PG.p;
  if(X.fast>0){X.fast-=dt;if(A.inp.l)PG.px-=170*dt;if(A.inp.r)PG.px+=170*dt;if(X.fast<=0){}}
  U(dt);if(!PG.p)return;
  if(X.wide>0){X.wide-=dt;if(X.wide<=0)PG.pw=PG.p.pw}
  X.pu.forEach(function(q){q.y+=55*dt;if(q.y>H0-36&&q.y<H0-14&&Math.abs(q.x-PG.px)<PG.pw/2+8){q.got=1;A.sfx('power');A.float(q.x,H0-50,PUS[q.k][1],PUS[q.k][0]);A.score+=50;
      if(q.k==='W'){PG.pw=Math.min(130,PG.p.pw*1.5);X.wide=10}else if(q.k==='S'){PG.balls.forEach(function(b){b.vx*=.7;b.vy*=.7})}else if(q.k==='M'){if(PG.balls.length<3)PG.balls.push(newBall(PG.serve))}else X.fast=10}});
  X.pu=X.pu.filter(function(q){return !q.got&&q.y<H0+10});
  PG.balls.forEach(function(b){X.tr.push({x:b.x,y:b.y,t:.25})});X.tr.forEach(function(q){q.t-=dt});X.tr=X.tr.filter(function(q){return q.t>0});
  if(!X.mp&&(PG.ps===p.goal-1||PG.as===p.goal-1)&&p.goal>1){X.mp=1;A.banner(PG.ps===p.goal-1?'MATCH POINT!':'CPU MATCH POINT!',1.4)}};
GAME.draw=function(c){D(c);X.tr.forEach(function(q){c.globalAlpha=q.t*2;c.fillStyle='#bfe9ff';c.beginPath();c.arc(q.x,q.y,5*q.t*3.2,0,7);c.fill()});c.globalAlpha=1;
  X.pu.forEach(function(q){c.fillStyle=PUS[q.k][0];c.beginPath();c.arc(q.x,q.y,9,0,7);c.fill();c.fillStyle='#000';c.font='bold 11px Rokkitt,Georgia,serif';c.textAlign='center';c.fillText(q.k,q.x,q.y+4)});
  if(X.rally>=4){c.fillStyle='rgba(255,255,255,.55)';c.font='bold 11px Rokkitt,Georgia,serif';c.textAlign='right';c.fillText('Rally '+X.rally,W0-8,H0/2-6)}
  if(X.wide>0){c.fillStyle='#5ef3a0';c.fillRect(PG.px-PG.pw/2,H0-17,PG.pw*(X.wide/10),2)}};
})();

A.init(GAME);
