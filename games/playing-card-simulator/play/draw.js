(function(){'use strict';window.__GK='draw';window.__SELF='draw';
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
  if(sg&&sg.dataset.k){var v=t.dataset.v;ST[sg.dataset.k]=v==='true'?true:v==='false'?false:(isNaN(+v)?v:+v);if(sg.dataset.k==='speed')SPD=ST.speed;save();[].forEach.call(sg.children,function(b){b.classList.toggle('sel',b===t)})}
});
window.addEventListener('resize',function(){if(window.relayout)window.relayout()});

applyTable();

window.__menu=function(){openMenu()};
window.__next=function(){var b=document.querySelector('#bar button.pri:not(:disabled)');if(b)b.click()};

/* ================= 5-CARD DRAW ================= */
var MODES=[['Classic Draw','You vs 3 opponents · ante, bet, draw, bet, showdown',''],['Deuces Wild','All 2s are wild · five of a kind is the top hand','NEW'],['Joker Wild','53-card deck with one wild Joker','NEW'],['Lowball 2-7','Lowest hand wins · straights and flushes count against you · Ace is high','NEW'],['Heads-Up Draw','You vs one opponent','NEW'],['Video Poker','Jacks or Better · play solo against the paytable','NEW'],['Video Poker: Deuces Wild','Deuces wild paytable · four deuces pays 200×','NEW'],['Kings Wild','Every King is wild · five of a kind tops the table','NEW'],['One-Eyed Jacks','The J♠ and J♥ are wild · rare but powerful','NEW'],['A-5 Lowball','Lowest hand wins · Ace is low · straights and flushes do NOT count','NEW'],['Fixed Limit','Fixed bet sizes, no pot-sized raises','NEW'],['Double Wild','Deuces AND the Joker are wild · wildest game in town','NEW']];
window.MODE_NAMES=MODES.map(function(m){return m[0]});
var LOOP=0,D={deck:[],hand:0,tok:0,btn:-1,coin:5,units:1,vp:null};
function isVP(){return ST.mode===5||ST.mode===6}
function isLow(){return ST.mode===3||ST.mode===9}
function a5(c){return c.r===14?1:c.r}
function wildOn(){return [1,2,6,7,8,11].indexOf(ST.mode)>=0}
function isW(c){var m=ST.mode;return m===1||m===6?(c.r===2):m===2?!!c.j:m===7?c.r===13:m===8?(c.r===11&&(c.s===0||c.s===1)):m===11?(c.r===2||!!c.j):false}
function anteAmt(){return Math.max(5,Math.round(ST.start/100/5)*5)}
function hiScore(cs){return wildOn()?evalW(cs,isW):eval5(cs)}
function score(cs){return ST.mode===3?-eval5(cs):ST.mode===9?-low5(cs):hiScore(cs)}
function gameHud(){if(!SESS)return;var mid=isVP()?['Bet',fm(D.coin*D.units)]:['Ante',fm(anteAmt())];
  $('hud').innerHTML='<div class="cell"><small>Chips</small><b>'+fm(SESS.chips)+'</b></div><div class="cell"><small>'+mid[0]+'</small><b>'+mid[1]+'</b></div><div class="cell"><small>Hand</small><b>'+D.hand+'</b></div>'}
