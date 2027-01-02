(function(){
'use strict';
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

/* ---------- Shapes engine ---------- */
var PC=new Uint8Array(4096);for(var _i=1;_i<4096;_i++)PC[_i]=PC[_i>>1]+(_i&1);
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function jigsaw(N,seed){
  var rnd=mulberry(seed*7919+N*131);
  for(var att=0;att<400;att++){
    var reg=new Int8Array(N*N).fill(-1),size=new Array(N).fill(0),perm=[],i;
    for(i=0;i<N;i++)perm.push(i);for(i=N-1;i>0;i--){var j=Math.floor(rnd()*(i+1)),t=perm[i];perm[i]=perm[j];perm[j]=t}
    for(i=0;i<N;i++){reg[i*N+perm[i]]=i;size[i]=1}
    var left=N*N-N,ok=true;
    while(left>0){
      var order=[];for(i=0;i<N;i++)if(size[i]<N)order.push(i);
      order.sort(function(a,b){return size[a]-size[b]||rnd()-.5});
      var done=false;
      for(var oi=0;oi<order.length&&!done;oi++){
        var g=order[oi],fr=[];
        for(var c=0;c<N*N;c++)if(reg[c]===g){var r0=Math.floor(c/N),c0=c%N;[[1,0],[-1,0],[0,1],[0,-1]].forEach(function(d){var rr=r0+d[0],cc=c0+d[1];if(rr>=0&&rr<N&&cc>=0&&cc<N&&reg[rr*N+cc]<0)fr.push(rr*N+cc)})}
        if(fr.length){var pk=fr[Math.floor(rnd()*fr.length)];reg[pk]=g;size[g]++;left--;done=true}
      }
      if(!done){ok=false;break}
    }
    if(ok)return reg;
  }
  return null;
}
function build(def,sub){
  var N=def.N,cells=[],idx={},r,c,i;
  for(r=0;r<N;r++)for(c=0;c<N;c++)if(!def.mask||def.mask(r,c)){idx[r*N+c]=cells.length;cells.push([r,c])}
  var groups=[],reg=new Array(cells.length).fill(0);
  function grp(f){var g=[];cells.forEach(function(rc,k){if(f(rc[0],rc[1]))g.push(k)});if(g.length>1)groups.push(g);return g}
  for(r=0;r<N;r++)(function(r){grp(function(a){return a===r})})(r);
  for(c=0;c<N;c++)(function(c){grp(function(a,b){return b===c})})(c);
  var rm=null;
  if(def.jig){rm=jigsaw(N,def.jig+(sub||0)*1000);if(!rm)return null}
  else if(def.box){var br=def.box[0],bc=def.box[1],nb=N/bc;rm=new Int8Array(N*N);for(r=0;r<N;r++)for(c=0;c<N;c++)rm[r*N+c]=Math.floor(r/br)*nb+Math.floor(c/bc)}
  var shade=new Array(cells.length).fill(0);
  if(rm){for(var g=0;g<N;g++)(function(g){grp(function(a,b){return rm[a*N+b]===g})})(g);cells.forEach(function(rc,k){reg[k]=rm[rc[0]*N+rc[1]]})}
  else cells.forEach(function(rc,k){reg[k]=0});
  if(def.x){var a=grp(function(r,c){return r===c}),b2=grp(function(r,c){return r+c===N-1});a.concat(b2).forEach(function(k){shade[k]=1})}
  if(def.hyper){[[1,1],[1,5],[5,1],[5,5]].forEach(function(o){var gg=grp(function(r,c){return r>=o[0]&&r<o[0]+3&&c>=o[1]&&c<o[1]+3});gg.forEach(function(k){shade[k]=1})})}
  if(def.disj){var br2=def.box[0],bc2=def.box[1];for(var di=0;di<br2;di++)for(var dj=0;dj<bc2;dj++)(function(di,dj){grp(function(r,c){return r%br2===di&&c%bc2===dj})})(di,dj)}
  var peers=[],set={};
  cells.forEach(function(){peers.push([])});
  var pr=cells.map(function(){return {}});
  groups.forEach(function(g){g.forEach(function(a){g.forEach(function(b){if(a!==b)pr[a][b]=1})})});
  var offs=def.knight?[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]]:def.king?[[1,1],[1,-1],[-1,1],[-1,-1]]:[];
  cells.forEach(function(rc,k){offs.forEach(function(o){var rr=rc[0]+o[0],cc=rc[1]+o[1];if(rr>=0&&rr<N&&cc>=0&&cc<N&&idx[rr*N+cc]!=null)pr[k][idx[rr*N+cc]]=1})});
  pr.forEach(function(o,k){peers[k]=Object.keys(o).map(Number)});
  return {def:def,N:N,n:cells.length,cells:cells,idx:idx,groups:groups,peers:peers,reg:reg,shade:shade,rm:rm};
}
function solve(P,givens,limit,cap,rnd,parMask){
  var n=P.n,N=P.N,ALL=(1<<N)-1,val=new Int8Array(n).fill(-1),mask=new Int32Array(n),base=new Int32Array(n),cnt=new Uint8Array(n*N),nodes=0,sols=0,first=null,capped=false,i;
  for(i=0;i<n;i++){base[i]=parMask&&parMask[i]?parMask[i]:ALL;mask[i]=base[i]}
  function set(i,v){val[i]=v;var ps=P.peers[i];for(var k=0;k<ps.length;k++){var p=ps[k];if(++cnt[p*N+v]===1)mask[p]&=~(1<<v)}}
  function unset(i,v){val[i]=-1;var ps=P.peers[i];for(var k=0;k<ps.length;k++){var p=ps[k];if(--cnt[p*N+v]===0)mask[p]|=(1<<v)&base[p]}}
  for(i=0;i<n;i++)if(givens&&givens[i]>=0){if(!(mask[i]&(1<<givens[i])))return {count:0,first:null,capped:false};set(i,givens[i])}
  function rec(){
    if(capped)return;
    if(++nodes>cap){capped=true;return}
    var best=-1,bc=99;
    for(var k=0;k<n;k++)if(val[k]<0){var pc=PC[mask[k]];if(pc<bc){bc=pc;best=k;if(pc<=1)break}}
    if(best<0){sols++;if(!first)first=Array.prototype.slice.call(val);return}
    if(bc===0)return;
    var m=mask[best],vs=[];for(var v=0;v<N;v++)if(m&(1<<v))vs.push(v);
    if(rnd)for(var a=vs.length-1;a>0;a--){var b=Math.floor(rnd()*(a+1)),t=vs[a];vs[a]=vs[b];vs[b]=t}
    for(var q=0;q<vs.length;q++){set(best,vs[q]);rec();unset(best,vs[q]);if(sols>=limit||capped)return}
  }
  rec();
  return {count:sols,first:first,capped:capped};
}
function makePuzzle(def,seed,diff,budget){
  var rnd=mulberry(seed*2654435761>>>0),P=null,sol=null;
  for(var sub=0;sub<12&&!sol;sub++){
    P=build(def,sub);if(!P)continue;
    for(var at=0;at<3&&!sol;at++){var r=solve(P,null,1,40000,rnd);if(r.first)sol=r.first}
  }
  if(!sol)return null;
  var n=P.n,N=P.N,par=null;
  if(def.parity){par=new Int32Array(n);for(var i=0;i<n;i++)if(rnd()<.5)par[i]=(sol[i]%2===0)?0x555&((1<<N)-1):0xAAA&((1<<N)-1)}
  // note: value index v means digit v+1; even digits are odd indexes
  if(def.parity){for(var i2=0;i2<n;i2++)if(par[i2])par[i2]=((sol[i2]+1)%2===0)?(0xAAA&((1<<N)-1)):(0x555&((1<<N)-1))}
  var giv=sol.slice(),order=[];for(var k=0;k<n;k++)order.push(k);
  for(var a=n-1;a>0;a--){var b=Math.floor(rnd()*(a+1)),t=order[a];order[a]=order[b];order[b]=t}
  var frac=diff===0?.55:diff===1?.42:.32,target=Math.ceil(n*frac),clues=n,t0=Date.now();
  for(var oi=0;oi<order.length;oi++){
    if(clues<=target)break;if(Date.now()-t0>(budget||1600))break;
    var c=order[oi],keep=giv[c];giv[c]=-1;
    var res=solve(P,giv,2,5000,null,par);
    if(res.count===1&&!res.capped)clues--;else giv[c]=keep;
  }
  return {P:P,sol:sol,giv:giv,par:par,clues:clues};
}
/* ---------- style catalogue ---------- */
var STYLES=(function(){
  var L=[],BX={4:[2,2],6:[2,3],8:[2,4],9:[3,3],10:[2,5],12:[3,4]};
  function add(cat,name,def){def.name=name;def.cat=cat;L.push(def)}
  add('Boxes','Mini 4×4',{N:4,box:[2,2]});add('Boxes','Six · wide boxes',{N:6,box:[2,3]});add('Boxes','Six · tall boxes',{N:6,box:[3,2]});
  add('Boxes','Eight · wide boxes',{N:8,box:[2,4]});add('Boxes','Eight · tall boxes',{N:8,box:[4,2]});
  add('Boxes','Ten · wide boxes',{N:10,box:[2,5]});add('Boxes','Ten · tall boxes',{N:10,box:[5,2]});
  add('Boxes','Twelve · wide boxes',{N:12,box:[3,4]});add('Boxes','Twelve · tall boxes',{N:12,box:[4,3]});
  for(var n=4;n<=9;n++)add('Latin','Latin square '+n+'×'+n,{N:n});
  [5,6,7,8,9].forEach(function(n){for(var k=1;k<=6;k++)add('Jigsaw','Jigsaw '+n+'×'+n+' · #'+k,{N:n,jig:k*17+n})});
  add('Diagonal','X-Sudoku 4×4',{N:4,box:[2,2],x:1});add('Diagonal','X-Sudoku 6×6 wide',{N:6,box:[2,3],x:1});add('Diagonal','X-Sudoku 6×6 tall',{N:6,box:[3,2],x:1});
  add('Diagonal','X-Sudoku 8×8 wide',{N:8,box:[2,4],x:1});add('Diagonal','X-Sudoku 8×8 tall',{N:8,box:[4,2],x:1});add('Diagonal','X-Sudoku 9×9',{N:9,box:[3,3],x:1});
  add('Diagonal','X-Latin 5×5',{N:5,x:1});add('Diagonal','X-Latin 7×7',{N:7,x:1});
  add('Extra regions','Windoku 9×9',{N:9,box:[3,3],hyper:1});
  [[4,[2,2]],[6,[2,3]],[6,[3,2]],[8,[2,4]],[8,[4,2]],[9,[3,3]],[12,[3,4]],[12,[4,3]]].forEach(function(a){add('Extra regions','Disjoint groups '+a[0]+'×'+a[0]+(a[0]===6||a[0]===8||a[0]===12?(a[1][0]<a[1][1]?' wide':' tall'):''),{N:a[0],box:a[1],disj:1})});
  add('Chess','Anti-knight 9×9',{N:9,box:[3,3],knight:1});add('Chess','Anti-knight 8×8',{N:8,box:[2,4],knight:1});add('Chess','Anti-knight 7×7 Latin',{N:7,knight:1});
  add('Chess','Anti-king 9×9',{N:9,box:[3,3],king:1});add('Chess','Anti-king 8×8',{N:8,box:[2,4],king:1});add('Chess','Anti-king 6×6',{N:6,box:[2,3],king:1});add('Chess','Anti-king 5×5 Latin',{N:5,king:1});
  add('Odd/Even','Odd-Even 4×4',{N:4,box:[2,2],parity:1});add('Odd/Even','Odd-Even 6×6 wide',{N:6,box:[2,3],parity:1});add('Odd/Even','Odd-Even 6×6 tall',{N:6,box:[3,2],parity:1});
  add('Odd/Even','Odd-Even 8×8',{N:8,box:[2,4],parity:1});add('Odd/Even','Odd-Even 9×9',{N:9,box:[3,3],parity:1});add('Odd/Even','Odd-Even Jigsaw 7×7',{N:7,jig:123,parity:1});
  function m(name,N,box,f){add('Shapes',name,{N:N,box:box,mask:f})}
  var A=Math.abs;
  m('Plus 9×9',9,[3,3],function(r,c){return A(r-4)<=1||A(c-4)<=1});
  m('Fat plus 9×9',9,[3,3],function(r,c){return A(r-4)<=2||A(c-4)<=2});
  m('Plus 8×8',8,[2,4],function(r,c){return r===3||r===4||c===3||c===4});
  m('Plus 6×6',6,[2,3],function(r,c){return r===2||r===3||c===2||c===3});
  m('Diamond 9×9',9,[3,3],function(r,c){return A(r-4)+A(c-4)<=5});
  m('Diamond 7×7',7,null,function(r,c){return A(r-3)+A(c-3)<=4});
  m('Ring 9×9',9,[3,3],function(r,c){return Math.max(A(r-4),A(c-4))>=2});
  m('Ring 8×8',8,[2,4],function(r,c){return Math.max(A(r-3.5),A(c-3.5))>1.5});
  m('Frame 6×6',6,[2,3],function(r,c){return r<2||r>3||c<2||c>3});
  m('Staircase 8×8',8,[2,4],function(r,c){return c<=r});
  m('Staircase 6×6',6,[2,3],function(r,c){return c<=r});
  m('Triangle 9×9',9,[3,3],function(r,c){return c<=r});
  m('Pyramid 7×7',7,null,function(r,c){return A(c-3)<=r});
  m('Hourglass 9×9',9,[3,3],function(r,c){return A(c-4)>=A(r-4)});
  m('Bow-tie 9×9',9,[3,3],function(r,c){return A(r-4)>=A(c-4)});
  m('T-shape 9×9',9,[3,3],function(r,c){return r<=2||A(c-4)<=1});
  m('Mushroom 8×8',8,[2,4],function(r,c){return r<=3||A(c-3.5)<=1.5});
  m('Corners 9×9',9,[3,3],function(r,c){return !(r>=3&&r<=5&&c>=3&&c<=5)&&!((r===4)||(c===4))});
  m('X-shape 9×9',9,[3,3],function(r,c){return A(r-c)<=1||A(r+c-8)<=1});
  m('X-shape 8×8',8,[2,4],function(r,c){return A(r-c)<=1||A(r+c-7)<=1});
  m('L-shape 9×9',9,[3,3],function(r,c){return r>=3||c<=5});
  m('Step-down 7×7',7,null,function(r,c){return c<=r+1&&c>=r-1||r===3||c===3});
  m('Window 8×8',8,[2,4],function(r,c){return !(r>=2&&r<=5&&c>=2&&c<=5)||(r===3||r===4)&&(c===3||c===4)});
  m('Heart 9×9',9,[3,3],function(r,c){var h=['.##...##.','####.####','#########','#########','.#######.','..#####..','...###...','....#....','.........'];return h[r][c]==='#'});
  m('Arrow 9×9',9,[3,3],function(r,c){return (r<=4&&A(c-4)<=r)||(r>4&&A(c-4)<=1)});
  return L;
})();

/* ---------- UI ---------- */
var $=function(id){return document.getElementById(id)};
function fmt(t){t=Math.max(0,Math.floor(t));var m=Math.floor(t/60),s=t%60;return m+':'+(s<10?'0':'')+s}
var DIFF=['Easy','Medium','Hard'];
var DEFST={style:1,diff:1,mist:1,same:1,timer:1,winfx:'random'};
var ST=Object.assign({},DEFST),stats={solved:0,best:{}};
try{var a=JSON.parse(localStorage.getItem('ss.st')||'null');if(window.__ADV&&window.__ADV.g==='sudoku2')a=Object.assign({},a||{},window.__ADV.st);if(a)for(var k in a)if(k in ST)ST[k]=a[k];var b=JSON.parse(localStorage.getItem('ss.stats')||'null');if(b)for(var k2 in b)stats[k2]=b[k2]}catch(e){}
if(ST.style>=STYLES.length||ST.style<0)ST.style=1;
function save(){if(window.__ADV&&window.__ADV.g==='sudoku2')return;try{localStorage.setItem('ss.st',JSON.stringify(ST));localStorage.setItem('ss.stats',JSON.stringify(stats))}catch(e){}}
var S=null,TIME=0,menuOpen=false,modalOpen=false,notesOn=false,sel=-1,els=[],cs=30,seedCtr=0;
function toast(t){var e=$('toast');e.textContent=t;e.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(function(){e.classList.remove('on')},1900)}
function modal(t,sub,big,btns){
  var m=$('modal');m.innerHTML='<div class="box"><h2>'+t+'</h2><div class="sub">'+(sub||'')+'</div>'+(big?'<div class="big">'+big+'</div>':'')+'<div class="mbtns"></div></div>';
  var box=m.querySelector('.mbtns');btns.forEach(function(b){var e=document.createElement('button');e.textContent=b.l;if(b.p)e.className='pri';e.onclick=b.f;box.appendChild(e)});
  m.classList.add('on');modalOpen=true;
}
function closeModal(){$('modal').classList.remove('on');modalOpen=false}
function sym(v){return v<9?String(v+1):String.fromCharCode(56+v)}
function sizeClass(n){return n<=36?0:n<=64?1:2}
var SCN=['small','medium','large'];
var PARS=[[70,150,260],[120,260,440],[200,420,700]];
window.__scoreInfo=function(){
  if(!S||!S.won)return null;var sc=sizeClass(S.P.n);
  return {ref:S,bucket:DIFF[S.diff]+' · '+SCN[sc],metric:'time',low:1,value:Math.round(S.time),par:PARS[S.diff][sc]};
};
/* ---------- game ---------- */
function newGame(styleIdx,diff){
  if(styleIdx!=null){ST.style=styleIdx}if(diff!=null)ST.diff=diff;save();
  var def=STYLES[ST.style],seed=Math.floor(Math.random()*1e9)+(++seedCtr);
  var pz=makePuzzle(def,seed,ST.diff,1500);
  for(var rt=1;!pz&&rt<=6;rt++)pz=makePuzzle(def,seed+rt*7919,ST.diff,1500);
  if(!pz){toast('Could not build that board, trying another…');def=STYLES[5];ST.style=5;save();pz=makePuzzle(def,seed,ST.diff,1500)}
  var n=pz.P.n;
  S={def:def,P:pz.P,sol:pz.sol,giv:pz.giv,par:pz.par,val:new Int8Array(n),notes:new Int32Array(n),fixed:new Uint8Array(n),bad:new Uint8Array(n),hist:[],mist:0,hints:0,diff:ST.diff,over:false,won:false,time:0,seed:seed};
  for(var i=0;i<n;i++){S.val[i]=pz.giv[i];S.fixed[i]=pz.giv[i]>=0?1:0}
  TIME=0;sel=-1;notesOn=false;S.time=0;
  closeMenu();closeModal();buildBoard();layout();render(true);hud();pickbar();
}
function buildBoard(){
  var N=S.P.N,bd=$('board');bd.innerHTML='';els=[];bd.style.gridTemplateColumns='repeat('+N+',var(--c))';
  var P=S.P,idx=P.idx,cells=P.cells;
  for(var r=0;r<N;r++)for(var c=0;c<N;c++){
    var k=idx[r*N+c];
    if(k==null){var h=document.createElement('div');h.className='h';bd.appendChild(h);continue}
    var e=document.createElement('div');e.className='q';e.dataset.i=k;
    function reg(rr,cc){var j=(rr<0||cc<0||rr>=N||cc>=N)?null:idx[rr*N+cc];return j==null?-1:P.reg[j]}
    var me=P.reg[k];
    if(reg(r,c-1)<0)e.classList.add('tl');
    if(reg(r-1,c)<0)e.classList.add('tt');
    var rr=reg(r,c+1);if(rr<0||(P.rm&&rr!==me))e.classList.add('tr');
    var bb=reg(r+1,c);if(bb<0||(P.rm&&bb!==me))e.classList.add('tb');
    if(!P.rm){ /* no regions: thin everywhere except edges */ e.classList.remove('tr','tb');if(reg(r,c+1)<0)e.classList.add('tr');if(reg(r+1,c)<0)e.classList.add('tb')}
    if(P.shade[k])e.classList.add('sh');
    els[k]=e;bd.appendChild(e);
  }
  var nums=$('nums');nums.innerHTML='';nums.className=N>9?'two':'';
  for(var v=0;v<N;v++){var b=document.createElement('button');b.textContent=sym(v);b.dataset.v=v;nums.appendChild(b)}
}
function layout(){
  if(!S)return;var N=S.P.N,w=$('bwrap'),bw=w.clientWidth-10,bh=w.clientHeight-10;
  cs=Math.max(16,Math.min(92,Math.floor(Math.min(bw-24,bh-24)/N)));
  $('board').style.setProperty('--c',cs+'px');$('board').style.fontSize=cs+'px';
  var nl=$('nums');if(nl)nl.style.setProperty('--nb',N>9?'44px':'48px');
}
function peerSet(k){var o={};S.P.peers[k].forEach(function(p){o[p]=1});return o}
function conflicts(k){var v=S.val[k];if(v<0)return false;var ps=S.P.peers[k];for(var i=0;i<ps.length;i++)if(S.val[ps[i]]===v)return true;return false}
function render(anim){
  if(!S)return;var P=S.P,N=P.N,n=P.n,selv=sel>=0?S.val[sel]:-1,peers=sel>=0?peerSet(sel):{};
  for(var k=0;k<n;k++){
    var e=els[k],v=S.val[k],cls='q'+(e.className.match(/\b(tl|tt|tr|tb|sh)\b/g)||[]).map(function(x){return ' '+x}).join('');
    if(S.fixed[k])cls+=' gv';
    if(k===sel)cls+=' sel';else if(ST.same&&selv>=0&&v===selv)cls+=' sm';else if(peers[k])cls+=' pe';
    if(v>=0&&S.bad[k])cls+=' bad';else if(v>=0&&!S.fixed[k]&&conflicts(k))cls+=' conf';
    if(S.par&&S.par[k]&&v<0)cls+=((S.par[k]&1)?' po':' pev');
    var html='';
    if(v>=0)html='<span class="v">'+sym(v)+'</span>';
    else if(S.notes[k]){html='<span class="nt'+(N>9?' w4':'')+'">';for(var d=0;d<N;d++)html+='<i>'+((S.notes[k]>>d)&1?sym(d):'')+'</i>';html+='</span>'}
    if(e.dataset.h!==html||anim){e.innerHTML=html;e.dataset.h=html}
    e.className=cls;
  }
  var cnt={};for(var q=0;q<n;q++)if(S.val[q]>=0)cnt[S.val[q]]=(cnt[S.val[q]]||0)+1;
  var bs=$('nums').children;for(var bi=0;bi<bs.length;bi++)bs[bi].classList.toggle('sel',false);
  $('bNote').classList.toggle('on',notesOn);
  if(anim){els.forEach(function(e){if(!e)return;e.classList.add('in');e.style.animationDelay=Math.floor(Math.random()*450)+'ms'});setTimeout(function(){els.forEach(function(e){if(e){e.classList.remove('in');e.style.animationDelay=''}})},1100)}
}
function hud(){
  if(!S)return;var left=0;for(var i=0;i<S.P.n;i++)if(S.val[i]<0)left++;
  $('hud').innerHTML='<div class="cell"><small>'+DIFF[S.diff]+'</small><b>'+S.P.N+'×'+S.P.N+'</b></div><div class="cell"><small>Time</small><b id="tm">'+(ST.timer?fmt(TIME):'—')+'</b></div><div class="cell"><small>Mistakes</small><b'+(S.mist?' class="warn"':'')+'>'+S.mist+'</b></div><div class="cell"><small>Left</small><b>'+left+'</b></div>';
}
function pickbar(){
  var p=$('pickbar');if(!S){p.style.display='none';return}
  p.style.display='flex';p.innerHTML='<button id="pbPrev">◀</button><button id="pbChange">'+STYLES[ST.style].name+'</button><button id="pbNext">▶</button><button id="pbRand">🎲</button>';
}
function select(k){sel=k;render()}
function setVal(k,v){
  if(!S||S.over||k<0||S.fixed[k])return;
  var old=S.val[k],oldn=S.notes[k];
  if(notesOn){
    if(old>=0)return;S.hist.push({k:k,v:old,n:oldn});S.notes[k]^=(1<<v);render();return;
  }
  S.hist.push({k:k,v:old,n:oldn});
  if(old===v){S.val[k]=-1;S.bad[k]=0}
  else{
    S.val[k]=v;S.notes[k]=0;S.bad[k]=0;
    if(ST.mist&&v!==S.sol[k]){S.bad[k]=1;S.mist++;toast('Not quite — try again')}
    S.P.peers[k].forEach(function(p){if(S.notes[p]&(1<<v)){S.notes[p]&=~(1<<v)}});
  }
  render();hud();checkWin();
}
function undo(){
  if(!S||S.over||!S.hist.length)return;var h=S.hist.pop();S.val[h.k]=h.v;S.notes[h.k]=h.n;S.bad[h.k]=0;sel=h.k;render();hud();
}
function erase(){if(!S||S.over||sel<0||S.fixed[sel])return;S.hist.push({k:sel,v:S.val[sel],n:S.notes[sel]});S.val[sel]=-1;S.notes[sel]=0;S.bad[sel]=0;render();hud()}
function hint(){
  if(!S||S.over)return;var k=-1;
  if(sel>=0&&!S.fixed[sel]&&S.val[sel]!==S.sol[sel])k=sel;
  else{for(var i=0;i<S.P.n;i++)if(S.val[i]!==S.sol[i]){k=i;break}}
  if(k<0)return;S.hist.push({k:k,v:S.val[k],n:S.notes[k]});S.val[k]=S.sol[k];S.fixed[k]=1;S.bad[k]=0;S.hints++;sel=k;render();
  els[k].classList.add('hintc');setTimeout(function(){if(els[k])els[k].classList.remove('hintc')},1400);
  hud();checkWin();
}
function checkWin(){
  if(S.over)return;
  for(var i=0;i<S.P.n;i++)if(S.val[i]!==S.sol[i])return;
  S.over=true;S.won=true;S.time=TIME;stats.solved++;
  var key=STYLES[ST.style].name+'|'+S.diff,bt=stats.best[key];if(!bt||TIME<bt)stats.best[key]=Math.round(TIME);save();
  var cells=els.filter(Boolean);cells.forEach(function(c,i){c.style.animationDelay=(i*18)+'ms';c.classList.add('wave')});
  setTimeout(function(){window.__fxw(FX,ST.winfx)},450);
  var sc=S.mist+S.hints;var stars=S.mist===0&&S.hints===0?3:sc<=2?2:1;
  setTimeout(function(){
    modal('Solved! 🎉',STYLES[S.def===STYLES[ST.style]?ST.style:ST.style].name+' · '+DIFF[S.diff]+'<br>Time '+fmt(S.time)+' · '+S.mist+' mistake'+(S.mist===1?'':'s')+' · '+S.hints+' hint'+(S.hints===1?'':'s'),'★'.repeat(stars)+'☆'.repeat(3-stars),[
      {l:'Next board →',p:true,f:function(){closeModal();newGame()}},
      {l:'🎲 Random style',f:function(){closeModal();newGame(Math.floor(Math.random()*STYLES.length))}},
      {l:'Menu',f:function(){closeModal();openMenu()}}]);
  },1500);
}
/* ---------- menu ---------- */
var open0={};
function seg(k,label,opts){return '<div class="row"><div class="lab"><b>'+label+'</b></div><div class="seg" data-k="'+k+'">'+opts.map(function(o){return '<button data-v="'+o[0]+'" class="'+(String(ST[k])===String(o[0])?'sel':'')+'">'+o[1]+'</button>'}).join('')+'</div></div>'}
function acc(id,title,sub,body){var o=open0[id];return '<div class="acc'+(o?' open':'')+'" data-id="'+id+'"><button class="acc-h" type="button"><span>'+title+(sub?' <em>'+sub+'</em>':'')+'</span><i>▶</i></button><div class="acc-b">'+body+'</div></div>'}
function openMenu(){
  menuOpen=true;var m=$('menu'),sc=m.querySelector('.mscroll'),st=sc?sc.scrollTop:0;
  var h='<div class="mscroll"><div class="mwrap"><h1>▦ Sudoku Shapes <i class="new">NEW</i></h1><p class="tag">100 board styles beyond 9×9: 4×4 to 12×12, jigsaw, diagonal, windoku, chess, odd-even and shaped boards.</p>';
  h+='<div class="links"><a class="xlink" data-go="hub">🏠 Home</a><a class="xlink" data-go="sudoku">▦ Sudoku</a><a class="xlink" data-go="wordsearch">🔎 Word Search</a></div>';
  var cats=[],by={};STYLES.forEach(function(s,i){if(!by[s.cat]){by[s.cat]=[];cats.push(s.cat)}by[s.cat].push(i)});
  var sb='<button class="rand" id="mRandStyle">🎲 Random style</button>';
  cats.forEach(function(c){sb+='<h3 class="sch">'+c+' · '+by[c].length+'</h3><div class="sgrid">'+by[c].map(function(i){var s=STYLES[i];return '<button class="sb'+(i===ST.style?' sel':'')+'" data-s="'+i+'"><b>'+s.name+'</b><small>'+s.N+'×'+s.N+(s.mask?' · shaped':'')+'</small></button>'}).join('')+'</div>'});
  h+=acc('style','Board style',STYLES[ST.style].name,sb);
  h+=acc('diff','Difficulty',DIFF[ST.diff],seg('diff','Difficulty',[[0,'Easy'],[1,'Medium'],[2,'Hard']]));
  h+=acc('help','Helpers','',seg('mist','Show mistakes',[[1,'On'],[0,'Off']])+seg('same','Highlight same digit',[[1,'On'],[0,'Off']])+seg('timer','Timer',[[1,'On'],[0,'Off']]));
  var wins=['random'].concat(FX.WINS);
  h+=acc('fx','Win animation',ST.winfx==='random'?'Random':(FX.WIN_LABELS[ST.winfx]||ST.winfx),'<div class="row wrapr"><div class="seg" data-k="winfx">'+wins.map(function(w){return '<button data-v="'+w+'" class="'+(ST.winfx===w?'sel':'')+'">'+(w==='random'?'🎲 Random':FX.WIN_LABELS[w])+'</button>'}).join('')+'</div></div>');
  var key=STYLES[ST.style].name+'|'+ST.diff;
  h+=acc('stats','Stats','','<div class="stats"><div class="stat"><small>Boards solved</small><b>'+stats.solved+'</b></div><div class="stat"><small>Best here</small><b>'+(stats.best[key]?fmt(stats.best[key]):'—')+'</b></div></div>');
  h+='<details><summary>How to play</summary><p>Fill every cell so each row, column and highlighted region holds each symbol once. Shaded cells (diagonals, windows) are extra regions. Chess styles also forbid repeats a knight\'s or king\'s move apart. Circle = even digit, square = odd digit. On shaped boards, cut-out cells are simply absent.</p></details>';
  h+='</div></div><div class="startbar">'+(S&&!S.over?'<button id="mResume">Resume</button>':'')+'<button class="pri" id="mStart">'+(S&&!S.over?'New board':'▶ Play')+'</button></div>';
  m.innerHTML=h;m.classList.add('on');var sc2=m.querySelector('.mscroll');if(sc2)sc2.scrollTop=st;
}
function closeMenu(){menuOpen=false;$('menu').classList.remove('on')}
function startGame(){closeMenu();closeModal();newGame()}
$('menu').addEventListener('click',function(e){
  var t=e.target;
  var ah=t.closest('.acc-h');if(ah){var a=ah.parentNode;a.classList.toggle('open');open0[a.dataset.id]=a.classList.contains('open');return}
  var sb=t.closest('.sb');if(sb){ST.style=+sb.dataset.s;save();open0.style=true;openMenu();return}
  if(t.closest('#mRandStyle')){ST.style=Math.floor(Math.random()*STYLES.length);save();openMenu();return}
  var sg=t.closest('.seg button');if(sg){var k=sg.parentNode.dataset.k,v=sg.dataset.v;ST[k]=(k==='winfx')?v:+v;save();openMenu();return}
  if(t.closest('#mStart')){startGame();return}
  if(t.closest('#mResume')){closeMenu();return}
});
$('pickbar').addEventListener('click',function(e){
  var id=e.target.closest('button');if(!id)return;id=id.id;
  if(id==='pbPrev')newGame((ST.style+STYLES.length-1)%STYLES.length);
  else if(id==='pbNext')newGame((ST.style+1)%STYLES.length);
  else if(id==='pbRand')newGame(Math.floor(Math.random()*STYLES.length));
  else if(id==='pbChange'){open0.style=true;openMenu()}
});
$('board').addEventListener('click',function(e){var q=e.target.closest('.q');if(!q)return;select(+q.dataset.i)});
$('nums').addEventListener('click',function(e){var b=e.target.closest('button');if(!b||sel<0)return;setVal(sel,+b.dataset.v)});
$('bUndo').onclick=undo;$('bErase').onclick=erase;$('bHint').onclick=hint;$('bMenu').onclick=openMenu;
$('bNote').onclick=function(){notesOn=!notesOn;$('bNote').classList.toggle('on',notesOn)};
window.addEventListener('resize',function(){layout()});
var lastT=0;
function tick(ts){requestAnimationFrame(tick);var dt=Math.min(.25,(ts-lastT)/1000);lastT=ts;if(!S||S.over||menuOpen||modalOpen||document.hidden)return;TIME+=dt;S.time=TIME;var t=$('tm');if(t&&ST.timer){var tx=fmt(TIME);if(t.textContent!==tx)t.textContent=tx}}
requestAnimationFrame(tick);
if(location.hash==='#test')window.__T={get S(){return S},get cfg(){return ST},STYLES:STYLES,newGame:newGame,setVal:setVal,select:select,hint:hint,checkWin:checkWin,solve:solve,makePuzzle:makePuzzle};
if(window.__AUTOPLAY){window.__AUTOPLAY=false;window.__rnd&&window.__rnd();startGame()}else openMenu();


/* ---- the solid pieces on the 3D table ---- */
/* Sudoku in other shapes: every region has its own wood, with brass lines between them. */
(() => {
  const { $$, box, board, text, fs } = SO, $ = i => document.getElementById(i), TINT = ['#ecd9b3', '#dcb988', '#e7c7a6', '#d9c79a', '#f0dfc2', '#cfae7e', '#e2cfae', '#d5b692', '#eddab8', '#c9a878', '#e6d2a2', '#d8bf9c'];
  SO.on = () => {
    const B = $('board'); if (!S || !B.children.length) return []; const P = S.P, N = P.N, L = [], out = [], reg = (r, c) => { const j = r < 0 || c < 0 || r >= N || c >= N ? null : P.idx[r * N + c]; return j == null ? -1 : P.rm ? P.reg[j] : 0; };
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) { const a = reg(r, c); if (a < 0) continue; if (reg(r - 1, c) !== a) L.push([c, r, c + 1, r, 1]); if (reg(r, c - 1) !== a) L.push([c, r, c, r + 1, 1]); if (reg(r + 1, c) < 0) L.push([c, r + 1, c + 1, r + 1, 1]); if (reg(r, c + 1) < 0) L.push([c + 1, r, c + 1, r + 1, 1]); }
    const whole = P.n === N * N; if (whole) out.push(board(B, 'board', { m: 'walnut', pad: 11, t: 8, r: 9 })); else $$('#board .q').forEach((e, i) => out.push(box(e, 'u' + i, { t: 8, r: 7, m: 'walnut', by: 'none', g: -7, seed: i % 4 })));
    out.push(box(B, 'lines', { s: 'print', z: 11.2, l: { pic: 'lines', n: N, a: L, c2: '#c8912c', w2: 2.4 }, by: 'none' }));
    $$('#board .q').forEach((e, i) => { const C = e.classList, v = e.querySelector('.v'), t = v ? text(v) : '', gv = C.contains('gv'), bad = C.contains('bad') || C.contains('conf'), sel = C.contains('sel'), nt = [...e.querySelectorAll('.nt i')].map((x, d) => text(x) ? d + 1 : 0).filter(Boolean), c = TINT[(P.reg[i] || 0) % 12];
      out.push(box(e, 'w' + i, { t: 3, z: 8, g: .8, r: 2, e: 1, m: 'paint', c: C.contains('pe') ? '#fff3d0' : C.contains('sh') ? '#c9d6dc' : c, by: 'none', seed: i % 5, go: sel ? '#c4122b' : C.contains('hintc') ? '#1f9a4a' : 0, goy: .06, l: t ? undefined : nt.length ? { pic: 'notes', d: nt, n: N > 9 ? 4 : 3, of: N, s: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 'A', 'B', 'C', 'D', 'E', 'F', 'G'], c: '#6a4a2c' } : C.contains('po') ? { pic: 'ring', c: 'rgba(90,60,30,.5)' } : undefined }));
      if (t) out.push(box(e, 'v' + i, { t: 6, z: 11, g: 6, r: 4.5, e: 2.2, m: bad ? 'paint' : gv ? 'walnut' : 'ivory', c: bad ? '#c4303a' : '', seed: i % 5, f: t, by: 'drop', go: C.contains('sm') && !sel ? '#ffb84d' : 0, goy: .08, l: { t, f: fs(v), c: bad ? '#fff6ea' : gv ? '#f6e3bd' : '#1c4fa6', st: 'cut' } })); });
    return [out, $$('#nums button').map(b => box(b, 'key' + b.dataset.v, { s: 'key', m: 'ivory', t: 11, r: 6, e: 3, g: 1, dn: SO.tap === b ? 1 : 0, up: SO.tap === b ? -4 : 0, l: { t: text(b), f: 25, c: '#231812', st: 'cut' } }))];
  };
})();
})();
