GKEY='rocks';
/* Rock Blaster: asteroid shooter, 50 levels */
var W0=320,H0=440,TAU=Math.PI*2;
var RK={ship:{x:160,y:220,vx:0,vy:0,a:-Math.PI/2,inv:0,cd:0},rocks:[],bul:[],ub:[],ufo:null,ufoT:10,pu:[],rapid:0,shield:0,p:null,t:0,spawnT:0};
var SONG_RK={tempo:132,wave:'sawtooth',lead:[57,0,60,0,64,0,60,0,57,0,62,0,65,0,62,0,55,0,59,0,62,0,59,0,57,60,64,0,69,0,0,0],bass:[33,0,0,33,33,0,0,33,38,0,0,38,38,0,0,38,31,0,0,31,31,0,0,31,33,0,0,33,33,0,0,0],drum:[2,0,1,0,1,0,2,1]};
function lvp(n){return {n:Math.min(12,3+Math.floor(n/4)),sp:28+n*1.6,ufo:n>=8,ufoT:Math.max(6,16-n*.2),mine:n>=20}}
function mkRock(x,y,sz,sp){var a=Math.random()*TAU,v=sp*(1.4-sz*.25)*(.6+Math.random()*.8),vs=[],nv=9+Math.floor(Math.random()*4);for(var i=0;i<nv;i++)vs.push(.72+Math.random()*.4);return {x:x,y:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,sz:sz,r:[0,7,13,22][sz],a:Math.random()*TAU,w:(Math.random()-.5)*1.6,vs:vs,hp:sz===3&&A.level>=30?2:1}}
function wrap(o,m){m=m||0;if(o.x<-m)o.x+=W0+2*m;if(o.x>W0+m)o.x-=W0+2*m;if(o.y<-m)o.y+=H0+2*m;if(o.y>H0+m)o.y-=H0+2*m}
function respawn(){var s=RK.ship;s.x=W0/2;s.y=H0/2;s.vx=s.vy=0;s.a=-Math.PI/2;s.inv=2.2}
function split(r){A.sfx('boom');A.burst(r.x,r.y,'#cfd6e6',8+r.sz*3,80);A.score+=[0,100,50,20][r.sz];if(r.sz>1){for(var i=0;i<2;i++){var c=mkRock(r.x,r.y,r.sz-1,RK.p.sp*1.3);RK.rocks.push(c)}}
  if(Math.random()<.07){RK.pu.push({x:r.x,y:r.y,k:Math.random()<.5?'R':'S',t:8})}}