function chk(){if(D.tok!==LOOP)throw 'x'}
async function W(ms){await sleep(ms);chk()}
function lowName(cs){var r=cs.map(function(c){return c.r}).sort(function(a,b){return b-a});return r.map(rl).join('-')+' low'}
function handName(p){return ST.mode===9?p.cards.slice().sort(function(a,b){return a5(b)-a5(a)}).map(function(c){return c.r===14?'A':rl(c.r)}).join('-')+' low':ST.mode===3?lowName(p.cards):catName(hiScore(p.cards))}
function renderTable(){
  if(!T)return;var st=$('seats');st.innerHTML='';
  T.players.forEach(function(p){if(p.human)return;var e=document.createElement('div');e.className='seat'+(p.folded?' fold':'')+(p.out?' out':'')+(T.turn===p.id?' turn':'')+(T.winners&&T.winners.indexOf(p.id)>=0?' win':'');
    e.innerHTML='<div class="nm"><span>'+p.name+'</span>'+(T.btn===p.id?'<span class="dl">D</span>':'')+'</div><div class="sk">'+(p.out?'Out':fm(p.stack)+(p.allin?' · all-in':''))+'</div><div class="bt">'+(p.bet?'<span class="bw"><i class="bst" data-prop="chip" data-set="b" data-from="here" data-k="p'+p.id+'" data-v="'+p.bet+'"></i>Bet '+fm(p.bet)+'</span>':' ')+(T.winners&&T.winners.indexOf(p.id)>=0?'<i class="winat" data-prop="win"></i>':'')+'</div><div class="cs"></div><div class="hn">'+(p.drewTxt&&!T.showdown?p.drewTxt:'')+'</div>';
    var cs=e.querySelector('.cs');if(!p.folded&&!p.out)p.cards.forEach(function(c){cs.appendChild(cardEl(c,{down:!T.showdown,cls:'xs'}))});
    if(T.showdown&&!p.folded&&!p.out&&p.cards.length)e.querySelector('.hn').textContent=handName(p);st.appendChild(e)});
  $('potl').innerHTML=(T.pot>0?'<i class="pile" data-prop="chip" data-set="b" data-pile="1" data-take="1" data-k="pot" data-v="'+T.pot+'"></i>':'')+'Pot '+fm(potTotal());
  var me=T.players[0],m=$('me');m.innerHTML='<div class="nm">You'+(T.btn===0?' <span class="dl" style="display:inline-block">D</span>':'')+(T.winners&&T.winners.indexOf(0)>=0?'<i class="winat" data-prop="win"></i>':'')+(me.bet?'<span class="bw mine"><i class="bst" data-prop="chip" data-set="b" data-k="p0" data-v="'+me.bet+'"></i>Bet '+fm(me.bet)+'</span>':'')+(me.allin?' · all-in':'')+'</div><div class="row5"></div><div class="hn"></div>';
  var r=m.querySelector('.row5');me.cards.forEach(function(c,i){var ce=cardEl(c,{cls:'lg'});if(c._n){dealFx(ce,i);c._n=0}if(me.folded)ce.classList.add('dim');if(c._disc)ce.classList.add('disc');ce.dataset.i=i;r.appendChild(ce)});
  if(me.cards.length&&!me.folded)m.querySelector('.hn').textContent=handName(me);gameHud();
}
function strength(p){
  var cs=p.cards;if(ST.mode===9){var rs=cs.map(a5),u={};rs.forEach(function(r){u[r]=1});if(Object.keys(u).length<5)return .08;var hi9=Math.max.apply(null,rs);return Math.max(.05,Math.min(.97,1-(hi9-5)/8))}
  if(ST.mode===3){var v=eval5(cs),cat=catOf(v);var hi=Math.floor(v/50625)%15;return cat>0?.08:Math.max(.05,Math.min(.97,1-(hi-6)/8))}
  var v=hiScore(cs),c=catOf(v),k=Math.floor(v/50625)%15,t=[.12+k/14*.1,.36+k/14*.1,.64,.74,.82,.85,.93,.98,1,1];return t[c];
}
function keepSet(cs){
  var keep=cs.map(function(c){return isW(c)}),nat=cs.map(function(c,i){return i}).filter(function(i){return !keep[i]});
  if(ST.mode===9){var sn={},kq=cs.map(function(){return false});cs.map(function(c,i){return i}).sort(function(a,b){return a5(cs[a])-a5(cs[b])}).forEach(function(i){var r=a5(cs[i]);if(r<=8&&!sn[r]){sn[r]=1;kq[i]=true}});return kq}
  if(ST.mode===3){var seen={},kp=cs.map(function(){return false});cs.map(function(c,i){return i}).sort(function(a,b){return cs[a].r-cs[b].r}).forEach(function(i){var r=cs[i].r;if(r<=8&&!seen[r]){seen[r]=1;kp[i]=true}});return kp}
  var v=hiScore(cs),c=catOf(v);if(c>=4)return cs.map(function(){return true});
  var cnt={};nat.forEach(function(i){cnt[cs[i].r]=(cnt[cs[i].r]||0)+1});var any=false;nat.forEach(function(i){if(cnt[cs[i].r]>=2){keep[i]=true;any=true}});
  var wc=cs.length-nat.length;if(any||wc>=2)return keep.map(function(k,i){return k});
  var bs={};nat.forEach(function(i){bs[cs[i].s]=(bs[cs[i].s]||[]).concat(i)});for(var s in bs)if(bs[s].length+wc>=4){bs[s].forEach(function(i){keep[i]=true});return keep}
  for(var lo=1;lo<=10;lo++){var inw=nat.filter(function(i){var r=cs[i].r===14&&lo===1?1:cs[i].r;return r>=lo&&r<=lo+4});if(inw.length+wc>=4&&new Set(inw.map(function(i){return cs[i].r})).size===inw.length){inw.forEach(function(i){keep[i]=true});return keep}}
  var hi=nat.slice().sort(function(a,b){return cs[b].r-cs[a].r}).filter(function(i){return cs[i].r>=11}).slice(0,2);hi.forEach(function(i){keep[i]=true});
  if(!keep.some(function(k){return k})&&nat.length){keep[nat.slice().sort(function(a,b){return cs[b].r-cs[a].r})[0]]=true}
  return keep;
}
function playerObjs(){
  var n=ST.mode===4?2:4,names=shuffle(AINAMES.slice()),ps=[mkPlayer(0,'You',true,SESS.chips)];for(var i=1;i<n;i++)ps.push(mkPlayer(i,names[i],false,ST.start,aiProfile()));return ps}
