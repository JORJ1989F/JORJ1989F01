GKEY='brick';
/* Brick Smash: breakout with 50 layouts */
var W0=300,H0=440,PY=H0-34,BW=30,BH=13;
var BR={b:[],balls:[],pu:[],px:150,pw:70,stuck:true,left:0,sp:230,slow:0,wide:0,laser:0,t:0,fl:0,p:null};
var COLS5=['#ff4d6d','#ff9f1c','#ffd23d','#7bd88f','#3da5ff','#b388eb'];
var SONG_BR={tempo:146,wave:'square',lead:[72,0,76,0,79,0,76,72,74,0,77,0,81,0,77,74,76,0,79,0,83,0,79,76,74,0,71,0,72,0,0,0],bass:[48,0,55,0,48,0,55,0,50,0,57,0,50,0,57,0,52,0,59,0,52,0,59,0,53,0,55,0,48,0,0,0],drum:[2,0,1,0,2,0,1,1]};
function lvp(n){return {rows:Math.min(10,4+Math.floor(n/5)),pat:n%8,hp2:n>=8,hp3:n>=24,un:n>=14?Math.min(12,2+Math.floor((n-14)/3)):0,sp:Math.min(400,215+n*3.6),pw:Math.max(42,82-n*.7),pu:Math.max(.08,.2-n*.002)}}
function layout(n){var p=lvp(n),r=A.rnd(n*131+7),b=[],half=5;
  for(var j=0;j<p.rows;j++)for(var i=0;i<half;i++){var on=true;
    switch(p.pat){case 0:on=true;break;case 1:on=(i+j)%2===0;break;case 2:on=i>=Math.floor((p.rows-j-1)/2)||j>p.rows-3;break;case 3:on=j%2===0||i===0;break;case 4:on=!(j>0&&j<p.rows-1&&i>0&&i<half-1);break;case 5:on=i+j>=2&&i+(p.rows-1-j)>=2;break;case 6:on=r()>.28;break;case 7:on=(i%2===0)||j%3===0;break}
    if(!on)continue;var hp=1;if(p.hp2&&r()<.35)hp=2;if(p.hp3&&r()<.2)hp=3;
    [i,9-i].forEach(function(ci){b.push({x:ci*BW+1,y:46+j*(BH+2),w:BW-2,h:BH,hp:hp,mh:hp,c:COLS5[j%6],un:false})})}
  var seen={};b=b.filter(function(k){var s=k.x+','+k.y;if(seen[s])return false;seen[s]=1;return true});
  for(var u=0;u<p.un&&b.length>12;u++){var k=b[Math.floor(r()*b.length)];k.un=true;k.hp=99;k.c='#8892a6'}
  return b}
