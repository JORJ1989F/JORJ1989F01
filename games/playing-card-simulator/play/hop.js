GKEY='hop';
/* Hop Across: frogger-style */
var C=28,COLS=13,W0=COLS*C,H0=14*C;
var HS={fx:6,fy:12,hx:6,hy:12,hopT:0,dir:'u',lanes:[],slots:[],alive:true,dead:0,minY:12,time:40,tmax:40,msg:'',msgT:0,snake:null,croc:0,crocT:0};
function lvp(n){var m=1+(n-1)*.034;return {m:m,dens:A.clamp(2+Math.floor((n-1)/12),2,4),dive:n>=6,snake:n>=12,croc:n>=20,tmax:Math.max(24,42-Math.floor(n/3)),logLen:A.clamp(4-Math.floor(n/14),2,4),night:n%10===0}}
var CARS=['#e4572e','#f2c14e','#4cc9f0','#b5179e','#90be6d','#f8f9fa'];
function mkLanes(n){var r=A.rnd(n*7919+13),p=lvp(n),L=[],P=COLS+5;
  for(var row=1;row<=5;row++){var dir=row%2?1:-1,turtle=(row===2||row===4)&&n>=3,len=turtle?(n>=15?2:3):A.clamp(p.logLen-(r()<.3?1:0),2,4),cnt=turtle?3:(row===3?2:3);if(cnt*(len+1.5)>P-1)cnt--;
    L.push({gator:(!turtle&&n>=14&&row===3),row:row,kind:turtle?'turtle':'log',dir:dir,v:(.9+r()*.9)*p.m*(turtle?.9:1)*.8,len:len,n:cnt,P:P,off:r()*P,diveP:3.5+r()*2,diveO:r()*6})}
  for(var row2=7;row2<=11;row2++){var d2=row2%2?-1:1,bike=(row2===7&&n>=5),truck=!bike&&r()<.35,len2=bike?.8:truck?2.2:1.2,cnt2=A.clamp(Math.round(p.dens+(r()<.4?1:0)-(truck?1:0)),2,5);
    L.push({row:row2,kind:'car',dir:d2,v:(bike?3.2:1.1+r()*1.3)*p.m*(truck?.75:1)*.8,len:len2,n:bike?2:cnt2,P:P,off:r()*P,col:CARS[Math.floor(r()*CARS.length)],truck:truck,bike:bike})}
  return L}