async function startGame(ns){
  fresh=false;closeMenu();closeModal();if(ns||!SESS)newSession();save();LOOP++;D.tok=LOOP;D.hand=0;D.btn=-1;
  if(D.vpRes)D.vpRes('x');$('bar').onclick=null;$('raisewrap').style.display='none';
  document.body.classList.toggle('vpm',isVP());$('seats').style.display=isVP()?'none':'';$('potl').style.display=isVP()?'none':'';$('me').style.display=isVP()?'none':'';
  saveSess();
  try{if(isVP())await vpLoop();else{
    T={players:playerObjs(),pot:0,curBet:0,raises:0,lastRaise:0,turn:-1,btn:-1,bb:anteAmt()*2,unit:anteAmt()};T.players[0].stack=SESS.chips;T.strength=strength;T.sbet=function(s){return s};
    await mainLoop()}}catch(e){if(e!=='x')console.error(e)}
}
async function mainLoop(){while(true){chk();var me=T.players[0];if(me.stack<T.unit*1){SESS.chips=0;setChips(0);gameOver('bust');return}await playHand();saveSess()}}
async function playHand(){
  D.hand++;SESS.hands=D.hand;var n=T.players.length,ante=anteAmt();
  T.players.forEach(function(p){if(!p.human&&p.stack<ante*6){p.stack=ST.start;p.ai=aiProfile();toast(p.name+' rejoins')}p.folded=false;p.allin=false;p.bet=0;p.tot=0;p.cards=[];p.acted=false;p.drewTxt='';p.out=false});
  T.pot=0;T.showdown=false;T.winners=null;D.deck=newDeck(1,ST.mode===2||ST.mode===11?1:0);T.btn=(T.btn+1)%n;
  T.players.forEach(function(p){putChips(p,Math.min(ante,p.stack))});collectBets();
  T.players.forEach(function(p){for(var i=0;i<5;i++){var c=D.deck.pop();if(p.human)c._n=1;p.cards.push(c)}});renderTable();say('Ante '+fm(ante)+' · cards dealt');await W(900);
  var bb=T.bb,lm=ST.mode===10,o={minBet:bb,limit:lm,limitBet:bb,potLimit:!lm,cap:3,raises:0};
  await betRound((T.btn+1)%n,o);chk();
  if(live().length>1){
    // draw
    for(var i=0;i<n;i++){var p=T.players[(T.btn+1+i)%n];if(p.folded)continue;
      if(p.human){await humanDraw(p)}else{var kp=keepSet(p.cards),cnt=0;p.cards=p.cards.map(function(c,j){if(kp[j])return c;cnt++;var d=D.deck.pop();return d});p.drewTxt=cnt?'draws '+cnt:'stands pat';say(p.name+' '+p.drewTxt);renderTable();await W(700)}}
    T.players.forEach(function(p){p.acted=false});renderTable();say('Second betting round');await W(500);
    if(T.players.filter(function(p){return !p.folded&&!p.allin}).length>=2){await betRound((T.btn+1)%n,{minBet:bb,limit:lm,limitBet:bb*2,potLimit:!lm,cap:3,raises:0});chk()}else collectBets();
  }
  collectBets();var me=T.players[0];
  var won=await award(function(p){return score(p.cards)},function(p){return handName(p)});chk();
  SESS.chips=me.stack;setChips(me.stack);if(won[0]>0)SESS.wins++;if(won[0]>=ante*10&&!AUTO)window.__fxw(FX,ST.winfx);
  await W(1700);T.showdown=false;T.winners=null;
}
async function humanDraw(p){
  var me=p;me.cards.forEach(function(c){c._disc=false});renderTable();
  if(AUTO){var kp=keepSet(me.cards);me.cards=me.cards.map(function(c,j){return kp[j]?c:D.deck.pop()});renderTable();return}
  say('Tap the cards you want to discard');
  function upd(){var n=me.cards.filter(function(c){return c._disc}).length;$('bar').innerHTML='<button class="a pri" data-a="go"><span>🔄</span>'+(n?'Draw '+n+' card'+(n>1?'s':''):'Stand pat')+'</button>';}
  upd();
  await new Promise(function(res){
    $('me').onclick=function(e){var ce=e.target.closest('.pc');if(!ce)return;var c=me.cards[+ce.dataset.i];c._disc=!c._disc;ce.classList.toggle('disc',c._disc);upd()};
    $('bar').onclick=function(e){var t=e.target.closest('button');if(t){$('bar').onclick=null;$('me').onclick=null;res()}}});
  chk();var cnt=0;me.cards=me.cards.map(function(c){if(c._disc){cnt++;var d=D.deck.pop();d._n=1;return d}return c});$('bar').innerHTML='';say('You draw '+cnt);renderTable();await W(900);
}
/* ---------- video poker ---------- */
var PAY_JB=[['Royal Flush',250],['Straight Flush',50],['Four of a Kind',25],['Full House',9],['Flush',6],['Straight',4],['Three of a Kind',3],['Two Pair',2],['Jacks or Better',1]];
var PAY_DW=[['Natural Royal',250],['Four Deuces',200],['Wild Royal',25],['Five of a Kind',15],['Straight Flush',9],['Four of a Kind',5],['Full House',3],['Flush',2],['Straight',2],['Three of a Kind',1]];
function vpEval(cs){
  var dw=ST.mode===6,v;
  if(!dw){v=eval5(cs);var c=catOf(v);if(c===8)return Math.floor(v/50625)%15===14?0:1;if(c===7)return 2;if(c===6)return 3;if(c===5)return 4;if(c===4)return 5;if(c===3)return 6;if(c===2)return 7;if(c===1&&Math.floor(v/50625)%15>=11)return 8;return -1}
  var nd=cs.filter(function(c){return c.r===2}).length;v=evalW(cs,function(c){return c.r===2});var c2=catOf(v),hiK=Math.floor(v/50625)%15;
  if(nd===4)return 1;if(c2===8&&hiK===14&&nd===0)return 0;if(c2===8&&hiK===14)return 2;if(c2===9)return 3;if(c2===8)return 4;if(c2===7)return 5;if(c2===6)return 6;if(c2===5)return 7;if(c2===4)return 8;if(c2===3)return 9;return -1;
}
function vpHtml(hit){var pt=ST.mode===6?PAY_DW:PAY_JB;return '<table class="pay">'+pt.map(function(r,i){var pay=r[1]*(i===0&&D.units===5?3.2:1)*D.units;return '<tr class="'+(i===hit?'hit':'')+'"><td>'+r[0]+'</td><td>'+(D.units?fm(pay*D.coin):r[1]+'×')+'</td></tr>'}).join('')+'</table>'}
function vpRender(hit,holds,msg){
  var v=$('vp');v.innerHTML=vpHtml(hit)+'<div class="row5" id="vpc" style="margin-top:22px"></div><div id="vpm" style="text-align:center;font-weight:900;min-height:22px;margin-top:6px;color:#ffe9a8">'+(msg||'')+'</div>';
  var r=$('vpc');(D.vp.cards||[]).forEach(function(c,i){var w=document.createElement('div');w.className='vpc';w.dataset.i=i;var ce=cardEl(c,{cls:'lg'});if(c._n){dealFx(ce,i);c._n=0}w.appendChild(ce);if(holds&&holds[i]){var hd=document.createElement('div');hd.className='hold';hd.textContent='HELD';w.appendChild(hd)}r.appendChild(w)});
  gameHud();
}
function vpWait(){return new Promise(function(r){D.vpRes=r})}
async function vpLoop(){
  D.units=Math.min(D.units||1,5);D.vp={cards:[]};
  while(true){
    chk();if(SESS.chips<D.coin){var cs=[5,25,100].filter(function(x){return x<=SESS.chips});if(cs.length)D.coin=cs[cs.length-1];else{gameOver('bust');return}}
    D.units=Math.min(D.units,Math.floor(SESS.chips/D.coin)||1);
    // bet phase
    vpRender(-1,null,'Set your bet, then Deal');
    var act=AUTO?'deal':null;
    function barBet(){$('bar').innerHTML='<button class="a" data-a="coin"><span>🪙</span>Coin '+fm(D.coin)+'</button><button class="a" data-a="units"><span>➕</span>Bet '+D.units+'/5</button><button class="a" data-a="max"><span>⬆</span>Max bet</button><button class="a pri" data-a="deal"><span>🃏</span>Deal '+fm(D.coin*D.units)+'</button>';gameHud()}
    barBet();
    if(!AUTO){while(true){var a=await new Promise(function(r){$('bar').onclick=function(e){var t=e.target.closest('button');if(t)r(t.dataset.a)};D.vpRes=r});chk();
      if(a==='coin'){var cl=[5,25,100,500],i=(cl.indexOf(D.coin)+1)%cl.length;D.coin=cl[i];D.units=Math.max(1,Math.min(D.units,Math.floor(SESS.chips/D.coin)||1))}
      else if(a==='units'){D.units=D.units%5+1;if(D.coin*D.units>SESS.chips)D.units=1}
      else if(a==='max'){D.units=Math.max(1,Math.min(5,Math.floor(SESS.chips/D.coin)));}
      else if(a==='deal'){if(D.coin*D.units>SESS.chips){toast('Not enough chips');continue}break}
      vpRender(-1,null,'Set your bet, then Deal');barBet()}}
    $('bar').onclick=null;var bet=D.coin*D.units;SESS.hands++;D.hand=SESS.hands;setChips(SESS.chips-bet);
    var deck=newDeck(1,0);D.vp.cards=[];for(var i2=0;i2<5;i2++){var c=deck.pop();c._n=1;D.vp.cards.push(c)}
    var holds=[false,false,false,false,false];vpRender(-1,holds,'Tap cards to HOLD');await W(600);
    if(AUTO){var kp=keepSet(D.vp.cards);holds=kp}
    else{$('bar').innerHTML='<button class="a pri" data-a="draw"><span>🔄</span>Draw</button>';
      await new Promise(function(res){$('vp').onclick=function(e){var w=e.target.closest('.vpc');if(!w)return;var i=+w.dataset.i;holds[i]=!holds[i];vpRender(-1,holds,'Tap cards to HOLD')};
        $('bar').onclick=function(e){var t=e.target.closest('button');if(t){res()}};D.vpRes=res});chk();$('vp').onclick=null;$('bar').onclick=null}
    D.vp.cards=D.vp.cards.map(function(c,i){if(holds[i])return c;var d=deck.pop();d._n=1;return d});$('bar').innerHTML='';
    var hit=vpEval(D.vp.cards),pt=ST.mode===6?PAY_DW:PAY_JB;vpRender(hit,holds,'');await W(700);
    if(hit>=0){var mult=pt[hit][1]*(hit===0&&D.units===5?3.2:1)*D.units,win=Math.round(mult*D.coin);setChips(SESS.chips+win);SESS.wins++;vpRender(hit,holds,pt[hit][0]+' — you win '+fm(win)+'!');if(win>=bet*20&&!AUTO)window.__fxw(FX,ST.winfx)}
    else vpRender(-1,holds,'No win');
    saveSess();await W(AUTO?10:1500);
    if(SESS.chips<=0||SESS.chips<5){gameOver('bust');return}
    $('bar').innerHTML='<button class="a pri" data-a="x"><span>🃏</span>Next hand</button>';if(!AUTO){await new Promise(function(r){$('bar').onclick=function(){r()};D.vpRes=r});chk()}$('bar').onclick=null;
  }
}
function openMenu(){
  menuOpen=true;var m=$('menu');
  var h=menuHead('✋ 5-Card Draw','Five cards, one draw. Beat your opponents — or the video poker paytable. Start with chips — lose them all and the game is over, or cash out any time.')+modeList(MODES)+menuCommon()+menuStats()+menuTail('<p>Everyone antes and gets five cards. Bet, then discard up to five cards and draw replacements, bet again, and best hand wins. In Lowball the <i>worst</i> poker hand wins (7-5-4-3-2 is best).</p><p><b>Video Poker:</b> choose coin size and 1–5 coins, tap cards to HOLD, then Draw. Winning hands pay by the paytable; a royal flush at max bet pays a bonus.</p><p>Out of chips = game over. Tap <b>Cash out</b> to quit while ahead.</p>');
  m.innerHTML=h;ACC(m);m.classList.add('on');
}
function relayout(){}
if(location.hash==='#test')window.__T={get SESS(){return SESS},get T(){return T},get D(){return D},ST:ST,setAuto:function(v){AUTO=v},setSpd:function(v){SPD=v},vpEval:vpEval,eval5:eval5,evalW:evalW};
newSession();SESS.hands=0;T=null;
if(window.__AUTOPLAY){window.__AUTOPLAY=false;window.__rnd&&window.__rnd();startGame(true)}else openMenu();