function newBall(x,y,vx,vy){return {x:x,y:y,vx:vx,vy:vy,r:5,t:0}}
function serve(){BR.stuck=true;BR.balls=[newBall(BR.px,PY-6,0,0)]}
function drop(k){if(Math.random()<BR.p.pu&&!k.un){var ty=['W','M','S','H','L'];BR.pu.push({x:k.x+BW/2,y:k.y,k:ty[Math.floor(Math.random()*(A.level<5?3:5))]})}}
function breakIt(k){if(k.un){A.sfx('bump');return}k.hp--;if(k.hp>0){A.sfx('hit');k.fl=.1;A.score+=5;return}k.hp=0;BR.left--;A.score+=10+k.mh*10;A.sfx('pill');A.burst(k.x+14,k.y+6,k.c,7,70);drop(k)}
function launch(){if(!BR.stuck||A.ready>0)return;BR.stuck=false;var b=BR.balls[0],a=(BR.px-150)/300*.6+(Math.random()*.3-.15);b.vx=Math.sin(a)*BR.sp;b.vy=-Math.cos(a)*BR.sp;A.sfx('shoot')}
var GAME={name:'Brick Smash',emoji:'🧱',tag:'Bounce the ball and smash every brick across 50 layouts. Catch power-ups!',W:W0,H:H0,song:SONG_BR,
 ctl:[['l','','◀'],['r','','▶'],['a','Launch','🚀']],
 how:'<p><b>Goal:</b> break every coloured brick. Grey bricks are unbreakable.</p><p><b>Controls:</b> drag to slide the paddle (tap to launch the ball), or use ◀ ▶ and 🚀. Hit the ball with the paddle edge for sharper angles.</p><p><b>Power-ups:</b> W wide paddle, M multiball, S slow ball, L lasers (tap to shoot), H extra life.</p>',
 lvInfo:function(n){var p=lvp(n);return p.rows+' rows'+(p.hp2?', tough bricks':'')+(p.un?', '+p.un+' steel':'')+', speed '+Math.round(p.sp)},
 start:function(n){var p=lvp(n);BR.p=p;BR.b=layout(n);BR.left=BR.b.filter(function(k){return !k.un}).length;BR.pw=p.pw;BR.sp=p.sp;BR.px=150;BR.pu=[];BR.slow=BR.wide=BR.laser=0;BR.sh=[];serve()},
 hud:function(){return [['Bricks',BR.left]]},
 drag:function(x,y,m){if(m==='down'){BR.tx=x;if(BR.stuck)BR.tap0=1}else if(m==='move')BR.tx=x;else if(m==='up'){BR.tx=null}},
 tap:function(){if(BR.stuck)launch();else if(BR.laser>0)shoot()},
 press:function(k){if(k==='a'){if(BR.stuck)launch();else if(BR.laser>0)shoot()}},release:function(){},
 update:function(dt){var p=BR.p;BR.t+=dt;if(BR.slow>0)BR.slow-=dt;if(BR.wide>0){BR.wide-=dt;if(BR.wide<=0)BR.pw=p.pw}if(BR.laser>0)BR.laser-=dt;
  var pv=A.inp.l?-1:A.inp.r?1:0;if(pv){BR.tx=null;BR.px+=pv*360*dt}if(BR.tx!=null){BR.px+=A.clamp(BR.tx-BR.px,-900*dt,900*dt)}BR.px=A.clamp(BR.px,BR.pw/2,W0-BR.pw/2);
  BR.b.forEach(function(k){if(k.fl>0)k.fl-=dt});
  if(BR.stuck){BR.balls[0].x=BR.px;BR.balls[0].y=PY-6}
  else{var sc=BR.slow>0?.65:1;for(var s=0;s<3;s++){BR.balls.forEach(function(b){var d=dt/3*sc;b.x+=b.vx*d;b.y+=b.vy*d;
      if(b.x<b.r){b.x=b.r;b.vx=Math.abs(b.vx)}if(b.x>W0-b.r){b.x=W0-b.r;b.vx=-Math.abs(b.vx)}if(b.y<b.r){b.y=b.r;b.vy=Math.abs(b.vy)}
      if(b.vy>0&&b.y+b.r>=PY&&b.y<PY+8&&Math.abs(b.x-BR.px)<BR.pw/2+b.r){var o=A.clamp((b.x-BR.px)/(BR.pw/2),-1,1),sp=Math.min(430,Math.hypot(b.vx,b.vy)*1.012),a=o*1.05;b.vx=Math.sin(a)*sp;b.vy=-Math.cos(a)*sp;b.y=PY-b.r;A.sfx('pong');BR.fl=.08}
      for(var i=0;i<BR.b.length;i++){var k=BR.b[i];if(!k.hp)continue;var cx=A.clamp(b.x,k.x,k.x+k.w),cy=A.clamp(b.y,k.y,k.y+k.h),dx=b.x-cx,dy=b.y-cy;
        if(dx*dx+dy*dy<b.r*b.r){if(dx===0&&dy===0)b.vy=-b.vy;else if(Math.abs(dx)>Math.abs(dy)){b.vx=Math.abs(b.vx)*(dx>0?1:-1);b.x+=dx>0?1:-1}else{b.vy=Math.abs(b.vy)*(dy>0?1:-1);b.y+=dy>0?1:-1}breakIt(k);break}}})}
    var before=BR.balls.length;BR.balls=BR.balls.filter(function(b){return b.y<H0+10});
    if(!BR.balls.length){if(A.hurt())return;BR.pu=[];BR.laser=0;serve()}}
  BR.pu.forEach(function(u){u.y+=75*dt;if(u.y>PY-4&&u.y<PY+12&&Math.abs(u.x-BR.px)<BR.pw/2+8){u.got=1;A.sfx('power');A.score+=50;
    if(u.k==='W'){BR.pw=Math.min(130,p.pw*1.55);BR.wide=12}else if(u.k==='M'&&!BR.stuck){var b0=BR.balls[0];[-.4,.4].forEach(function(a){var sp=Math.hypot(b0.vx,b0.vy)||BR.sp;BR.balls.push(newBall(b0.x,b0.y,Math.sin(a)*sp,-Math.abs(Math.cos(a)*sp)))})}else if(u.k==='S')BR.slow=9;else if(u.k==='H'){A.lives++;A.stdHud()}else if(u.k==='L')BR.laser=10;A.float(u.x,PY-14,{W:'WIDE',M:'MULTI',S:'SLOW',H:'+LIFE',L:'LASER'}[u.k],'#fff')}});
  BR.pu=BR.pu.filter(function(u){return !u.got&&u.y<H0+10});
  BR.sh=(BR.sh||[]);BR.sh.forEach(function(s){s.y-=520*dt;BR.b.forEach(function(k){if(k.hp&&!s.d&&s.x>k.x&&s.x<k.x+k.w&&s.y>k.y&&s.y<k.y+k.h){s.d=1;breakIt(k)}})});BR.sh=BR.sh.filter(function(s){return !s.d&&s.y>0});
  if(BR.left<=0){A.score+=200+A.lives*50;A.win()}},
 draw:function(c){var g=c.createLinearGradient(0,0,0,H0);g.addColorStop(0,'#10162f');g.addColorStop(1,'#060912');c.fillStyle=g;c.fillRect(0,0,W0,H0);
  BR.b.forEach(function(k){if(!k.hp)return;c.fillStyle=k.fl>0?'#fff':k.c;c.fillRect(k.x,k.y,k.w,k.h);c.fillStyle='rgba(255,255,255,.28)';c.fillRect(k.x,k.y,k.w,3);if(k.mh>1&&!k.un){c.fillStyle='rgba(0,0,0,.35)';c.fillRect(k.x,k.y+k.h-3,k.w*(k.hp/k.mh),3)}if(k.un){c.strokeStyle='#cfd6e6';c.strokeRect(k.x+.5,k.y+.5,k.w-1,k.h-1)}});
  BR.pu.forEach(function(u){c.fillStyle={W:'#5ef3a0',M:'#ffd166',S:'#4cc9f0',H:'#ff4d6d',L:'#ff9f1c'}[u.k];c.beginPath();c.arc(u.x,u.y,9,0,7);c.fill();c.fillStyle='#000';c.font='bold 11px Rokkitt,Georgia,serif';c.textAlign='center';c.fillText(u.k,u.x,u.y+4)});
  (BR.sh||[]).forEach(function(s){c.fillStyle='#ff9f1c';c.fillRect(s.x-1,s.y,2,9)});
  c.fillStyle=BR.fl>0?'#fff':BR.laser>0?'#ff9f1c':'#5ef3a0';var px=BR.px-BR.pw/2;c.beginPath();c.roundRect?c.roundRect(px,PY,BR.pw,10,5):c.rect(px,PY,BR.pw,10);c.fill();
  if(BR.stuck){c.fillStyle='rgba(255,255,255,.6)';c.font='bold 12px Rokkitt,Georgia,serif';c.textAlign='center';c.fillText('Tap to launch',W0/2,H0/2+40)}
  BR.balls.forEach(function(b){c.fillStyle='#fff';c.beginPath();c.arc(b.x,b.y,b.r,0,7);c.fill()});
  if(BR.slow>0){c.fillStyle='#4cc9f0';c.fillRect(0,H0-3,W0*BR.slow/9,3)}}};
function shoot(){if(BR.shT&&BR.t-BR.shT<.2)return;BR.shT=BR.t;BR.sh=BR.sh||[];BR.sh.push({x:BR.px-BR.pw/2+4,y:PY},{x:BR.px+BR.pw/2-4,y:PY});A.sfx('laser')}

A.init(GAME);