function itemX(l,i){var x=((l.off+i*l.P/l.n+A.t*l.dir*l.v)%l.P+l.P)%l.P;return x-2.5}
function resetFrog(){HS.fx=HS.hx=6;HS.fy=HS.hy=12;HS.hopT=0;HS.dead=0;HS.alive=true;HS.minY=12;HS.time=HS.tmax;HS.dir='u'}
function say(t){HS.msg=t;HS.msgT=1.4}
var SONG={tempo:150,wave:'square',lead:[72,0,76,0,79,0,76,0,74,0,77,0,81,0,77,0,72,0,76,0,79,0,84,0,83,0,79,0,76,0,72,0],bass:[48,0,48,0,55,0,55,0,50,0,50,0,57,0,57,0,48,0,48,0,55,0,55,0,55,0,55,0,48,0,48,0],drum:[2,0,1,0,2,0,1,0]};
var GAME={song:SONG,lvName:function(n){return ['Rush Hour','Muddy Banks','Night Shift','Croc Creek','Storm Season'][Math.floor((n-1)/10)%5]},name:'Hop Across',emoji:'🐸',tag:'Guide the frog across traffic and the river into all five home pads.',W:W0,H:H0+8,
 ctl:[['l','','◀','big'],['u','','▲','big'],['d','','▼','big'],['r','','▶','big']],
 how:'<p><b>Goal:</b> get five frogs home across the road and the river.</p><p><b>Controls:</b> swipe or tap the arrows to hop. Tap the screen to hop forward. Avoid cars, ride logs and turtles (they dive!), and land inside a pad at the top. Later levels add snakes and crocodiles.</p>',
 lvInfo:function(n){var p=lvp(n);return 'speed ×'+p.m.toFixed(1)+', '+p.tmax+'s timer'+(p.dive?', diving turtles':'')+(p.snake?', snakes':'')+(p.croc?', crocodiles':'')+(p.night?' · NIGHT':'')},
 start:function(n){var p=lvp(n);HS.lanes=mkLanes(n);HS.slots=[0,0,0,0,0];HS.tmax=p.tmax;HS.p=p;HS.snake=p.snake?{x:0,dir:1}:null;HS.croc=-1;HS.crocT=4;HS.fly=null;HS.flyT=6;HS.parts=0;resetFrog();say('Level '+n)},
 press:function(k){hop(k)},swipe:function(d){hop(d)},tap:function(){hop('u')},
 update:function(dt){
  var p=HS.p;HS.time-=dt;if(HS.msgT>0)HS.msgT-=dt;
  if(HS.snake){HS.snake.x+=HS.snake.dir*1.6*p.m*dt;if(HS.snake.x>COLS){HS.snake.x=COLS;HS.snake.dir=-1}if(HS.snake.x<-1){HS.snake.x=-1;HS.snake.dir=1}}
  if(p.croc){HS.crocT-=dt;if(HS.crocT<=0){HS.croc=HS.croc<0?Math.floor(Math.random()*5):-1;HS.crocT=HS.croc<0?3+Math.random()*3:2.5}}
  HS.flyT-=dt;if(HS.flyT<=0){if(HS.fly){HS.fly=null;HS.flyT=5+Math.random()*4}else{var fs=[];for(var q=0;q<5;q++)if(!HS.slots[q])fs.push(q);if(fs.length){HS.fly=fs[Math.floor(Math.random()*fs.length)];HS.flyT=4}else HS.flyT=5}}
  if(!HS.alive){HS.dead-=dt;if(HS.dead<=0){if(A.hurt())return;resetFrog()}return}
  if(HS.hopT>0){HS.hopT-=dt;if(HS.hopT<=0){HS.hopT=0;HS.hx=HS.fx;HS.hy=HS.fy;land()}}
  if(HS.hopT===0&&HS.alive){
    var row=HS.fy;
    if(row>=1&&row<=5){var l=HS.lanes[row-1],on=null;for(var i=0;i<l.n;i++){var x=itemX(l,i);if(HS.fx+.5>x+.15&&HS.fx+.5<x+l.len-.15){if(l.kind==='turtle'&&divedown(l,i))continue;if(l.gator&&i%2===0){var hx=l.dir>0?x+l.len-1.1:x;if(HS.fx+.5>hx&&HS.fx+.5<hx+1.1){die('Gator!');return}}on=true;break}}
      if(on){HS.fx+=l.dir*l.v*dt;HS.hx=HS.fx;if(HS.fx<-.4||HS.fx>COLS-.6)die('Swept away!')}else die('Splash!')}
    if(row>=7&&row<=11){var l2=HS.lanes[row-2];for(var j=0;j<l2.n;j++){var x2=itemX(l2,j);if(HS.fx+.8>x2+.1&&HS.fx+.2<x2+l2.len-.1){die('Squashed!');break}}}
    if(row===6&&HS.snake&&Math.abs(HS.snake.x-HS.fx)<.8)die('Snake!');
    if(HS.time<=0)die('Out of time!')}
 },
 draw:function(c){
  var p=HS.p||lvp(1),night=p.night;
  c.fillStyle=night?'#0b1b3a':'#1c6fb8';c.fillRect(0,0,W0,H0+8);
  c.fillStyle=night?'#243b0e':'#3a9d4b';c.fillRect(0,0,W0,C);c.fillRect(0,6*C,W0,C);c.fillRect(0,12*C,W0,C);
  c.fillStyle=night?'#15171f':'#33363d';c.fillRect(0,7*C,W0,5*C);
  c.fillStyle='rgba(255,255,255,.12)';for(var rr=1;rr<=5;rr++)for(var wx=0;wx<COLS+1;wx++){c.fillRect(((wx*C+A.t*(rr%2?14:-14)*1)%(W0+C)+W0+C)%(W0+C)-C+4,rr*C+C-6+Math.sin(A.t*2+wx)*2,10,2)}
  c.fillStyle='rgba(255,255,255,.35)';for(var r=8;r<=11;r++)for(var x=0;x<COLS;x+=2)c.fillRect(x*C+4,r*C-1.5,C-8,3);
  c.fillStyle=night?'#0b1b3a':'#1c6fb8';var sx=[1,3.5,6,8.5,11];
  for(var s=0;s<5;s++){c.fillStyle=night?'#071326':'#17598f';c.fillRect((sx[s]-.7)*C,3,1.4*C,C-5);if(HS.slots&&HS.slots[s]){c.fillStyle='#7dff8a';c.beginPath();c.arc(sx[s]*C,C/2,9,0,7);c.fill()}else if(HS.croc===s){c.fillStyle='#4d7c0f';c.fillRect((sx[s]-.6)*C,8,1.2*C,12);c.fillStyle='#fff';c.fillRect((sx[s]+.1)*C,9,4,4)}}
  (HS.lanes||[]).forEach(function(l){var y=l.row*C;for(var i=0;i<l.n;i++){var x=itemX(l,i)*C;
    if(l.kind==='log'){if(l.gator&&i%2===0){c.fillStyle='#4d7c0f';c.fillRect(x,y+4,l.len*C,C-8);var hx2=l.dir>0?x+(l.len-1.1)*C:x;c.fillStyle='#365314';c.fillRect(hx2,y+3,1.1*C,C-6);c.fillStyle='#fff';c.fillRect(hx2+(l.dir>0?20:4),y+5,5,5);c.fillStyle='#111';c.fillRect(hx2+(l.dir>0?22:6),y+7,2,2);for(var tq=0;tq<4;tq++)c.fillRect(hx2+3+tq*6,y+C-8,3,4)}else{c.fillStyle='#8b5a2b';c.fillRect(x,y+4,l.len*C,C-8);c.fillStyle='#a8743c';c.fillRect(x,y+6,l.len*C,4)}}
    else if(l.kind==='turtle'){var dd=divedown(l,i),ph=dive(l,i);for(var k=0;k<Math.round(l.len);k++){c.fillStyle=dd?'rgba(30,120,60,.35)':ph>.7?'#2ea75a':'#2f8f4e';c.beginPath();c.arc(x+k*C+C/2,y+C/2,C*.38,0,7);c.fill();if(!dd){c.fillStyle='#14532d';c.beginPath();c.arc(x+k*C+C/2,y+C/2,C*.22,0,7);c.fill()}}}
    else if(l.bike){c.fillStyle='#ff9f1c';c.fillRect(x,y+9,l.len*C,C-18);c.fillStyle='#222';c.beginPath();c.arc(x+4,y+C-6,4,0,7);c.arc(x+l.len*C-4,y+C-6,4,0,7);c.fill();c.fillStyle='#fff';c.fillRect(x+(l.dir>0?l.len*C-8:3),y+6,5,6)}
    else{c.fillStyle=l.col;var h=C-8;c.beginPath();c.roundRect?c.roundRect(x,y+4,l.len*C,h,5):c.rect(x,y+4,l.len*C,h);c.fill();c.fillStyle='rgba(255,255,255,.75)';var wx=l.dir>0?x+l.len*C-9:x+3;c.fillRect(wx,y+7,6,h-6)}}});
  if(HS.snake){c.fillStyle='#d62828';c.fillRect(HS.snake.x*C,6*C+11,C*1.4,6)}
  if(HS.alive||HS.dead>0){var fx=HS.hx,fy=HS.hy,t=HS.hopT>0?1-HS.hopT/.12:1;if(HS.hopT>0){fx=HS.hx+(HS.fx-HS.hx)*t;fy=HS.hy+(HS.fy-HS.hy)*t}
    var cx=fx*C+C/2,cy=fy*C+C/2-(HS.hopT>0?Math.sin(t*3.14)*5:0);
    if(!HS.alive){c.fillStyle='#fff';c.font='bold 20px Rokkitt,Georgia,serif';c.textAlign='center';c.fillText('✖',cx,cy+7)}else{
    var rot={u:0,r:1.57,d:3.14,l:-1.57}[HS.dir]||0;c.save();c.translate(cx,cy);c.rotate(rot);c.fillStyle='#3fae5a';var sp=HS.hopT>0?5:3;c.fillRect(-12,-8-sp*0,5,5);c.fillRect(7,-8,5,5);c.fillRect(-12,4+sp,5,5);c.fillRect(7,4+sp,5,5);c.fillStyle='#5bd16b';c.beginPath();c.ellipse(0,0,C*.34,C*.4,0,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(-5,-8,3.5,0,7);c.arc(5,-8,3.5,0,7);c.fill();c.fillStyle='#111';c.beginPath();c.arc(-5,-8,1.6,0,7);c.arc(5,-8,1.6,0,7);c.fill();c.restore()}}
  if(HS.fly!=null){var fx0=[1,3.5,6,8.5,11][HS.fly]*C,fy0=C/2+Math.sin(A.t*8)*2;c.fillStyle='#ff0';c.beginPath();c.arc(fx0,fy0,3,0,7);c.fill();c.fillStyle='rgba(255,255,255,.7)';c.fillRect(fx0-6,fy0-5,5,3);c.fillRect(fx0+1,fy0-5,5,3)}
  var tw=A.clamp(HS.time/HS.tmax,0,1)*W0;c.fillStyle=HS.time<8?'#ff5a5a':'#ffd75e';c.fillRect(0,H0+1,tw,6);
  if(HS.msgT>0){c.fillStyle='rgba(0,0,0,.6)';c.fillRect(0,H0/2-18,W0,36);c.fillStyle='#fff';c.font='bold 18px Rokkitt,Georgia,serif';c.textAlign='center';c.fillText(HS.msg,W0/2,H0/2+6)}},
 hud:function(){var n=HS.slots?HS.slots.filter(function(x){return x}).length:0;return [['Home',n+'/5']]}};
function dive(l,i){var t=(A.t+l.diveO+i*1.3)%l.diveP;return t<l.diveP-1.4?1:(l.diveP-t)/1.4}
function divedown(l,i){if(!HS.p.dive)return false;var t=(A.t+l.diveO+i*1.3)%l.diveP;return t>l.diveP-.9}
function die(m){if(!HS.alive)return;HS.alive=false;HS.dead=.8;say(m);var cx=HS.fx*C+C/2,cy=HS.fy*C+C/2,wet=(HS.fy>=1&&HS.fy<=5)||m==='Splash!';A.burst(cx,cy,wet?'#9fd8ff':'#ff5a5a',16,80);A.sfx(wet?'splash':'hit');A.shake(5)}
function hop(k){if(A.state!=='play'||!HS.alive||HS.hopT>0)return;
  var nx=Math.round(HS.fx),ny=HS.fy;if(k==='l')nx-=1;else if(k==='r')nx+=1;else if(k==='u')ny-=1;else if(k==='d')ny+=1;else return;
  if(HS.fy>=1&&HS.fy<=5&&(k==='l'||k==='r'))nx=HS.fx+(k==='l'?-1:1);
  if(nx<0||nx>COLS-1||ny>12)return;HS.dir=k;A.sfx('hop');HS.hx=HS.fx;HS.hy=HS.fy;HS.fx=nx;HS.fy=ny;HS.hopT=.12;
  if(ny<HS.minY){HS.minY=ny;A.score+=10}}
function land(){var r=HS.fy;if(r===0){var sx=[1,3.5,6,8.5,11],hit=-1;for(var s=0;s<5;s++)if(Math.abs(HS.fx+.5-sx[s])<.75)hit=s;
  if(hit<0||HS.slots[hit]||HS.croc===hit){die(hit>=0&&HS.croc===hit?'Crocodile!':hit>=0?'Pad taken!':'Missed the pad!');return}
  HS.slots[hit]=1;A.sfx('coin');if(HS.fly===hit){A.score+=200;A.float(hit*0+[1,3.5,6,8.5,11][hit]*C,40,'FLY +200','#ff0');HS.fly=null}A.burst([1,3.5,6,8.5,11][hit]*C,C/2,'#7dff8a',14,70);A.score+=50+Math.round(HS.time*2);A.stdHud();if(HS.slots.every(function(x){return x})){A.score+=200;A.win();return}resetFrog();say('Home!')}}

A.init(GAME);