/* ===== POKER EXTRAS: 11 additions shared by Hold'em / Omaha / Draw / Stud ===== */
(function(){
var K='px.'+(window.__GK||'p'),P={hands:0,wins:0,folds:0,sd:0,sdw:0,big:0,best:0,worst:0,sess:0};
try{var q=JSON.parse(localStorage.getItem(K)||'null');if(q)for(var k in q)P[k]=q[k]}catch(e){}
function sp(){try{localStorage.setItem(K,JSON.stringify(P))}catch(e){}}
var LOG=[],lastHands=-1,confirmT=0,eqKey='',eqVal=null;
var css='#hud .cell{padding:4px 3px}#hud .cell b{font-size:15px}#pxs{display:flex;align-items:center;gap:6px;padding:3px 8px;min-height:38px;flex:0 0 auto}#pxs .ch{flex:1;display:flex;flex-wrap:wrap;gap:4px;min-width:0;font-size:12px;font-weight:800}#pxs .ch span{background:rgba(0,0,0,.35);padding:3px 7px;white-space:nowrap}#pxs .ch span.g{background:#157a3c}#pxs .ch span.r{background:#a3262f}#pxs .bt{display:flex;gap:4px}#pxs .bt button{width:42px;height:38px;border:0;background:rgba(255,255,255,.16);color:#fff;font-size:20px;padding:0}#pxs .bt button:active{background:rgba(255,255,255,.35)}'+
'#pxsh{position:fixed;inset:0;z-index:1500;background:rgba(0,0,0,.65);display:none;align-items:flex-end;justify-content:center}#pxsh.on{display:flex}#pxsh .sh{position:relative;background:linear-gradient(#10533f,#06241c);border:2px solid rgba(255,255,255,.25);width:100%;max-width:460px;max-height:86%;overflow:auto;padding:14px 14px 20px;color:#fff}#pxsh h2{margin:0 0 8px;font-size:22px}#pxsh .x{position:sticky;float:right;top:0;z-index:2;border:0;background:rgba(255,255,255,.25);color:#fff;font-size:20px;width:44px;height:44px;margin:-4px -4px 0 8px}'+
'#pxsh .tabs{display:flex;gap:6px;margin:6px 0 10px}#pxsh .tabs button{flex:1;height:40px;border:0;background:rgba(255,255,255,.14);color:#fff;font-weight:800}#pxsh .tabs button.on{background:#ffc83d;color:#1a1200}'+
'#pxsh .lg{display:flex;justify-content:space-between;gap:8px;padding:7px 0;border-bottom:1px solid rgba(255,255,255,.12);font-size:13px}#pxsh .lg b.p{color:#7dffa8}#pxsh .lg b.n{color:#ff8a8a}#pxsh .st{display:grid;grid-template-columns:1fr 1fr;gap:6px}#pxsh .st div{background:rgba(0,0,0,.3);padding:8px;text-align:center}#pxsh .st small{display:block;opacity:.75;font-size:10px;letter-spacing:.08em;text-transform:uppercase}#pxsh .st b{font-size:20px}'+
'#pxsh .sp{display:flex;gap:6px;margin-top:10px}#pxsh .sp button{flex:1;height:40px;border:0;background:rgba(255,255,255,.14);color:#fff;font-weight:800}#pxsh .sp button.on{background:#ffc83d;color:#1a1200}';
var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
var strip=document.createElement('div');strip.id='pxs';strip.innerHTML='<div class="ch"></div><div class="bt"><button id="pxLog" title="Hand log">📜</button><button id="pxSt" title="Stats">📊</button><button id="pxTb" title="Table">👥</button></div>';
$('raisewrap').parentNode.insertBefore(strip,$('raisewrap'));
var sh=document.createElement('div');sh.id='pxsh';document.body.appendChild(sh);
/* hand evaluation (names only) */
var CN=['High card','Pair','Two pair','Three of a kind','Straight','Flush','Full house','Four of a kind','Straight flush'];
var RN={11:'Jack',12:'Queen',13:'King',14:'Ace'};function rn(r){return RN[r]||r}
function cat5(c){var rs=c.map(function(x){return x.r}).sort(function(a,b){return b-a}),cnt={},i;rs.forEach(function(r){cnt[r]=(cnt[r]||0)+1});
  var g=Object.keys(cnt).map(function(r){return [cnt[r],+r]}).sort(function(a,b){return b[0]-a[0]||b[1]-a[1]}),fl=c.every(function(x){return x.s===c[0].s}),u=rs.filter(function(r,i){return rs.indexOf(r)===i}),
  stt=u.length===5&&(rs[0]-rs[4]===4||(rs[0]===14&&rs[1]===5&&rs[4]===2)),ct=g[0][0]===4?7:g[0][0]===3&&g[1]&&g[1][0]===2?6:fl&&stt?8:fl?5:stt?4:g[0][0]===3?3:g[0][0]===2&&g[1]&&g[1][0]===2?2:g[0][0]===2?1:0;
  var key=ct;g.forEach(function(x){key=key*15+x[1]});for(i=g.length;i<5;i++)key*=15;return {ct:ct,key:key,top:g[0][1],g:g}}
function combos(a,k){var out=[];(function rec(s,cur){if(cur.length===k){out.push(cur.slice());return}for(var i=s;i<a.length;i++){cur.push(a[i]);rec(i+1,cur);cur.pop()}})(0,[]);return out}
function best(cs){var b=null;combos(cs,5).forEach(function(c){var v=cat5(c);if(!b||v.key>b.key)b=v});return b}
function nameOf(v){if(!v)return '';var t=v.top;return v.ct===0?rn(t)+' high':v.ct===1?'Pair of '+rn(t)+'s':v.ct===3?'Three '+rn(t)+'s':v.ct===7?'Four '+rn(t)+'s':CN[v.ct]}
function myName(){try{var p=T.players[0],cs,hb=(typeof H!=='undefined'&&H.board)?H.board:[];
  if(!p||p.folded||p.out||!p.cards||!p.cards.length)return '';
  if(window.__GK==='omaha'||(p.cards.length===4&&hb.length)){if(hb.length<3)return '';var b=null;combos(p.cards,2).forEach(function(h){combos(hb,3).forEach(function(bd){var v=cat5(h.concat(bd));if(!b||v.key>b.key)b=v})});return nameOf(b)}
  cs=p.cards.concat(p.up||[],hb).filter(function(c,i,a){return a.indexOf(c)===i&&c.r<15});
  if(cs.length<5){if(cs.length===2&&hb.length===0){var a=cs[0],b2=cs[1];return a.r===b2.r?'Pocket '+rn(a.r)+'s':(a.s===b2.s?'Suited ':'Offsuit ')+rn(Math.max(a.r,b2.r))+'-'+rn(Math.min(a.r,b2.r))}return ''}
  return nameOf(best(cs))}catch(e){return ''}}
function myTurn(){var b=$('bar');return !!(b&&b.querySelector('[data-a]'))}
function tick(){if(typeof T==='undefined'||!T||!T.players||!SESS||SESS.over){strip.querySelector('.ch').innerHTML='';return}
  var p=T.players[0],h='',nm=myName();if(nm)h+='<span>🂡 '+nm+'</span>';
  var call=$('bar').querySelector('[data-a=call]');
  if(call&&!p.folded){var tc=Math.max(0,T.curBet-p.bet),pot=potTotal();if(tc>0){var po=tc/(pot+tc),r=pot/tc;h+='<span>Pot odds '+(r>=10?Math.round(r):r.toFixed(1))+':1 · '+Math.round(po*100)+'%</span>';
      if(typeof equity==='function'&&typeof H!=='undefined'&&H.board&&(window.__GK==='hold'||window.__GK==='omaha')&&p.cards.length>=2){var key=p.cards.map(function(c){return c.r*10+c.s}).join('')+'|'+H.board.length+'|'+T.players.filter(function(x){return !x.folded&&!x.out}).length;
        if(key!==eqKey){eqKey=key;try{eqVal=equity(p,70)}catch(e){eqVal=null}}
        if(eqVal!=null)h+='<span class="'+(eqVal>po?'g':'r')+'">Win ≈ '+Math.round(eqVal*100)+'%</span>'}}
    else h+='<span class="g">Free check</span>'}
  strip.querySelector('.ch').innerHTML=h}
setInterval(tick,450);
/* HUD cells */
var _gh=gameHud;gameHud=function(){_gh();try{if(!SESS)return;var net=SESS.chips-SESS.start,bb=T&&T.bb;var d=document.createElement('div');d.className='cell';d.innerHTML='<small>Net</small><b style="color:'+(net>=0?'#7dffa8':'#ff8a8a')+'">'+(net>=0?'+':'−')+fm(Math.abs(net))+'</b>';$('hud').appendChild(d);
  if(bb&&SESS.chips>0&&window.__GK!=='draw'){var e=document.createElement('div');e.className='cell';e.innerHTML='<small>Stack</small><b>'+(Math.round(SESS.chips/bb*10)/10)+' BB</b>';$('hud').appendChild(e)}}catch(x){}};
/* award wrappers: log, stats, big-pot fx, haptics */
function wrapAward(fn){return async function(){var p=T.players[0],pre=p.tot,folded=p.folded,res=await fn.apply(this,arguments),w=res&&res[0]!=null?res[0]:0,net=w-pre,bb=T.bb||10;
  try{var sd=!folded&&!!T.showdown;P.hands++;if(folded)P.folds++;if(w>0)P.wins++;if(sd){P.sd++;if(w>0)P.sdw++}if(w>P.big)P.big=w;if(net>P.best)P.best=net;if(net<P.worst)P.worst=net;sp();
    LOG.unshift({n:SESS.hands,t:(T.last&&T.last.text)||'',net:net,mine:myNameFinal(p)});if(LOG.length>40)LOG.pop();
    if(w>0){try{navigator.vibrate&&navigator.vibrate([40,60,40])}catch(e){}if(w>=Math.max(bb*12,SESS.start*.25)&&ST.winfx!=='off'&&typeof FX!=='undefined'){try{window.__fxw(FX,'stars')}catch(e){}toast('💰 Big pot! '+fm(w))}}}catch(e){}
  return res}}
function myNameFinal(p){try{return myName()}catch(e){return ''}}
award=wrapAward(award);if(typeof awardHL==='function')awardHL=wrapAward(awardHL);
/* fold protection + keys */
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('#bar button[data-a=fold]');if(!b)return;
  if($('bar').querySelector('[data-a=check]')){var n=Date.now();if(n-confirmT>2500){confirmT=n;e.stopPropagation();e.preventDefault();toast('You can check for free — tap Fold again to fold anyway')}}},true);
