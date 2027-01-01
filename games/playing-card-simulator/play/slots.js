(function(){'use strict';window.__GK='slots';window.__SELF='slots';
/* ---------- shared effects: deal + win animations ---------- */
var FX=(function(){
  var DEALS=['fly','drop','spin','fan','scatter','rise','slideL','slideR','zoom','pop','flipin','cornerTL','cornerTR','cornerBL','cornerBR','burst','swirl','tumble','zigzag','hurl'],
  WINS=['confetti','fireworks','rain','bounce','stars','balloons','snow','hearts','coins','sparkle','rings','spiral','meteor','lanterns','bubbles','beams','petals','digits','fountain','equalizer','rainbow'];
  var DEAL_LABELS={fly:'Fly',drop:'Drop',spin:'Spin',fan:'Fan',scatter:'Scatter',rise:'Rise',slideL:'Slide left',slideR:'Slide right',zoom:'Zoom in',pop:'Pop',flipin:'Flip in',cornerTL:'Top-left',cornerTR:'Top-right',cornerBL:'Bottom-left',cornerBR:'Bottom-right',burst:'Burst',swirl:'Swirl',tumble:'Tumble',zigzag:'Zig-zag',hurl:'Hurl'};
  var WIN_LABELS={confetti:'Confetti',fireworks:'Fireworks',rain:'Suit rain',bounce:'Cascade',stars:'Stars',balloons:'Balloons',snow:'Snowfall',hearts:'Hearts',coins:'Gold coins',sparkle:'Sparkle',rings:'Ripples',spiral:'Spiral',meteor:'Meteors',lanterns:'Lanterns',bubbles:'Bubbles',beams:'Light beams',petals:'Petals',digits:'Digit rain',fountain:'Fountain',equalizer:'Equalizer',rainbow:'Rainbow'};
  var cur='fly',on=false,cv=null,raf=0,zz=false;
  function pick(a){return a[Math.floor(Math.random()*a.length)]}
  function begin(style){clearTimeout(tm);on=true;cur=(style==='random'||!style)?pick(DEALS):style}
  var tm=0;
  function end(){on=false}
  function finish(els,ms){clearTimeout(tm);tm=setTimeout(function(){clean(els);on=false},ms)}
  // returns [x0,y0] start position for a card that will land at (tx,ty); sets start look, then schedules the landing look
  function start(el,tx,ty,sx,sy,W,H,w){
    if(!on||cur==='off')return [sx,sy];
    var x=sx,y=sy;el.style.opacity='0';
    if(cur==='fly'){el.style.rotate=(Math.random()*40-20)+'deg'}
    else if(cur==='drop'){x=tx;y=-w*2;el.style.rotate=(Math.random()*30-15)+'deg'}
    else if(cur==='spin'){x=tx;y=ty;el.style.scale='0';el.style.rotate='540deg'}
    else if(cur==='fan'){x=W/2-w/2;y=H+w;el.style.rotate=(Math.random()*160-80)+'deg'}
    else if(cur==='rise'){x=tx;y=H+w;el.style.rotate=(Math.random()*20-10)+'deg'}
    else if(cur==='slideL'){x=-2*w;y=ty}
    else if(cur==='slideR'){x=W+w;y=ty}
    else if(cur==='zoom'){x=tx;y=ty;el.style.scale='3'}
    else if(cur==='pop'){x=tx;y=ty;el.style.scale='0'}
    else if(cur==='flipin'){x=tx;y=ty;el.style.rotate='180deg';el.style.scale='.3'}
    else if(cur==='cornerTL'){x=-w;y=-w;el.style.rotate='-90deg'}
    else if(cur==='cornerTR'){x=W;y=-w;el.style.rotate='90deg'}
    else if(cur==='cornerBL'){x=-w;y=H;el.style.rotate='90deg'}
    else if(cur==='cornerBR'){x=W;y=H;el.style.rotate='-90deg'}
    else if(cur==='burst'){x=W/2-w/2;y=H/2-w;el.style.scale='.2';el.style.rotate=(Math.random()*360-180)+'deg'}
    else if(cur==='swirl'){x=W/2-w/2;y=H/2-w;el.style.scale='0';el.style.rotate='1080deg'}
    else if(cur==='tumble'){x=tx+(Math.random()*2-1)*w*3;y=-2*w;el.style.rotate=(Math.random()<.5?-1:1)*720+'deg'}
    else if(cur==='zigzag'){zz=!zz;x=zz?-2*w:W+w;y=ty-w*2;el.style.rotate=(zz?-1:1)*40+'deg'}
    else if(cur==='hurl'){x=sx;y=sy;el.style.scale='.3';el.style.rotate='720deg'}
    else{var side=Math.floor(Math.random()*4);x=side<2?(side?W+w:-2*w):Math.random()*W;y=side>=2?(side===2?-2*w:H+w):Math.random()*H;el.style.rotate=(Math.random()*720-360)+'deg'}
    el.style.transitionDuration=(cur==='fly'||cur==='hurl'?'.45s':'.6s')+',.6s,.6s,.3s';
    setTimeout(function(){el.style.opacity='1';el.style.rotate='0deg';el.style.scale='1'},30);
    return [x,y];
  }
  function clean(els){Object.keys(els).forEach(function(k){var e=els[k];e.style.transitionDuration='';e.style.transitionDelay='';e.style.rotate='';e.style.scale='';e.style.opacity=''})}
  /* ----- win ----- */
  function canvas(){
    if(cv)cv.remove();cv=document.createElement('canvas');cv.id='fxc';var d=window.devicePixelRatio||1;
    cv.width=innerWidth*d;cv.height=innerHeight*d;document.body.appendChild(cv);var g=cv.getContext('2d');g.scale(d,d);return g;
  }

  /* ----- extra win animations: whole-frame drawers; S = persistent state ----- */
  var EX={};
  function rr(a,b){return a+Math.random()*(b-a)}
  function sprites(list,n,vyMin,vyMax,sway,fromBottom,size){return function(g,S,dt,el,W,H){
    if(!S.p){S.p=[];for(var i=0;i<n;i++)S.p.push({x:rr(0,W),y:fromBottom?rr(H,H*1.8):rr(-H,0),vy:fromBottom?-rr(vyMin,vyMax):rr(vyMin,vyMax),s:rr(size[0],size[1]),t:list[Math.floor(Math.random()*list.length)],ph:rr(0,6),r:rr(-.5,.5)})}
    S.p.forEach(function(p){p.y+=p.vy*dt;p.x+=Math.sin(el*1.6+p.ph)*sway*dt;g.save();g.translate(p.x,p.y);g.rotate(Math.sin(el*1.3+p.ph)*.5);g.font=p.s+'px serif';g.textAlign='center';g.fillText(p.t,0,0);g.restore()})}}
  EX.snow=function(g,S,dt,el,W,H){if(!S.p){S.p=[];for(var i=0;i<130;i++)S.p.push({x:rr(0,W),y:rr(-H,0),vy:rr(50,160),r:rr(2,6),ph:rr(0,6)})}
    g.fillStyle='rgba(255,255,255,.92)';S.p.forEach(function(p){p.y+=p.vy*dt;p.x+=Math.sin(el*1.4+p.ph)*28*dt;g.beginPath();g.arc(p.x,p.y,p.r,0,6.283);g.fill()})};
  EX.hearts=sprites(['❤️','💖','💗','💕','♥'],36,110,300,40,true,[28,60]);
  EX.lanterns=sprites(['🏮','🏮','✨','🏮'],26,70,160,30,true,[36,66]);
  EX.petals=sprites(['🌸','🌸','🌺','🌼','🌷'],44,60,170,70,false,[24,44]);
  EX.coins=function(g,S,dt,el,W,H){if(!S.p){S.p=[];for(var i=0;i<70;i++)S.p.push({x:rr(0,W),y:rr(-H,0),vy:rr(200,420),r:rr(12,22),ph:rr(0,6),sp:rr(4,9)})}
    S.p.forEach(function(p){p.y+=p.vy*dt;var sx=Math.abs(Math.cos(el*p.sp+p.ph));g.save();g.translate(p.x,p.y);g.scale(Math.max(.15,sx),1);g.fillStyle='#ffc83d';g.beginPath();g.arc(0,0,p.r,0,6.283);g.fill();g.strokeStyle='#b8860b';g.lineWidth=2.5;g.stroke();g.fillStyle='#b8860b';g.font='900 '+p.r+'px sans-serif';g.textAlign='center';g.fillText('$',0,p.r*.35);g.restore()})};
  EX.sparkle=function(g,S,dt,el,W,H){if(!S.p)S.p=[];if(Math.random()<.6)for(var k=0;k<3;k++)S.p.push({x:rr(0,W),y:rr(0,H),life:1,s:rr(14,38),c:['#fff','#ffe58a','#9fe8ff','#ffb3d9'][Math.floor(Math.random()*4)]});
    S.p=S.p.filter(function(p){return p.life>0});S.p.forEach(function(p){p.life-=dt*1.1;var a=Math.sin(Math.max(0,p.life)*Math.PI),s=p.s*a;g.globalAlpha=a;g.fillStyle=p.c;g.beginPath();g.moveTo(p.x,p.y-s);g.quadraticCurveTo(p.x,p.y,p.x+s,p.y);g.quadraticCurveTo(p.x,p.y,p.x,p.y+s);g.quadraticCurveTo(p.x,p.y,p.x-s,p.y);g.quadraticCurveTo(p.x,p.y,p.x,p.y-s);g.fill()});g.globalAlpha=1};
  EX.rings=function(g,S,dt,el,W,H){if(!S.p)S.p=[];S.n=(S.n||0)+dt;if(S.n>.28){S.n=0;S.p.push({x:rr(W*.15,W*.85),y:rr(H*.15,H*.85),r:0,c:['#4fd1ff','#ffc83d','#ff5c7a','#7cff8a','#c48bff'][Math.floor(Math.random()*5)]})}
    S.p=S.p.filter(function(p){return p.r<260});S.p.forEach(function(p){p.r+=dt*230;g.globalAlpha=Math.max(0,1-p.r/260);g.strokeStyle=p.c;g.lineWidth=5;g.beginPath();g.arc(p.x,p.y,p.r,0,6.283);g.stroke();g.beginPath();g.arc(p.x,p.y,p.r*.6,0,6.283);g.stroke()});g.globalAlpha=1};
  EX.spiral=function(g,S,dt,el,W,H){if(!S.p){S.p=[];for(var i=0;i<140;i++)S.p.push({a:rr(0,6.283),d:rr(0,1),c:['#ffc83d','#ff5c7a','#4fd1ff','#7cff8a','#c48bff','#fff'][i%6]})}
    S.p.forEach(function(p){p.a+=dt*2.2;p.d+=dt*.42;if(p.d>1.3)p.d=0;var r=p.d*Math.max(W,H)*.75;g.globalAlpha=Math.max(0,1.2-p.d);g.fillStyle=p.c;g.beginPath();g.arc(W/2+Math.cos(p.a+p.d*5)*r,H/2+Math.sin(p.a+p.d*5)*r,3+p.d*7,0,6.283);g.fill()});g.globalAlpha=1};
  EX.meteor=function(g,S,dt,el,W,H){if(!S.p)S.p=[];if(Math.random()<.35)S.p.push({x:rr(W*.2,W*1.2),y:rr(-120,H*.3),vx:-rr(380,700),vy:rr(380,700),l:rr(60,150)});
    S.p=S.p.filter(function(p){return p.x>-200&&p.y<H+200});S.p.forEach(function(p){p.x+=p.vx*dt;p.y+=p.vy*dt;var n=Math.hypot(p.vx,p.vy),ux=p.vx/n,uy=p.vy/n,gr=g.createLinearGradient(p.x,p.y,p.x-ux*p.l,p.y-uy*p.l);gr.addColorStop(0,'#fff');gr.addColorStop(1,'rgba(255,200,61,0)');g.strokeStyle=gr;g.lineWidth=4;g.lineCap='round';g.beginPath();g.moveTo(p.x,p.y);g.lineTo(p.x-ux*p.l,p.y-uy*p.l);g.stroke();g.fillStyle='#fff';g.beginPath();g.arc(p.x,p.y,4,0,6.283);g.fill()})};
  EX.bubbles=function(g,S,dt,el,W,H){if(!S.p){S.p=[];for(var i=0;i<55;i++)S.p.push({x:rr(0,W),y:rr(H,H*1.7),vy:-rr(60,200),r:rr(10,44),ph:rr(0,6)})}
    S.p.forEach(function(p){p.y+=p.vy*dt;p.x+=Math.sin(el*1.5+p.ph)*24*dt;g.strokeStyle='rgba(170,235,255,.9)';g.fillStyle='rgba(170,235,255,.16)';g.lineWidth=2.5;g.beginPath();g.arc(p.x,p.y,p.r,0,6.283);g.fill();g.stroke();g.fillStyle='rgba(255,255,255,.7)';g.beginPath();g.arc(p.x-p.r*.35,p.y-p.r*.35,p.r*.18,0,6.283);g.fill()})};
  EX.beams=function(g,S,dt,el,W,H){var cx=W/2,cy=H*.55,L=Math.max(W,H)*1.3,cols=['#ffc83d','#ff5c7a','#4fd1ff','#7cff8a','#c48bff','#ffffff'];g.globalCompositeOperation='lighter';
    for(var i=0;i<8;i++){var a=el*.9*(i%2?-1:1)+i*.785,gr=g.createLinearGradient(cx,cy,cx+Math.cos(a)*L,cy+Math.sin(a)*L);gr.addColorStop(0,'rgba(255,255,255,.5)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.beginPath();g.moveTo(cx,cy);g.arc(cx,cy,L,a-.07,a+.07);g.closePath();g.fill()}g.globalCompositeOperation='source-over'};
  EX.digits=function(g,S,dt,el,W,H){if(!S.p){S.p=[];var n=Math.floor(W/26);for(var i=0;i<n;i++)S.p.push({x:i*26+8,y:rr(-H,0),vy:rr(160,380),t:[]})}
    g.font='900 22px monospace';S.p.forEach(function(p){p.y+=p.vy*dt;for(var k=0;k<9;k++){g.globalAlpha=Math.max(0,1-k*.12);g.fillStyle=k?'#3ddc6b':'#d8ffe3';g.fillText(String((Math.floor(el*9+p.x*7+k*3))%9+1),p.x,p.y-k*24)}if(p.y-220>H)p.y=rr(-200,0)});g.globalAlpha=1};
  EX.fountain=function(g,S,dt,el,W,H){if(!S.p)S.p=[];for(var k=0;k<5;k++)S.p.push({x:W/2,y:H,vx:rr(-170,170),vy:-rr(560,900),c:['#ffc83d','#ff5c7a','#4fd1ff','#7cff8a','#c48bff','#fff'][Math.floor(Math.random()*6)],r:rr(3,7)});
    S.p=S.p.filter(function(p){return p.y<H+40});S.p.forEach(function(p){p.vy+=900*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;g.fillStyle=p.c;g.beginPath();g.arc(p.x,p.y,p.r,0,6.283);g.fill()})};
  EX.equalizer=function(g,S,dt,el,W,H){var n=Math.max(8,Math.floor(W/34)),bw=W/n,cols=['#ff5c7a','#ffc83d','#7cff8a','#4fd1ff','#c48bff'];
    for(var i=0;i<n;i++){var h=(Math.sin(el*5+i*.7)*.5+.5)*(Math.sin(el*2.3+i*1.9)*.3+.7)*H*.55+20;g.fillStyle=cols[i%5];g.fillRect(i*bw+3,H-h,bw-6,h);g.fillStyle='rgba(255,255,255,.7)';g.fillRect(i*bw+3,H-h-8,bw-6,5)}};
  EX.rainbow=function(g,S,dt,el,W,H){var cols=['#ff4d4d','#ff9f40','#ffe14d','#4ddc6b','#4fa8ff','#8b5cf6'],cx=W/2,cy=H*.7,k=Math.min(1,el/1.1);g.lineWidth=22;
    cols.forEach(function(c,i){var r=Math.min(W*.46,260)-i*20;g.strokeStyle=c;g.globalAlpha=.92;g.beginPath();g.arc(cx,cy,r,Math.PI,Math.PI+Math.PI*k);g.stroke()});g.globalAlpha=1;
    g.font='54px serif';g.textAlign='center';g.fillText('☁️',cx-Math.min(W*.46,260),cy+20);g.fillText('☁️',cx+Math.min(W*.46,260),cy+20);
    if(!S.p){S.p=[];for(var i=0;i<40;i++)S.p.push({x:rr(0,W),y:rr(-H*.6,0),vy:rr(100,260),c:cols[i%6]})}S.p.forEach(function(p){p.y+=p.vy*dt;g.fillStyle=p.c;g.fillRect(p.x,p.y,6,12)})};
  function win(style){
    if(style==='off')return;if(!style||style==='random')style=pick(WINS);
    cancelAnimationFrame(raf);var g=canvas(),W=innerWidth,H=innerHeight,P=[],t0=performance.now(),T=3800,cols=['#ffc83d','#ff5c7a','#4fd1ff','#7cff8a','#c48bff','#fff'];
    function R(a,b){return a+Math.random()*(b-a)}
    var fireAt=[0,.35,.75,1.2,1.7,2.2],fired=0,clear=true,EXS=null;
    if(style==='confetti'){for(var i=0;i<170;i++)P.push({x:R(0,W),y:R(-H,0),vx:R(-60,60),vy:R(120,320),r:R(0,6),vr:R(-8,8),w:R(6,12),h:R(10,18),c:pick(cols)})}
    if(style==='rain'){var su=['♠','♥','♦','♣'];for(var i=0;i<60;i++){var k=Math.floor(Math.random()*4);P.push({x:R(0,W),y:R(-H,0),vy:R(140,380),s:R(26,60),t:su[k],c:k===1||k===2?'#ff5c7a':'#ffffff',ph:R(0,6),vx:R(-20,20)})}}
    if(style==='bounce'){clear=false;var rk=['A','K','Q','J','10','9','8','7'],su2=['♠','♥','♦','♣'];for(var i=0;i<14;i++)P.push({x:R(40,W-80),y:R(-300,-40),vx:R(-190,190),vy:R(0,120),w:54,h:76,t:rk[i%8]+su2[i%4],c:i%4===1||i%4===2?'#d02a3a':'#111',born:i*160})}
    if(style==='stars'){for(var i=0;i<90;i++){var a=R(0,6.283),sp=R(120,520);P.push({x:W/2,y:H/2,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,s:R(14,40),r:R(0,6),vr:R(-6,6),c:pick(['#ffc83d','#ffe58a','#fff','#ff9f40'])})}}
    if(style==='balloons'){var bc=['🎈','🎈','⭐','🎉','🎈'];for(var i=0;i<28;i++)P.push({x:R(0,W),y:R(H,H*1.8),vy:R(-260,-120),s:R(34,64),t:pick(bc),ph:R(0,6)})}
    var last=t0;
    function frame(now){
      var el=(now-t0)/1000,dt=Math.min(.05,(now-last)/1000);last=now;
      if(clear)g.clearRect(0,0,W,H);
      if(EX[style]){if(!EXS)EXS={};EX[style](g,EXS,dt,el,W,H)}
      else if(style==='fireworks'){
        g.fillStyle='rgba(0,0,0,.0)';
        while(fired<fireAt.length&&el>=fireAt[fired]){var cx=R(W*.15,W*.85),cy=R(H*.15,H*.5),c=pick(cols),n=70;for(var i=0;i<n;i++){var a=i/n*6.283+R(-.1,.1),sp=R(90,330);P.push({x:cx,y:cy,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,life:1,c:c})}fired++}
        P.forEach(function(p){p.vy+=240*dt;p.vx*=.985;p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt*.62;if(p.life>0){g.globalAlpha=Math.max(0,p.life);g.fillStyle=p.c;g.beginPath();g.arc(p.x,p.y,3.2,0,6.283);g.fill()}});g.globalAlpha=1;
      }else P.forEach(function(p){
        if(style==='confetti'){p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=p.vr*dt;g.save();g.translate(p.x,p.y);g.rotate(p.r);g.fillStyle=p.c;g.fillRect(-p.w/2,-p.h/2,p.w,p.h);g.restore()}
        else if(style==='rain'){p.y+=p.vy*dt;p.x+=Math.sin(el*2+p.ph)*30*dt+p.vx*dt;g.font='900 '+p.s+'px sans-serif';g.fillStyle=p.c;g.globalAlpha=.9;g.fillText(p.t,p.x,p.y);g.globalAlpha=1}
        else if(style==='bounce'){if(el*1000<p.born)return;p.vy+=900*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.y+p.h>H){p.y=H-p.h;p.vy*=-.78;if(Math.abs(p.vy)<40)p.vy=-40}if(p.x<0||p.x+p.w>W){p.vx*=-1;p.x=Math.max(0,Math.min(W-p.w,p.x))}
          g.fillStyle='#fffdf5';g.strokeStyle='#999';g.lineWidth=1.5;g.beginPath();if(g.roundRect)g.roundRect(p.x,p.y,p.w,p.h,7);else g.rect(p.x,p.y,p.w,p.h);g.fill();g.stroke();g.fillStyle=p.c;g.font='900 24px sans-serif';g.fillText(p.t,p.x+6,p.y+32)}
        else if(style==='stars'){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.992;p.vy*=.992;p.r+=p.vr*dt;g.save();g.translate(p.x,p.y);g.rotate(p.r);g.globalAlpha=Math.max(0,1-el/T*1000*.95);g.fillStyle=p.c;g.font='900 '+p.s+'px sans-serif';g.textAlign='center';g.fillText('★',0,p.s/3);g.restore()}
        else if(style==='balloons'){p.y+=p.vy*dt;p.x+=Math.sin(el*2+p.ph)*40*dt;g.font=p.s+'px serif';g.fillText(p.t,p.x,p.y)}
      });
      if(el*1000<T)raf=requestAnimationFrame(frame);else{if(cv){cv.remove();cv=null}}
    }
    raf=requestAnimationFrame(frame);
  }
  return {finish:finish,DEAL_LABELS:DEAL_LABELS,WIN_LABELS:WIN_LABELS,begin:begin,end:end,start:start,clean:clean,win:win,DEALS:DEALS,WINS:WINS,get on(){return on}};
})();
/* ================= CASINO CORE ================= */
var $=function(id){return document.getElementById(id)};
var LINK_HTML='<a class="xlink" data-go="hub">🏠 Home</a><a class="xlink" data-go="blackjack">🃏 Blackjack</a><a class="xlink" data-go="slots">🎰 Card Slots</a><a class="xlink" data-go="holdem">♠ Hold\'em</a><a class="xlink" data-go="omaha">♦ Omaha</a><a class="xlink" data-go="draw">✋ 5-Card Draw</a><a class="xlink" data-go="stud">7️⃣ 7-Card Stud</a><a class="xlink" data-go="jewel">💎 Jewels Game</a>';
if(window.__SELF)LINK_HTML=LINK_HTML.replace(new RegExp('<a class="xlink" data-go="'+window.__SELF+'">[^<]*</a>'),'');
var SUITS=['♠','♥','♦','♣'],RANKS={11:'J',12:'Q',13:'K',14:'A',15:'★'};
function rl(r){return RANKS[r]||String(r)}
function fm(n){return '$'+Math.round(n).toLocaleString()}
var SPD=1;function sleep(ms){return new Promise(function(r){setTimeout(r,ms*SPD)})}
function rnd(a,b){return a+Math.random()*(b-a)}
function pick(a){return a[Math.floor(Math.random()*a.length)]}
function newDeck(n,jokers){var d=[];for(var k=0;k<(n||1);k++){for(var s=0;s<4;s++)for(var r=2;r<=14;r++)d.push({r:r,s:s});for(var j=0;j<(jokers||0);j++)d.push({r:15,s:4,j:1})}return shuffle(d)}
function shuffle(a){for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
function isRed(c){return c.s===1||c.s===2}
function cardEl(c,o){
  o=o||{};var e=document.createElement('div');e.className='pc'+(o.cls?' '+o.cls:'');
  if(o.down||!c){e.classList.add('dn');e.innerHTML='<u></u>';return e}
  if(c.j){e.classList.add('jk');e.innerHTML='<b class="rk">JK</b><i class="su">★</i><span class="pp">★</span>';return e}
  e.classList.add(isRed(c)?'rd':'bk');e.innerHTML='<b class="rk">'+rl(c.r)+'</b><i class="su">'+SUITS[c.s]+'</i><span class="pp">'+SUITS[c.s]+'</span>';return e;
}
/* ---------- hand evaluation ---------- */
function eval5(cs){ // natural 5 cards -> higher is better
  var rs=cs.map(function(c){return c.r}).sort(function(a,b){return b-a}),cnt={};rs.forEach(function(r){cnt[r]=(cnt[r]||0)+1});
  var flush=cs.every(function(c){return c.s===cs[0].s});
  var uniq=Object.keys(cnt).map(Number).sort(function(a,b){return cnt[b]-cnt[a]||b-a});
  var straight=0;if(uniq.length===5){if(rs[0]-rs[4]===4)straight=rs[0];else if(rs[0]===14&&rs[1]===5&&rs[4]===2)straight=5}
  var g=uniq.map(function(r){return cnt[r]}).join(''),cat;
  if(g==='5')cat=9;else if(straight&&flush)cat=8;else if(g==='41')cat=7;else if(g==='32')cat=6;else if(flush)cat=5;else if(straight)cat=4;else if(g==='311')cat=3;else if(g==='221')cat=2;else if(g==='2111')cat=1;else cat=0;
  var ks=straight?[straight]:uniq,v=cat;for(var i=0;i<5;i++)v=v*15+(ks[i]||0);return v;
}
var CATN=['High card','Pair','Two pair','Three of a kind','Straight','Flush','Full house','Four of a kind','Straight flush','Five of a kind'];
function catOf(v){return Math.floor(v/759375)} // 15^5
function catName(v){var c=catOf(v);if(c===8&&Math.floor(v/50625)%15===14)return 'Royal flush';return CATN[c]}
function evalW(cs,isW){ // with wilds
  var nat=[],w=0;cs.forEach(function(c){if(isW(c))w++;else nat.push(c)});
  if(!w)return eval5(cs);if(w>=4)return 9*759375+14*50625;
  var suit=nat.every(function(c){return c.s===nat[0].s})?nat[0].s:0,best=-1;
  (function rec(i,arr){if(i===w){var v=eval5(nat.concat(arr));if(v>best)best=v;return}
    for(var r=14;r>=2;r--)rec(i+1,arr.concat([{r:r,s:suit}]))})(0,[]);
  return best;
}
function combos(a,k){var out=[];(function rec(s,cur){if(cur.length===k){out.push(cur.slice());return}for(var i=s;i<a.length;i++){cur.push(a[i]);rec(i+1,cur);cur.pop()}})(0,[]);return out}
var C75=combos([0,1,2,3,4,5,6],5),C65=combos([0,1,2,3,4,5],5);
function bestHi(cards,isW){
  if(cards.length<=5){if(cards.length<5)return -1;return isW?evalW(cards,isW):eval5(cards)}
  var idx=cards.length===7?C75:cards.length===6?C65:combos(cards.map(function(_,i){return i}),5),best=-1;
  for(var i=0;i<idx.length;i++){var h=idx[i].map(function(j){return cards[j]}),v=isW?evalW(h,isW):eval5(h);if(v>best)best=v}return best;
}
function low5(cs){ // A-5 razz: lower is better
  var cnt={};cs.forEach(function(c){var r=c.r===14?1:c.r;cnt[r]=(cnt[r]||0)+1});
  var u=Object.keys(cnt).map(Number).sort(function(a,b){return cnt[b]-cnt[a]||b-a}),g=u.map(function(r){return cnt[r]}).join(''),cat=g==='5'?6:g==='41'?5:g==='32'?4:g==='311'?3:g==='221'?2:g==='2111'?1:0,v=cat;
  for(var i=0;i<5;i++)v=v*15+(u[i]||0);return v;
}
function bestLow(cards,f){var idx=cards.length===7?C75:cards.length===6?C65:cards.length===5?[[0,1,2,3,4]]:combos(cards.map(function(_,i){return i}),Math.min(5,cards.length)),best=1e12;
  idx.forEach(function(ix){var v=f(ix.map(function(j){return cards[j]}));if(v<best)best=v});return best}
/* ---------- settings / session ---------- */
var GK=window.__GK||'cas',ST={start:1000,speed:1,dealfx:'random',winfx:'random',mode:0,vp:5,side:false,table:0,bet:10,cards:5},stats={peak:{},hands:0,wins:0,busts:0,cashed:0};
try{var a_=JSON.parse(localStorage.getItem(GK+'.st')||'null');if(a_)for(var k_ in a_)if(k_ in ST)ST[k_]=a_[k_];var b_=JSON.parse(localStorage.getItem(GK+'.stats')||'null');if(b_)for(var k2_ in b_)stats[k2_]=b_[k2_]}catch(e){}
function save(){if(window.__ADV&&window.__ADV.g===window.__SELF)return;try{localStorage.setItem(GK+'.st',JSON.stringify(ST));localStorage.setItem(GK+'.stats',JSON.stringify(stats))}catch(e){}}
if(window.__ADV&&window.__ADV.g===window.__SELF){for(var k3_ in window.__ADV.st)if(k3_ in ST)ST[k3_]=window.__ADV.st[k3_]}
SPD=ST.speed;
var SESS=null,fresh=true,menuOpen=false,modalOpen=false,AUTO=false;
function newSession(){SESS={chips:ST.start,peak:ST.start,start:ST.start,hands:0,wins:0,mode:ST.mode,over:false};}
window.__scoreInfo=function(){if(!SESS||!SESS.over||SESS.hands<3)return null;return {ref:SESS,bucket:'Start '+fm(SESS.start),metric:'chips',low:0,value:SESS.peak,par:Math.round(SESS.start*1.5)}};
function setChips(n){SESS.chips=Math.max(0,Math.round(n));if(window.__ADV&&window.__ADV.goal&&window.__advWin&&SESS.chips>=window.__ADV.goal&&!SESS.over&&!SESS.advd){SESS.advd=1;setTimeout(window.__advWin,900)}if(SESS.chips>SESS.peak)SESS.peak=SESS.chips;var b=stats.peak[SESS.mode]||0;if(SESS.chips>b){stats.peak[SESS.mode]=SESS.chips}hudRefresh()}
/* ---------- UI helpers ---------- */
function toast(t){var e=$('toast');e.textContent=t;e.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(function(){e.classList.remove('on')},1500)}
function modal(t,sub,big,btns){var m=$('modal');m.innerHTML='<div class="box"><h2>'+t+'</h2><div class="sub">'+(sub||'')+'</div>'+(big?'<div class="big">'+big+'</div>':'')+'<div class="mbtns"></div></div>';var box=m.querySelector('.mbtns');btns.forEach(function(b){var e=document.createElement('button');e.textContent=b.l;if(b.p)e.className='pri';e.onclick=b.f;box.appendChild(e)});m.classList.add('on');modalOpen=true}
function closeModal(){$('modal').classList.remove('on');modalOpen=false}
var DFX=['slide','drop','fan','flip','pop','spin','rise','swing'],DLAB={slide:'Slide from deck',drop:'Drop',fan:'Fan',flip:'Flip',pop:'Pop',spin:'Spin',rise:'Rise',swing:'Swing'};
function dealFx(el,i){ // animate a card element appearing
  var st=ST.dealfx;if(st==='off')return;if(st==='random')st=pick(DFX);
  var m={slide:['-60vw','-30vh','-25deg',1],drop:['0px','-60vh','0deg',1],fan:['0px','10vh','-90deg',.6],flip:['0px','0px','90deg',.2],pop:['0px','0px','0deg',0],spin:['0px','0px','360deg',0],rise:['0px','50vh','0deg',1],swing:['40vw','-20vh','40deg',1]}[st];
  el.style.setProperty('--tx',m[0]);el.style.setProperty('--ty',m[1]);el.style.setProperty('--r',m[2]);el.style.setProperty('--s',m[3]);el.style.animationDelay=(i||0)*90*SPD+'ms';el.classList.add('in');
  setTimeout(function(){el.classList.remove('in');el.style.animationDelay=''},900*SPD+(i||0)*90);
}
function chipRow(vals,id){return '<div class="chips2" id="'+id+'">'+vals.map(function(v){return '<button class="ch c'+v+'" title="Add '+v+'" data-prop="chip" data-face="1" data-k="ch'+v+'" data-v="'+v+'">'+(v>=1000?v/1000+'K':v)+'</button>'}).join('')+'</div>'}
window.__dbgChips=function(n){if(SESS)setChips(n)};
function hudRefresh(){if(window.gameHud)window.gameHud()}
/* ---------- over / cash out ---------- */
function gameOver(why){
  if(!SESS||SESS.over)return;SESS.over=true;stats.hands+=SESS.hands;stats.wins+=SESS.wins;var net=SESS.chips-SESS.start;
  if(why==='bust'){stats.busts++}else{stats.cashed++}save();clearSessSave();
  var big=(net>=0?'+':'−')+fm(Math.abs(net));
  if(why==='win'||(why==='cash'&&net>0))setTimeout(function(){window.__fxw(FX,ST.winfx)},200);
  modal(why==='bust'?'Out of chips 💸':why==='win'?'You won! 🏆':why==='time'?'Round complete':'Cashed out 💰',
    why==='bust'?'You ran out of money. Game over.':'You leave with '+fm(SESS.chips)+' (started with '+fm(SESS.start)+').',big+'<small class="bg2">Peak '+fm(SESS.peak)+' · '+SESS.hands+' hands · '+SESS.wins+' won</small>',
    [{l:'New game ('+fm(ST.start)+')',p:true,f:function(){closeModal();startGame(true)}},{l:'Menu',f:function(){closeModal();openMenu()}}]);
}
function cashOut(){if(!SESS||SESS.over)return;modal('Cash out?','Leave the table with '+fm(SESS.chips)+'. This ends the game.','',[{l:'Cash out',p:true,f:function(){closeModal();gameOver('cash')}},{l:'Keep playing',f:function(){closeModal()}}])}
function saveSess(){try{if(SESS&&!SESS.over)localStorage.setItem(GK+'.sess',JSON.stringify(SESS))}catch(e){}}
function clearSessSave(){try{localStorage.removeItem(GK+'.sess')}catch(e){}}
/* ---------- poker betting engine ---------- */
var T=null;
function mkPlayer(id,name,human,stack,ai){return {id:id,name:name,human:human,stack:stack,bet:0,tot:0,folded:false,allin:false,acted:false,cards:[],up:[],ai:ai||{tight:.5,aggr:.5,bluff:.1},out:false}}
function live(){return T.players.filter(function(p){return !p.out&&!p.folded})}
function putChips(p,amt){amt=Math.min(amt,p.stack);p.stack-=amt;p.bet+=amt;p.tot+=amt;if(p.stack<=0){p.stack=0;p.allin=true}if(p.human)setChips(p.stack);return amt}
function potTotal(){return T.pot+T.players.reduce(function(s,p){return s+p.bet},0)}
function collectBets(){T.players.forEach(function(p){T.pot+=p.bet;p.bet=0});renderTable()}
function say(t){var e=$('msg');if(e){e.textContent=t;e.classList.remove('pulse');void e.offsetWidth;e.classList.add('pulse')}}
function opts(p,o){
  var toCall=Math.max(0,T.curBet-p.bet),canRaise=p.stack>toCall&&T.raises<o.cap,minTo,maxTo=p.bet+p.stack;
  if(o.limit){minTo=Math.min(maxTo,T.curBet>0&&T.curBet<o.limitBet?o.limitBet:(T.curBet>0?T.curBet:0)+o.limitBet)}
  else{minTo=Math.min(maxTo,T.curBet>0?T.curBet+Math.max(T.lastRaise,o.minBet):o.minBet)}
  if(o.potLimit){maxTo=Math.min(maxTo,T.curBet+potTotal()+toCall);minTo=Math.min(minTo,maxTo)}
  var others=T.players.filter(function(q){return q!==p&&!q.out&&!q.folded&&!q.allin});if(!others.length&&toCall===0)canRaise=false;
  return {toCall:Math.min(toCall,p.stack),canCheck:toCall===0,canRaise:canRaise,minTo:minTo,maxTo:maxTo,limit:o.limit};
}
async function betRound(start,o){
  var TT=T,n=T.players.length,idx=start,guard=0;T.curBet=Math.max.apply(null,T.players.map(function(p){return p.bet}));T.raises=o.raises||0;T.lastRaise=o.minBet;
  T.players.forEach(function(p){p.acted=false});
  function done(){var act=T.players.filter(function(p){return !p.out&&!p.folded&&!p.allin});if(live().length<=1||!act.length)return true;
    if(act.length===1)return act[0].bet>=T.curBet;return act.every(function(p){return p.acted&&p.bet===T.curBet})}
  while(!done()&&guard++<400){
    var p=T.players[idx];
    if(!p.out&&!p.folded&&!p.allin&&(!p.acted||p.bet<T.curBet)){
      T.turn=p.id;renderTable();var op=opts(p,o),a=await decide(p,op,o);if(T!==TT)throw 'x';
      if(a.t==='fold'){p.folded=true;say(p.name+' folds')}
      else if(a.t==='check'){say(p.name+' checks')}
      else if(a.t==='call'){putChips(p,op.toCall);say(p.name+(p.allin?' calls all-in':' calls '+fm(op.toCall)))}
      else{var had=T.curBet>0,to=Math.max(op.minTo,Math.min(op.maxTo,a.to));if(o.limit)to=op.minTo;var add=to-p.bet;putChips(p,add);
        if(p.bet>T.curBet){var inc=p.bet-T.curBet;if(inc>=T.lastRaise)T.lastRaise=inc;T.curBet=p.bet;T.raises++;T.players.forEach(function(q){if(q!==p)q.acted=false})}
        say(p.name+(p.allin?' is all-in '+fm(p.bet):(had?' raises to ':' bets ')+fm(p.bet)))}
      p.acted=true;T.turn=-1;renderTable();await sleep(p.human?250:550);if(T!==TT)throw 'x';
    }
    idx=(idx+1)%n;
  }
  collectBets();
}
async function decide(p,op,o){
  if(p.human&&!AUTO)return humanAct(p,op,o);
  await sleep(500);return aiAct(p,op,o);
}
function aiAct(p,op,o){
  var s=T.strength?T.strength(p):.4,sB=T.sbet?T.sbet(s):s,A=p.ai,pot=potTotal(),toCall=op.toCall,odds=toCall/(pot+toCall||1),r=Math.random();
  s=Math.max(0,Math.min(1,s+(Math.random()-.5)*.12));
  function raiseTo(frac){return Math.round((T.curBet+(frac*pot+ (o.limit?0:0)))/(T.bb||5))*(T.bb||5)}
  function R(frac){return {t:'raise',to:o.limit?op.minTo:Math.max(op.minTo,Math.min(op.maxTo,Math.round((p.bet+toCall+frac*(pot+toCall))/(T.unit||5))*(T.unit||5)))}}
  if(toCall===0){
    if(op.canRaise&&(sB>.66-A.aggr*.18&&r<.35+A.aggr*.55||r<A.bluff*.35&&sB<.4))return R(.4+sB*.6);
    return {t:'check'};
  }
  if(op.toCall>=p.stack&&s<.55-A.tight*.1)return r<A.bluff*.1?{t:'call'}:{t:'fold'};
  if(s<odds*.85+A.tight*.12-(A.bluff*.1)&&!(r<A.bluff*.12))return {t:'fold'};
  if(op.canRaise&&sB>.74-A.aggr*.14&&r<.3+A.aggr*.5)return R(.5+sB*.8);
  return {t:'call'};
}
function humanAct(p,op,o){
  return new Promise(function(res){
    var b=$('bar'),h='',fix=function(v){return Math.round(v/(T.unit||5))*(T.unit||5)};
    h+='<button class="a fold" data-a="fold"><span>✖</span>Fold</button>';
    h+=op.canCheck?'<button class="a" data-a="check"><span>✔</span>Check</button>':'<button class="a" data-a="call"><span>📞</span>Call '+fm(op.toCall)+'</button>';
    var amt=op.minTo;
    if(op.canRaise){h+=o.limit?'<button class="a pri" data-a="raise"><span>⬆</span>'+(T.curBet>0?'Raise':'Bet')+' to '+fm(op.minTo)+'</button>':'<button class="a pri" data-a="raise"><span>⬆</span><b id="rtxt">'+(T.curBet>0?'Raise':'Bet')+' to '+fm(amt)+'</b></button>'}
    b.className='poker';b.innerHTML=h;
    var sl='';
    if(op.canRaise&&!o.limit){sl='<div id="raisebar"><button data-q="min">Min</button><button data-q=".5">½ pot</button><button data-q="1">Pot</button><button data-q="max">All-in</button><button data-q="-1" class="pm">−</button><button data-q="+1" class="pm">+</button></div>'}
    $('raisewrap').innerHTML=sl;$('raisewrap').style.display=sl?'flex':'none';
    function upd(){var e=$('rtxt');if(e)e.textContent=(T.curBet>0?'Raise':'Bet')+' to '+fm(amt)+(amt>=op.maxTo?' (all-in)':'')}
    function clean(){b.className='';b.innerHTML='';$('raisewrap').innerHTML='';$('raisewrap').style.display='none';$('raisewrap').onclick=null}
    b.onclick=function(e){var t=e.target.closest('button');if(!t||!t.dataset.a)return;var a=t.dataset.a;clean();res(a==='raise'?{t:'raise',to:amt}:{t:a})};
    $('raisewrap').onclick=function(e){var t=e.target.closest('button');if(!t)return;var q=t.dataset.q,pot=potTotal(),u=T.unit||5;
      if(q==='min')amt=op.minTo;else if(q==='max')amt=op.maxTo;else if(q==='+1')amt=Math.min(op.maxTo,amt+u*Math.max(1,Math.round((o.minBet||u)/u)));else if(q==='-1')amt=Math.max(op.minTo,amt-u*Math.max(1,Math.round((o.minBet||u)/u)));
      else amt=Math.max(op.minTo,Math.min(op.maxTo,fix(T.curBet+(+q)*(pot+op.toCall))));upd()};
    upd();
  });
}
function sidePots(){
  var ps=T.players.filter(function(p){return p.tot>0}),lv=[];ps.forEach(function(p){if(lv.indexOf(p.tot)<0)lv.push(p.tot)});lv.sort(function(a,b){return a-b});
  var pots=[],prev=0;lv.forEach(function(L){var amt=0,el=[];ps.forEach(function(p){amt+=Math.max(0,Math.min(p.tot,L)-Math.min(p.tot,prev));if(!p.folded&&!p.out&&p.tot>=L)el.push(p)});
    if(amt>0){if(!el.length&&pots.length)pots[pots.length-1].amt+=amt;else pots.push({amt:amt,el:el})}prev=L});
  return pots;
}
async function award(score,descr){ // score(p)->higher better ; returns winners summary
  var lv=live(),won={};T.players.forEach(function(p){won[p.id]=0});
  if(lv.length===1){won[lv[0].id]=T.pot;lv[0].stack+=T.pot;say(lv[0].name+' wins '+fm(T.pot));T.last={w:[lv[0]],text:lv[0].name+' wins '+fm(T.pot)}}
  else{
    T.showdown=true;renderTable();await sleep(500);
    sidePots().forEach(function(pt){var best=-1e18,ws=[];pt.el.forEach(function(p){var s=score(p);if(s>best){best=s;ws=[p]}else if(s===best)ws.push(p)});
      if(!ws.length)ws=[lv[0]];var share=Math.floor(pt.amt/ws.length),rem=pt.amt-share*ws.length;ws.forEach(function(w,i){var g=share+(i===0?rem:0);won[w.id]+=g;w.stack+=g})});
    var ws2=T.players.filter(function(p){return won[p.id]>0}).sort(function(a,b){return won[b.id]-won[a.id]});T.last={w:ws2,text:ws2.map(function(p){return p.name+' wins '+fm(won[p.id])+(descr?' with '+descr(p):'')}).join(' · ')};say(T.last.text);
  }
  T.pot=0;T.players.forEach(function(p){if(p.human)setChips(p.stack)});T.winners=T.last.w.map(function(p){return p.id});renderTable();return won;
}
var AINAMES=['Ava','Max','Luna','Rex','Zoe','Kai','Ivy','Jax','Mia','Leo'];
function aiProfile(){return {tight:rnd(.1,.8),aggr:rnd(.15,.85),bluff:rnd(0,.25)}}
/* ---------- menu kit ---------- */
/* ---- condensed settings kit ---- */
var ACCS={};
function FXSEL(k,label,keys,labels,pv){
  var o=[['random','🎲 Random']].concat(keys.map(function(x){return [x,labels[x]]})).concat([['off','Off']]);
  return '<div class="row"><div class="lab"><b>'+label+'</b></div><select data-k="'+k+'">'+o.map(function(x){return '<option value="'+x[0]+'"'+(ST[k]===x[0]?' selected':'')+'>'+x[1]+'</option>'}).join('')+'</select>'+(pv?'<button class="mini" id="pvWin">▶</button>':'')+'</div>';
}
document.addEventListener('change',function(e){var t=e.target;if(t&&t.tagName==='SELECT'&&t.dataset.k){ST[t.dataset.k]=t.value;save()}});
function ACC(m){
  var w=m.querySelector('.mwrap');if(!w)return;
  var h1=w.querySelector('h1'),anc=w.querySelector('.tag')||h1;if(anc){var ln=w.querySelector('.links'),dt=w.querySelector('details');if(dt)anc.after(dt);if(ln)anc.after(ln)}
  var kids=[].slice.call(w.children),cur=null,secs=[];
  kids.forEach(function(k){
    if(k.tagName==='H2'){cur={h:k,items:[]};secs.push(cur)}
    else if(cur&&(k.tagName==='DETAILS'||k.classList.contains('links')||(k.tagName==='DIV'&&!k.className&&k.style.height)))cur=null;
    else if(cur)cur.items.push(k);
  });
  secs.forEach(function(s){
    var title=s.h.textContent.split('·')[0].trim(),open=ACCS[title];
    if(/^Current/i.test(title)){s.h.remove();return}
    if(open===undefined)open=/^(Current|Game mode)/i.test(title);
    var box=document.createElement('div');box.className='acc'+(open?' open':'');
    var hd=document.createElement('button');hd.className='acc-h';hd.innerHTML='<span>'+s.h.innerHTML+'</span><i>▶</i>';
    var bd=document.createElement('div');bd.className='acc-b';
    s.items.forEach(function(it){bd.appendChild(it)});
    if(s.items.length&&s.items.every(function(i){return i.classList&&i.classList.contains('opt')}))bd.classList.add('modes');
    box.appendChild(hd);box.appendChild(bd);w.insertBefore(box,s.h);s.h.remove();
    hd.addEventListener('click',function(ev){ev.stopPropagation();var o=!box.classList.contains('open');box.classList.toggle('open',o);ACCS[title]=o});
  });
}

function seg(k,label,hint,opts){return '<div class="row"><div class="lab"><b>'+label+'</b><small>'+hint+'</small></div><div class="seg" data-k="'+k+'">'+opts.map(function(o){return '<button data-v="'+o[0]+'" class="'+(String(ST[k])===String(o[0])?'sel':'')+'">'+o[1]+'</button>'}).join('')+'</div></div>'}

var TABLES=[
 ['Classic Green','radial-gradient(ellipse at 50% 35%,#1d7a4a 0%,#0e4d2e 55%,#06281a 100%)'],
 ['Royal Blue','repeating-linear-gradient(45deg,rgba(255,255,255,.035) 0 12px,transparent 12px 24px),radial-gradient(ellipse at 50% 35%,#2a5fc4 0%,#10285c 60%,#071230 100%)'],
 ['Crimson Velvet','radial-gradient(ellipse at 50% 35%,#b02a3a 0%,#5a0f1c 60%,#2a060d 100%)'],
 ['Midnight','radial-gradient(rgba(255,255,255,.07) 1px,transparent 1.5px) 0 0/14px 14px,radial-gradient(ellipse at 50% 35%,#2b2f3a 0%,#0f1118 60%,#05060a 100%)'],
 ['Vegas Gold','repeating-linear-gradient(135deg,rgba(255,255,255,.05) 0 8px,transparent 8px 16px),radial-gradient(ellipse at 50% 35%,#b8892a 0%,#5c3f0a 60%,#2a1c03 100%)'],
 ['Purple Haze','radial-gradient(ellipse at 50% 35%,#7a3fc2 0%,#3a1873 60%,#160a33 100%)'],
 ['Ocean Teal','repeating-radial-gradient(circle at 50% 120%,rgba(255,255,255,.05) 0 18px,transparent 18px 36px),radial-gradient(ellipse at 50% 35%,#1a9aa0 0%,#0b5560 60%,#04262c 100%)'],
 ['Wood Grain','repeating-linear-gradient(90deg,rgba(0,0,0,.12) 0 3px,transparent 3px 9px),linear-gradient(#9a6630,#5e3a14)'],
 ['Neon Grid','linear-gradient(rgba(0,255,255,.12) 1px,transparent 1px) 0 0/28px 28px,linear-gradient(90deg,rgba(0,255,255,.12) 1px,transparent 1px) 0 0/28px 28px,radial-gradient(ellipse at 50% 30%,#14205e 0%,#070b24 100%)'],
 ['Sunset Lounge','radial-gradient(ellipse at 50% 20%,#ff8a4a 0%,#b53a5a 45%,#2a0f3a 100%)']
];
function applyTable(){}
function tableSel(){return '<div class="tblg">'+TABLES.map(function(t,i){return '<button class="tbl'+(ST.table===i?' sel':'')+'" data-table="'+i+'" style="background:'+t[1]+'">'+t[0]+'</button>'}).join('')+'</div>'}
function menuCommon(){
  return '<h2>Table</h2>'+seg('start','Starting chips','You lose when you run out',[[500,'$500'],[1000,'$1K'],[2500,'$2.5K'],[5000,'$5K'],[10000,'$10K']])+
    seg('speed','Speed','Pace of dealing and AI',[[1.6,'Slow'],[1,'Normal'],[.5,'Fast']])+
    '<h2>Display</h2>'+FXSEL('dealfx','Deal animation',DFX,DLAB)+FXSEL('winfx','Win animation',FX.WINS,FX.WIN_LABELS,1);
}
function menuStats(){var pk=stats.peak,ms=window.MODE_NAMES||[];var h='<h2>Stats</h2><div class="stats"><div class="stat"><small>Hands played</small><b>'+stats.hands.toLocaleString()+'</b></div><div class="stat"><small>Hands won</small><b>'+stats.wins.toLocaleString()+'</b></div><div class="stat"><small>Times busted</small><b>'+stats.busts+'</b></div><div class="stat"><small>Cashed out</small><b>'+stats.cashed+'</b></div>';
  ms.forEach(function(n,i){if(pk[i])h+='<div class="stat"><small>Peak · '+n+'</small><b>'+fm(pk[i])+'</b></div>'});return h+'</div>'}
function menuHead(title,tag,howto){
  var h='<div class="mscroll"><div class="mwrap"><h1>'+title+'</h1>'+(fresh?'<div class="prompt">⚙ Choose a mode and starting chips below, then tap <b>Play</b>.</div>':'')+'<p class="tag">'+tag+'</p>';
  if(SESS&&!fresh&&!SESS.over)h+='<h2>Current game</h2><div class="row"><div class="seg" style="width:100%"><button id="mResume" class="sel" style="flex:1">▶ Resume</button><button id="mCash" style="flex:1">💰 Cash out</button></div></div>';
  return h;
}
function menuTail(howto){return '<details><summary>How to play</summary>'+howto+'</details><div class="links">'+LINK_HTML+'</div><div style="height:12px"></div></div></div><div class="startbar"><button class="pri" id="mStart">'+(fresh||!SESS||SESS.over?'Play':'New game')+'</button></div>'}
function modeList(modes){return '<h2>Game mode</h2>'+modes.map(function(x,i){return '<button class="opt '+(ST.mode===i?'sel':'')+'" data-mode="'+i+'"><b>'+x[0]+(x[2]?'<em class="new">'+x[2]+'</em>':'')+'</b><small>'+x[1]+'</small></button>'}).join('')}
function closeMenu(){$('menu').classList.remove('on');menuOpen=false}
document.addEventListener('click',function(e){
  var m=$('menu');if(!m||!m.contains(e.target))return;var t=e.target.closest('button');if(!t)return;
  if(t.id==='mStart'){startGame(true);return}if(t.id==='pvWin'){window.__fxw(FX,ST.winfx);return}
  if(t.id==='mResume'){closeMenu();return}if(t.id==='mCash'){closeMenu();cashOut();return}
  if(t.dataset.mode!=null){ST.mode=+t.dataset.mode;save();var s=m.querySelector('.mscroll').scrollTop;openMenu();m.querySelector('.mscroll').scrollTop=s;return}
  if(t.dataset.table!=null){ST.table=+t.dataset.table;save();applyTable();[].forEach.call(t.parentNode.children,function(b){b.classList.toggle('sel',b===t)});return}
  var sg=t.closest('.seg');
  if(sg&&sg.dataset.k){var v=t.dataset.v;ST[sg.dataset.k]=v==='true'?true:v==='false'?false:(isNaN(+v)?v:+v);if(sg.dataset.k==='speed')SPD=ST.speed;save();if(window.onSeg)window.onSeg(sg.dataset.k);[].forEach.call(sg.children,function(b){b.classList.toggle('sel',b===t)})}
});
window.addEventListener('resize',function(){if(window.relayout)window.relayout()});

applyTable();

window.__menu=function(){openMenu()};
window.__next=function(){var b=document.querySelector('#bar button.pri:not(:disabled)');if(b)b.click()};

/* ================= CARD SLOTS ================= */
var MODES=[['Classic 3-Reel','One payline. Match cards: trips, straights, flushes, high pairs.',''],['Five Lines','3×3 reels with 5 paylines. Bet per line.','NEW'],['Wild Jokers','3×3 with 5 paylines and wild jokers on the reels.','NEW'],['Poker Reels','5 reels, one row. Paid like a poker hand.','NEW'],['Flush Frenzy','3 reels where suits and colors pay.','NEW'],['Hold & Respin','Hold the reels you like and respin once for half price.','NEW'],['Versus Computer','You and the computer each ante your bet and spin 2–7 cards. Best poker hand wins the pot.','NEW']];
window.MODE_NAMES=MODES.map(function(m){return m[0]});
var RT=[50,30,25,20,15,10,10,10,10,10,10,10,10]; // trips pay by rank index 14..2 (A first)
function tripPay(r){return r===14?60:r===13?40:r===12?30:r===11?25:r>=9?15:10}
function isJ(c){return c&&c.j}
function nat3(cs){ // [mult,name] for 3 natural cards (classic table)
  var r=cs.map(function(c){return c.r}).sort(function(a,b){return a-b}),s=cs.map(function(c){return c.s});
  var fl=s[0]===s[1]&&s[1]===s[2],tr=r[0]===r[1]&&r[1]===r[2];
  var st=(r[1]===r[0]+1&&r[2]===r[1]+1)||(r[0]===2&&r[1]===3&&r[2]===14);
  if(tr)return [tripPay(r[0]*1)*1,'Three '+rl(r[0])+'s'];
  if(st&&fl)return [100,'Straight flush'];
  if(fl)return [5,'Flush'];
  if(st)return [7,'Straight'];
  if(r[0]===r[1]||r[1]===r[2]){var pr=r[0]===r[1]?r[0]:r[1];if(pr>=11)return [1,'Pair of '+rl(pr)+'s']}
  return [0,''];
}
function eval3(cs,wild){
  var js=cs.filter(isJ).length;if(!wild||!js){return nat3(cs.map(function(c){return isJ(c)?{r:2,s:0}:c}))}
  var nat=cs.filter(function(c){return !isJ(c)});if(js===3)return [40,'Three Jokers'];
  var best=[0,''];
  var opts=[];for(var r=2;r<=14;r++)for(var s=0;s<4;s++)opts.push({r:r,s:s});
  (function rec(i,arr){if(i===js){var v=nat3(nat.concat(arr));if(v[0]>best[0])best=[Math.round(v[0]*.2*2)/2,v[1]];return}for(var k=0;k<opts.length;k++)rec(i+1,arr.concat([opts[k]]))})(0,[]);
  return best;
}
var P5={9:200,8:100,7:50,6:18,5:12,4:10,3:5,2:4,1:1};
function eval5p(cs,wild){
  var js=cs.filter(isJ).length,nat=cs.filter(function(c){return !isJ(c)});
  var v=js&&wild?evalW(cs.map(function(c){return isJ(c)?{r:15,s:4,j:1}:c}),function(c){return c.j}):eval5(cs.map(function(c){return isJ(c)?{r:2,s:0}:c}));
  var cat=catOf(v);
  if(cat===1){ // pair: J or better
    var cnt={};cs.forEach(function(c){if(!c.j)cnt[c.r]=(cnt[c.r]||0)+1});var hi=0;Object.keys(cnt).forEach(function(r){if(cnt[r]>=2&&+r>hi)hi=+r});if(js&&wild)hi=14;if(hi<11)return [0,''];
  }
  if(cat===8&&Math.floor(v/50625)%15===14)return [250,'Royal flush'];
  return [P5[cat]||0,catName(v)];
}
function evalFrenzy(cs){
  var r=cs.map(function(c){return c.r}).sort(function(a,b){return a-b}),s=cs.map(function(c){return c.s});
  var tr=r[0]===r[1]&&r[1]===r[2],fl=s[0]===s[1]&&s[1]===s[2],st=(r[1]===r[0]+1&&r[2]===r[1]+1);
  if(tr)return [30,'Three of a kind'];if(st&&fl)return [100,'Straight flush'];if(fl)return [6,'Three of a suit'];
  var col=cs.map(function(c){return isRed(c)?1:0}),same=col[0]===col[1]&&col[1]===col[2];
  var pairSuit=s[0]===s[1]||s[1]===s[2]||s[0]===s[2];
  if(same)return [1,'All '+(col[0]?'red':'black')];
  if(pairSuit)return [0.2,"Suited pair"];return [0,''];
}
try{if(!localStorage.getItem(GK+'.st')){ST.mode=6}}catch(e){}
var X={cols:3,rows:1,lines:1,wild:false,vs:false},vsRes=0,vsTxt='';
var G_={grid:[],busy:false,hold:[],phase:'bet',last:0,lastWin:0};
function cfgMode(){var m=ST.mode;X={cols:3,rows:1,lines:1,wild:false,vs:false};
  if(m===6){X.vs=true;X.rows=2;X.cols=Math.max(2,Math.min(7,+ST.cards||5))}
  if(m===1){X.rows=3;X.lines=5}else if(m===2){X.rows=3;X.lines=5;X.wild=true}else if(m===3){X.cols=5}
}
function lineCells(){var C=X.cols,R=X.rows;if(R===1)return [[0,1,2,3,4].slice(0,C).map(function(c){return [0,c]})];
  return [[[0,0],[0,1],[0,2]],[[1,0],[1,1],[1,2]],[[2,0],[2,1],[2,2]],[[0,0],[1,1],[2,2]],[[2,0],[1,1],[0,2]]]}
function rndCard(){
  if(X.wild&&Math.random()<1/50)return {r:15,s:4,j:1};
  return {r:2+Math.floor(Math.random()*13),s:Math.floor(Math.random()*4)};
}
function minBet(){return 5}
function maxBet(){return Math.min(SESS?SESS.chips:0,Math.floor(((SESS?SESS.chips:0))/X.lines/5)*5*1)}
function totalBet(){return ST.bet*X.lines}
function gameHud(){if(!SESS)return;$('hud').innerHTML='<div class="cell"><small>Chips</small><b>'+fm(SESS.chips)+'</b></div><div class="cell"><small>'+(X.lines>1?'Bet / line':'Bet')+'</small><b>'+fm(ST.bet)+(X.lines>1?' ×'+X.lines:'')+'</b></div>'+(X.vs?'<div class="cell"><small>Pot</small><b>'+fm(ST.bet*2)+'</b></div>':'')+'<div class="cell"><small>Last win</small><b>'+fm(G_.lastWin)+'</b></div><div class="cell"><small>Spins</small><b>'+SESS.hands+'</b></div>'}
function sc5(h){
  var k=h.length,r=h.map(function(c){return c.r}).sort(function(a,b){return b-a}),cnt={};r.forEach(function(x){cnt[x]=(cnt[x]||0)+1});
  var ranks=Object.keys(cnt).map(Number).sort(function(a,b){return cnt[b]-cnt[a]||b-a}),g=ranks.map(function(x){return cnt[x]}).join('');
  var fl=k>=3&&h.every(function(c){return c.s===h[0].s});
  var wheel=k>=3&&ranks.length===k&&r[0]===14&&r[1]===k&&r[k-1]===2;
  var st=k>=3&&ranks.length===k&&(r[0]-r[k-1]===k-1||wheel);
  if(wheel)ranks=[k].concat(ranks.filter(function(x){return x!==14&&x!==k}).sort(function(a,b){return b-a}));
  var cat=0,nm='High card '+rl(ranks[0]);
  if(st&&fl){cat=8;nm='Straight flush'}else if(g[0]==='4'){cat=7;nm='Four '+rl(ranks[0])+'s'}else if(g==='32'){cat=6;nm='Full house'}else if(fl){cat=5;nm='Flush'}else if(st){cat=4;nm='Straight'}else if(g[0]==='3'){cat=3;nm='Three '+rl(ranks[0])+'s'}else if(g.indexOf('22')===0){cat=2;nm='Two pair'}else if(g[0]==='2'){cat=1;nm='Pair of '+rl(ranks[0])+'s'}
  var v=cat;for(var i=0;i<5;i++)v=v*15+(ranks[i]||0);return [v,nm];
}
function vsScore(cs){
  var k=Math.min(5,cs.length),best=[-1,''];
  (function comb(start,arr){if(arr.length===k){var v=sc5(arr.map(function(i){return cs[i]}));if(v[0]>best[0])best=v;return}for(var i=start;i<cs.length;i++)comb(i+1,arr.concat([i]))})(0,[]);
  return best;
}
function cw(){var W=window.innerWidth,H=window.innerHeight;return Math.max(40,Math.min(Math.floor((W-30)/X.cols)-8,Math.floor((H-330)/(X.rows*1.4))-6,88))}
function buildReels(){
  var r=$('reels');r.innerHTML='';r.style.setProperty('--cw',cw()+'px');r.style.gridTemplateColumns='repeat('+X.cols+',auto)';
  G_.grid=[];for(var i=0;i<X.rows;i++){G_.grid.push([]);for(var j=0;j<X.cols;j++)G_.grid[i].push(null)}
  for(var i2=0;i2<X.rows;i2++)for(var j2=0;j2<X.cols;j2++){var d=document.createElement('div');d.className='slotc'+(X.vs?(i2===0?' cmp':' you'):'');d.dataset.c=j2;d.dataset.r=i2;d.dataset.k='r'+i2+'_'+j2;var ce=cardEl(null,{down:true});ce.classList.add('dealin');ce.style.animationDelay=((i2*X.cols+j2)*(X.vs?60:90))+'ms';d.appendChild(ce);r.appendChild(d)}
  G_.hold=[];
}
function cellEl(i,j){return $('reels').children[i*X.cols+j]}
function setCell(i,j,c,spin){var e=cellEl(i,j);e.innerHTML='';var el=cardEl(c);if(spin)el.classList.add('spn');e.appendChild(el);G_.grid[i][j]=c}
function bar(h){$('bar').className='';$('bar').innerHTML=h}
function showBar(){
  var hold=G_.phase==='hold';
  bar(hold?'<button class="a" data-a="skip"><span>⏭</span>Collect</button><button class="a pri" data-a="respin"><span>🔄</span>Respin '+fm(Math.round(totalBet()/2/5)*5||5)+'</button>':'<button class="a" data-a="dn"><span>−</span>Bet</button><button class="a" data-a="up"><span>+</span>Bet</button>'+(X.vs?'<button class="a" data-a="cdn"><span>🂠−</span>Cards '+X.cols+'</button><button class="a" data-a="cup"><span>🂠+</span>Cards</button>':'<button class="a" data-a="max"><span>⬆</span>Max</button>')+'<button class="a pri" data-a="spin"><span>🎰</span>Spin '+fm(totalBet())+'</button><button class="a" data-a="menu"><span>☰</span>Menu</button>');
}
function betSteps(){return [5,10,25,50,100,250,500,1000]}
async function spin(isRe){
  if(G_.busy||!SESS||SESS.over)return;
  var cost=isRe?Math.max(5,Math.round(totalBet()/2/5)*5):totalBet();
  if(SESS.chips<cost){toast('Not enough chips');return}
  G_.busy=true;setChips(SESS.chips-cost);G_.lastWin=0;SESS.hands++;if(!isRe){G_.hold=[]}
  $('msg').textContent='';[].forEach.call($('reels').querySelectorAll('.win'),function(e){e.classList.remove('win')});
  var fin=[];for(var i=0;i<X.rows;i++){fin.push([]);for(var j=0;j<X.cols;j++)fin[i].push(G_.hold[j]?G_.grid[i][j]:rndCard())}
  var tm=[];
  for(var c=0;c<X.cols;c++)(function(c){
    if(G_.hold[c])return;
    var iv=setInterval(function(){for(var i=0;i<X.rows;i++)setCell(i,c,rndCard(),true)},70);
    tm.push(new Promise(function(res){setTimeout(function(){clearInterval(iv);for(var i=0;i<X.rows;i++){setCell(i,c,fin[i][c]);var e=cellEl(i,c).firstChild;e.classList.add('stop')}res()},(550+c*(X.vs?190:330))*SPD)}));
  })(c);
  await Promise.all(tm);await sleep(200);
  var total=0,names=[],wins=[];
  if(X.vs){var pa=vsScore(G_.grid[1]),pb=vsScore(G_.grid[0]);vsRes=pa[0]>pb[0]?1:pa[0]<pb[0]?-1:0;total=vsRes>0?ST.bet*2:vsRes===0?ST.bet:0;wins=vsRes>0?[G_.grid[1].map(function(_,j){return [1,j]})]:[];names.push('You');vsTxt='You: '+pa[1]+' · Computer: '+pb[1]}
  else if(ST.mode===3){var cs=G_.grid[0].slice(),ev=eval5p(cs,true);if(ev[0]){total=ev[0]*ST.bet;names.push(ev[1]);wins.push(cs.map(function(_,j){return [0,j]}))}}
  else if(ST.mode===4){var ev2=evalFrenzy(G_.grid[0]);if(ev2[0]){total=Math.round(ev2[0]*ST.bet);names.push(ev2[1]);wins.push([[0,0],[0,1],[0,2]])}}
  else{lineCells().forEach(function(L){var cs2=L.map(function(p){return G_.grid[p[0]][p[1]]}),ev3=eval3(cs2,X.wild);if(ev3[0]){total+=Math.round(ev3[0]*ST.bet);names.push(ev3[1]);wins.push(L)}})}
  if(ST.mode===5&&!isRe)G_.phase='hold';else G_.phase='bet';
  if(total>0){
    setChips(SESS.chips+total);SESS.wins++;G_.lastWin=total;
    wins.forEach(function(L){L.forEach(function(p){cellEl(p[0],p[1]).firstChild.classList.add('win')})});
    $('msg').textContent='🎉 '+names.slice(0,3).join(' · ')+' — win '+fm(total);if(total>=ST.bet*10)setTimeout(function(){window.__fxw(FX,ST.winfx)},100);
  }else $('msg').textContent=G_.phase==='hold'?'Tap reels to HOLD, then respin':'No win — spin again!';
  if(X.vs){if(vsRes===0&&total>0)SESS.wins--;G_.lastWin=vsRes>0?ST.bet:0;$('msg').textContent=(vsRes>0?'🎉 Best hand! You win the '+fm(ST.bet*2)+' pot (+'+fm(ST.bet)+')':vsRes<0?'Computer takes the '+fm(ST.bet*2)+' pot (−'+fm(ST.bet)+')':'Tie — pot split, bets returned')+' · '+vsTxt}
  G_.busy=false;gameHud();saveSess();
  if(G_.phase==='hold'&&total===0){markHold();showBar();return}
  G_.phase='bet';
  if(SESS.chips<5){setTimeout(function(){gameOver('bust')},900);return}
  if(ST.bet*X.lines>SESS.chips){ST.bet=Math.max(5,Math.floor(SESS.chips/X.lines/5)*5);save()}
  showBar();
}
function markHold(){[].forEach.call($('reels').children,function(e){e.classList.toggle('held',!!G_.hold[+e.dataset.c])})}
async function startGame(ns){
  fresh=false;closeMenu();closeModal();if(ns||!SESS)newSession();save();cfgMode();
  G_.phase='bet';G_.busy=false;G_.lastWin=0;if(ST.bet*X.lines>SESS.chips)ST.bet=Math.max(5,Math.floor(SESS.chips/X.lines/5)*5);
  buildReels();$('msg').textContent=X.vs?'Beat the computer! Top row is the computer, bottom row is you.':'Match the cards to win!';gameHud();showBar();saveSess();
}
function relayout(){if(!SESS)return;var r=$('reels');if(r)r.style.setProperty('--cw',cw()+'px')}
window.relayout=relayout;
document.addEventListener('click',function(e){
  var r=e.target.closest&&e.target.closest('#reels');
  if(r&&G_.phase==='hold'&&!G_.busy){var s=e.target.closest('.slotc');if(s){var c=+s.dataset.c;G_.hold[c]=!G_.hold[c];markHold()}return}
  var b=e.target.closest&&e.target.closest('#bar button');if(!b||b.disabled||menuOpen||modalOpen)return;var a=b.dataset.a;
  var steps=betSteps(),i=steps.indexOf(ST.bet);if(i<0)i=1;
  if(a==='spin')spin(false);
  else if(a==='respin')spin(true);
  else if(a==='skip'){G_.phase='bet';$('msg').textContent='';markHold();G_.hold=[];showBar()}
  else if(a==='up'){var n=steps[Math.min(steps.length-1,i+1)];if(n*X.lines<=SESS.chips){ST.bet=n;save();gameHud();showBar()}else toast('Not enough chips')}
  else if(a==='dn'){ST.bet=steps[Math.max(0,i-1)];save();gameHud();showBar()}
  else if(a==='max'){var best=5;steps.forEach(function(v){if(v*X.lines<=SESS.chips)best=v});ST.bet=best;save();gameHud();showBar()}
  else if(a==='cdn'||a==='cup'){if(G_.busy)return;var nc=Math.max(2,Math.min(7,(+ST.cards||5)+(a==='cup'?1:-1)));if(nc===(+ST.cards||5))return;ST.cards=nc;save();cfgMode();buildReels();$('msg').textContent='Now '+nc+' cards per spin. Beat the computer!';gameHud();showBar()}
  else if(a==='menu')openMenu();
});
window.onSeg=function(k){
  if(k!=='cards'||!SESS||fresh||G_.busy)return;
  if(ST.mode!==6)return;cfgMode();buildReels();G_.phase='bet';gameHud();showBar();
  $('msg').textContent='Now '+X.cols+' cards each. Best poker hand takes the pot!';
};
function openMenu(){
  menuOpen=true;var m=$('menu');
  var h=menuHead('🎰 Card Slots','Spin reels of playing cards. Match ranks, suits and runs to win. Start with chips — run out and it\'s over, or cash out any time.')+modeList(MODES)+seg('cards','Cards per spin (vs Computer)','Updates the table right away: you and the computer each spin this many',[[2,'2'],[3,'3'],[4,'4'],[5,'5'],[6,'6'],[7,'7']])+menuCommon()+menuStats()+menuTail('<p><b>Goal:</b> match cards on the payline. Bet with −/+ or Max, then Spin.</p><p><b>Three-card lines:</b> three of a kind pays 10–60×, straight flush 100×, straight 5×, flush 4×, pair of Jacks or better 1×.</p><p><b>Five Lines / Wild Jokers:</b> 3×3 grid, five lines (3 rows + 2 diagonals). Bet is per line. Jokers are wild in Wild Jokers.</p><p><b>Poker Reels:</b> five reels paid like poker: Jacks or better 1× up to a royal flush 250×.</p><p><b>Flush Frenzy:</b> suits and colors pay. <b>Hold &amp; Respin:</b> after a losing spin, tap reels to hold them and respin for half price.</p>');
  m.innerHTML=h;ACC(m);m.classList.add('on');
}
if(location.hash==='#test')window.__T={get SESS(){return SESS},ST:ST,spin:spin,eval3:eval3,eval5p:eval5p,evalFrenzy:evalFrenzy,setAuto:function(v){AUTO=v},setSpd:function(v){SPD=v},get X(){return X},cfgMode:cfgMode,rndCard:rndCard};
newSession();SESS.hands=0;cfgMode();gameHud();
if(window.__AUTOPLAY){window.__AUTOPLAY=false;window.__rnd&&window.__rnd();startGame(true)}else openMenu();

})();