function fire(){var s=RK.ship;if(s.cd>0||A.ready>0)return;s.cd=RK.rapid>0?.11:.24;RK.bul.push({x:s.x+Math.cos(s.a)*10,y:s.y+Math.sin(s.a)*10,vx:Math.cos(s.a)*330+s.vx*.4,vy:Math.sin(s.a)*330+s.vy*.4,t:1});A.sfx('shoot')}
var GAME={name:'Rock Blaster',emoji:'☄️',tag:'Spin, thrust and blast space rocks across 50 levels. Beware the saucers!',W:W0,H:H0,song:SONG_RK,
 ctl:[['l','','◀'],['r','','▶'],['b','Thrust','🚀'],['a','Fire','🔥']],
 how:'<p><b>Goal:</b> destroy every rock. Big rocks split into smaller ones.</p><p><b>Controls:</b> ◀ ▶ rotate, 🚀 thrust, 🔥 fire (hold for auto-fire). The screen wraps around. You are briefly shielded after a hit.</p><p><b>Extras:</b> R rapid fire, S shield. Saucers (level 8+) shoot back; level 20+ adds drifting mines; level 30+ has tough rocks.</p>',
 lvInfo:function(n){var p=lvp(n);return p.n+' big rocks'+(p.ufo?', saucers':'')+(n>=30?', armoured rocks':'')},
 start:function(n){var p=lvp(n);RK.p=p;RK.rocks=[];RK.bul=[];RK.ub=[];RK.ufo=null;RK.pu=[];RK.rapid=RK.shield=0;RK.ufoT=p.ufoT;respawn();RK.ship.inv=2.5;
  for(var i=0;i<p.n;i++){var x,y;do{x=Math.random()*W0;y=Math.random()*H0}while(Math.hypot(x-W0/2,y-H0/2)<90);RK.rocks.push(mkRock(x,y,3,p.sp))}},
 hud:function(){return [['Rocks',RK.rocks.length]]},
 press:function(k){if(k==='a')fire()},release:function(){},
 drag:function(x,y,m){},tap:function(x,y){fire()},
 update:function(dt){var s=RK.ship,p=RK.p;RK.t+=dt;if(s.inv>0)s.inv-=dt;if(s.cd>0)s.cd-=dt;if(RK.rapid>0)RK.rapid-=dt;if(RK.shield>0)RK.shield-=dt;
  if(A.inp.l)s.a-=4.2*dt;if(A.inp.r)s.a+=4.2*dt;if(A.inp.b){s.vx+=Math.cos(s.a)*170*dt;s.vy+=Math.sin(s.a)*170*dt;if(Math.random()<.5)A.burst(s.x-Math.cos(s.a)*8,s.y-Math.sin(s.a)*8,'#ff9f1c',1,25)}
  if(A.inp.a)fire();var sp=Math.hypot(s.vx,s.vy);if(sp>190){s.vx*=190/sp;s.vy*=190/sp}s.vx*=1-.35*dt;s.vy*=1-.35*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;wrap(s,8);
  RK.bul.forEach(function(b){b.x+=b.vx*dt;b.y+=b.vy*dt;b.t-=dt;wrap(b)});RK.bul=RK.bul.filter(function(b){return b.t>0});
  RK.rocks.forEach(function(r){r.x+=r.vx*dt;r.y+=r.vy*dt;r.a+=r.w*dt;wrap(r,r.r)});
  RK.bul.forEach(function(b){RK.rocks.forEach(function(r){if(!b.d&&!r.d&&Math.hypot(b.x-r.x,b.y-r.y)<r.r){b.d=1;r.hp--;if(r.hp<=0){r.d=1;split(r)}else{A.sfx('hit');A.burst(b.x,b.y,'#fff',4,50)}}});
    if(RK.ufo&&!b.d&&Math.hypot(b.x-RK.ufo.x,b.y-RK.ufo.y)<11){b.d=1;RK.ufo.hp--;if(RK.ufo.hp<=0){A.score+=250;A.sfx('boom');A.burst(RK.ufo.x,RK.ufo.y,'#ff7b7b',16,110);RK.pu.push({x:RK.ufo.x,y:RK.ufo.y,k:'R',t:8});RK.ufo=null}}});
  RK.rocks=RK.rocks.filter(function(r){return !r.d});RK.bul=RK.bul.filter(function(b){return !b.d});
  /* ufo */
  if(p.ufo){if(!RK.ufo){RK.ufoT-=dt;if(RK.ufoT<=0){RK.ufoT=p.ufoT;var left=Math.random()<.5;RK.ufo={x:left?-10:W0+10,y:40+Math.random()*(H0-80),vx:(left?1:-1)*(46+A.level),vy:0,t:0,hp:A.level>=25?2:1,cd:1.2}}}
    else{var u=RK.ufo;u.t+=dt;u.x+=u.vx*dt;u.y+=Math.sin(u.t*1.6)*40*dt;u.cd-=dt;if(u.cd<=0){u.cd=Math.max(.8,2-A.level*.03);var a=Math.atan2(s.y-u.y,s.x-u.x)+(Math.random()-.5)*.5;RK.ub.push({x:u.x,y:u.y,vx:Math.cos(a)*120,vy:Math.sin(a)*120,t:2.5});A.sfx('laser')}if(u.x<-30||u.x>W0+30)RK.ufo=null}}
  RK.ub.forEach(function(b){b.x+=b.vx*dt;b.y+=b.vy*dt;b.t-=dt;wrap(b)});RK.ub=RK.ub.filter(function(b){return b.t>0});
  if(RK.t-(RK.spawnT||0)>0&&p.mine&&RK.rocks.length>0&&RK.t%25<dt){}
  /* hits on ship */
  var hit=false;if(s.inv<=0){RK.rocks.forEach(function(r){if(Math.hypot(s.x-r.x,s.y-r.y)<r.r*.85+5)hit=r});RK.ub.forEach(function(b){if(Math.hypot(s.x-b.x,s.y-b.y)<7){hit=b;b.t=0}});if(RK.ufo&&Math.hypot(s.x-RK.ufo.x,s.y-RK.ufo.y)<13)hit=RK.ufo}
  if(hit){if(RK.shield>0){RK.shield=0;s.inv=1;A.sfx('hit');A.burst(s.x,s.y,'#4cc9f0',14,90);if(hit.sz){hit.d=1;split(hit);RK.rocks=RK.rocks.filter(function(r){return !r.d})}}else{A.burst(s.x,s.y,'#fff',22,130);if(A.hurt())return;respawn()}}
  RK.pu.forEach(function(q){q.t-=dt;if(Math.hypot(q.x-s.x,q.y-s.y)<14){q.t=0;A.sfx('power');A.score+=50;if(q.k==='R'){RK.rapid=9;A.float(q.x,q.y,'RAPID','#ffd166')}else{RK.shield=10;A.float(q.x,q.y,'SHIELD','#4cc9f0')}}});RK.pu=RK.pu.filter(function(q){return q.t>0});
  if(!RK.rocks.length&&!RK.ufo){A.score+=100+A.lives*50;A.win()}},
 draw:function(c){c.fillStyle='#04050c';c.fillRect(0,0,W0,H0);for(var i=0;i<40;i++){c.fillStyle='rgba(255,255,255,'+(.2+.2*Math.sin(i+A.t))+')';c.fillRect((i*97)%W0,(i*61)%H0,1.2,1.2)}
  c.lineWidth=1.6;c.strokeStyle='#cfd6e6';RK.rocks.forEach(function(r){c.beginPath();for(var i=0;i<r.vs.length;i++){var a=r.a+i/r.vs.length*TAU,rr=r.r*r.vs[i];c.lineTo(r.x+Math.cos(a)*rr,r.y+Math.sin(a)*rr)}c.closePath();c.strokeStyle=r.hp>1?'#ffd166':'#cfd6e6';c.stroke()});
  c.fillStyle='#fff';RK.bul.forEach(function(b){c.fillRect(b.x-1.5,b.y-1.5,3,3)});c.fillStyle='#ff7b7b';RK.ub.forEach(function(b){c.beginPath();c.arc(b.x,b.y,3,0,7);c.fill()});
  if(RK.ufo){var u=RK.ufo;c.strokeStyle='#ff7b7b';c.beginPath();c.ellipse(u.x,u.y,12,5,0,0,7);c.stroke();c.beginPath();c.arc(u.x,u.y-3,5,Math.PI,0);c.stroke()}
  RK.pu.forEach(function(q){c.fillStyle=q.k==='R'?'#ffd166':'#4cc9f0';c.beginPath();c.arc(q.x,q.y,8,0,7);c.fill();c.fillStyle='#000';c.font='bold 10px Rokkitt,Georgia,serif';c.textAlign='center';c.fillText(q.k,q.x,q.y+3.5)});
  var s=RK.ship;if(!(s.inv>0&&Math.floor(A.t*12)%2)){c.save();c.translate(s.x,s.y);c.rotate(s.a);c.strokeStyle='#5ef3a0';c.lineWidth=2;c.beginPath();c.moveTo(11,0);c.lineTo(-8,7);c.lineTo(-4,0);c.lineTo(-8,-7);c.closePath();c.stroke();if(A.inp.b){c.strokeStyle='#ff9f1c';c.beginPath();c.moveTo(-5,3);c.lineTo(-13-Math.random()*4,0);c.lineTo(-5,-3);c.stroke()}c.restore()}
  if(RK.shield>0){c.strokeStyle='rgba(76,201,240,'+(.5+.3*Math.sin(A.t*12))+')';c.lineWidth=2;c.beginPath();c.arc(s.x,s.y,15,0,7);c.stroke()}
  if(RK.rapid>0){c.fillStyle='#ffd166';c.fillRect(0,H0-3,W0*RK.rapid/9,3)}}};

A.init(GAME);