document.addEventListener('keydown',function(e){if(menuOpen||modalOpen||sh.classList.contains('on'))return;var k=e.key.toLowerCase(),sel=k==='f'?'fold':k==='c'?'[data-a=check],[data-a=call]':k==='r'?'raise':null;if(!sel)return;
  var b=$('bar').querySelector(sel==='fold'?'[data-a=fold]':sel==='raise'?'[data-a=raise]':sel);if(b)b.click()});
/* sheet */
var tab='log';
function open(t){tab=t||tab;var h='<div class="sh"><button class="x" id="pxC">✕</button><h2>🃏 Table tools</h2><div class="tabs">'+[['log','📜 Log'],['st','📊 Stats'],['tb','👥 Table']].map(function(a){return '<button data-tab="'+a[0]+'" class="'+(tab===a[0]?'on':'')+'">'+a[1]+'</button>'}).join('')+'</div>';
  if(tab==='log'){h+=LOG.length?LOG.map(function(l){return '<div class="lg"><span>#'+l.n+' · '+l.t+(l.mine?' <small style="opacity:.7">(you: '+l.mine+')</small>':'')+'</span><b class="'+(l.net>=0?'p':'n')+'">'+(l.net>=0?'+':'−')+fm(Math.abs(l.net))+'</b></div>'}).join(''):'<p style="opacity:.75">No hands finished yet this session.</p>'}
  else if(tab==='st'){var wr=P.hands?Math.round(P.wins/P.hands*100):0,fr=P.hands?Math.round(P.folds/P.hands*100):0,sw=P.sd?Math.round(P.sdw/P.sd*100):0;
    h+='<div class="st"><div><small>Hands (all-time)</small><b>'+P.hands+'</b></div><div><small>Win rate</small><b>'+wr+'%</b></div><div><small>Fold rate</small><b>'+fr+'%</b></div><div><small>Showdown wins</small><b>'+sw+'%</b></div><div><small>Biggest pot won</small><b>'+fm(P.big)+'</b></div><div><small>Best / worst hand</small><b style="font-size:15px">+'+fm(P.best)+' / −'+fm(Math.abs(P.worst))+'</b></div></div>'}
  else{var ps=(T&&T.players||[]).slice().sort(function(a,b){return b.stack-a.stack});h+=ps.length?ps.map(function(p,i){return '<div class="lg"><span>'+(i+1)+'. '+p.name+(p.out?' (out)':p.folded?' (folded)':'')+'</span><b>'+fm(p.stack)+'</b></div>'}).join(''):'<p style="opacity:.75">No table in play.</p>';
    h+='<div class="sp">'+[[1.6,'🐢 Slow'],[1,'Normal'],[.5,'⚡ Fast']].map(function(a){return '<button data-spd="'+a[0]+'" class="'+(ST.speed===a[0]?'on':'')+'">'+a[1]+'</button>'}).join('')+'</div>'}
  h+='</div>';sh.innerHTML=h;sh.classList.add('on');modalOpen=true}
function close(){sh.classList.remove('on');modalOpen=false}
strip.querySelector('.bt').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;open(b.id==='pxLog'?'log':b.id==='pxSt'?'st':'tb')});
sh.addEventListener('click',function(e){var b=e.target.closest('button');if(e.target===sh||(b&&b.id==='pxC')){close();return}if(!b)return;
  if(b.dataset.tab){open(b.dataset.tab);return}if(b.dataset.spd){ST.speed=+b.dataset.spd;SPD=ST.speed;try{save()}catch(x){}open('tb')}});
})();

})();
