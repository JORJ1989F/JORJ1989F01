(function(){
"use strict";
var $=function(id){return document.getElementById(id)};
var SUITS=['♠','♥','♦','♣'],RK=['★','A','2','3','4','5','6','7','8','9','10','J','Q','K'],CH=1.4;


/* ---------- boards ---------- */
function rng_(a,b){var o=[];for(var i=a;i<=b;i++)o.push(i);return o}
var BOARDS={
  classic:{name:'Classic',counts:rng_(1,7)},
  big:{name:'Big Cards',counts:rng_(1,6)},
  giant:{name:'Giant',counts:rng_(1,5)},
  open:{name:'Open',counts:rng_(1,7),up:true,hint:'all face up'},
  bigopen:{name:'Big Open',counts:rng_(1,6),up:true,hint:'all face up'},
  flat:{name:'Flat',counts:[3,3,3,3,3,3,3]},
  even:{name:'Even',counts:[4,4,4,4,4,4,4]},
  reverse:{name:'Reverse',counts:rng_(1,7).reverse()},
  tall:{name:'Tall',counts:rng_(2,8)},
  peaks:{name:'Twin Peaks',counts:[2,4,6,1,6,4,2]},
  valley:{name:'Valley',counts:[6,4,2,1,2,4,6]},
  wide:{name:'Wide',counts:rng_(1,8)},
  mini:{name:'Mini',counts:[1,2,3,4,5,6,1]},
  stripes:{name:'Stripes',counts:[6,1,6,1,6,1,6]}
};
Object.keys(BOARDS).forEach(function(k){BOARDS[k].cat='Classic'});
/* ---------- generated boards ---------- */
var GK=[['ramp','Stairs Up',function(t,i,k){return 1+k*t}],['drop','Stairs Down',function(t,i,k){return 1+k*(1-t)}],
 ['mound','Mound',function(t,i,k){return 1+k*Math.sin(Math.PI*t)}],['valley','Valley',function(t,i,k){return 1+k*Math.abs(2*t-1)}],
 ['zig','Zigzag',function(t,i,k){return i%2?1:1+k}],['wave','Wave',function(t,i,k){return 1+k*(.5+.5*Math.sin(2*Math.PI*1.5*t))}],
 ['towers','Towers',function(t,i,k,n){return(i===0||i===n-1)?1+k*1.5:1}],['hl','Left Heavy',function(t,i,k){return 1+k*Math.pow(1-t,2)*2}],
 ['hr','Right Heavy',function(t,i,k){return 1+k*Math.pow(t,2)*2}],['flat','Even',function(){return 1}]];
function gDist(n,T,f,k,cap){
  var w=[],s=0,i;for(i=0;i<n;i++){var x=f(n>1?i/(n-1):0,i,k,n);w.push(x);s+=x}
  var c=w.map(function(x){return Math.max(1,Math.floor(T*x/s))}),sum=c.reduce(function(a,b){return a+b},0);
  var fr=w.map(function(x,i){return[T*x/s-Math.floor(T*x/s),i]}).sort(function(a,b){return b[0]-a[0]});
  var g=0;while(sum<T&&g<500){c[fr[g%n][1]]++;sum++;g++}
  g=0;while(sum>T&&g<500){var j=c.indexOf(Math.max.apply(null,c));if(c[j]>1){c[j]--;sum--}g++}
  for(i=0;i<n;i++)if(c[i]>cap)return null;
  return c;
}
function genBoards(totals,cap,cols,want,extra){
  var cand={},kinds=[],seen={};
  GK.forEach(function(g){cand[g[0]]=[];kinds.push(g)});
  var ks=[.4,.6,1,1.5,2.2,3,4.5];
  GK.forEach(function(g){cols.forEach(function(n){totals.forEach(function(T){(g[0]==='flat'?[1]:ks).forEach(function(k,ki){
    var c=gDist(n,T,g[2],k,cap);if(!c)return;var key=c.join(',');if(seen[key])return;seen[key]=1;
    cand[g[0]].push({kind:g[1],n:n,T:T,ki:ki,counts:c})})})})});
  var out=[],p=0,more=true;
  // seeded shuffle per kind
  var r=rng(7);
  GK.forEach(function(g){var a=cand[g[0]];for(var i=a.length-1;i>0;i--){var j=Math.floor(r()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}});
  while(out.length<want&&more){more=false;GK.forEach(function(g){var a=cand[g[0]];if(p<a.length&&out.length<want){out.push(a[p]);more=true}});p++}
  out.sort(function(a,b){return a.kind<b.kind?-1:a.kind>b.kind?1:(a.n-b.n)||(a.T-b.T)||(a.ki-b.ki)});
  out.forEach(function(o,idx){var key='g'+idx+'_'+o.n+'_'+o.T;var b={name:o.kind+' '+o.n+'·'+o.T+String.fromCharCode(65+o.ki),counts:o.counts,cat:o.kind};if(extra)extra(b,o);BOARDS[key]=b});
}
genBoards([20,24,28,32,36,40],9,[5,6,7,8],100);
var bcat='Classic';
var CATS=['Classic'].concat(GK.map(function(g){return g[1]}));

/* ---------- settings / stats ---------- */
var ST={dealfx:'random',winfx:'random',mode:'classic',board:'classic',draw:1,passes:0,anyEmpty:false,jokers:0,wilds:0,xray:false,hl:true,four:false,ask:false};
var stats={played:0,wins:0,best:0,bestTime:0,bestMoves:0,bank:0,streak:0,bestBlitz:0,gaunt:0,daily:{}};
try{var a=JSON.parse(localStorage.getItem('kl.st')||'null');if(window.__ADV&&window.__ADV.g==='klondike')a=Object.assign({},a||{},window.__ADV.st);if(a)for(var k in a)if(k in ST)ST[k]=a[k];
    var b=JSON.parse(localStorage.getItem('kl.stats')||'null');if(b)for(var k2 in b)stats[k2]=b[k2];}catch(e){}
window.__TOURB=function(){return Object.keys(BOARDS).map(function(k){return [k,BOARDS[k].name,BOARDS[k].cat]})};
if(!BOARDS[ST.board])ST.board='classic';
bcat=BOARDS[ST.board].cat;
function save(){if(window.__ADV&&window.__ADV.g==='klondike')return;try{localStorage.setItem('kl.st',JSON.stringify(ST));localStorage.setItem('kl.stats',JSON.stringify(stats))}catch(e){}}
function rng(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function hash(s){var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function newSeed(){return Math.floor(Math.random()*1e9)}
function todayStr(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}

/* ---------- state ---------- */
var LIMIT=200,GL=[[1,0],[1,3],[3,0],[3,3],[3,1]],SES={deal:1,total:0};
var cfg=Object.assign({},ST),S=null,G=null,els={},loc={},sel=null,menuOpen=false,modalOpen=false,TIME=0,autoTimer=null;
var MODES=[['classic','Classic','Standard scoring with a time bonus. Undo anytime.',0],
  ['vegas','Vegas','Pay $52 a deal, earn $5 a card. Your bankroll carries over.',0],
  ['time','Time Attack','Beat the deal before the 5-minute clock runs out.',0],
  ['daily','Daily Deal','One shared deal for today, draw 3, same for everyone.',0],
  ['zen','Zen','No score, no clock. Just play.',0],
  ['thoughtful','Thoughtful','Every card starts face up. Pure strategy, no luck.',1],
  ['gauntlet','Gauntlet','5 deals, each tougher: draw 3 and fewer stock passes.',1],
  ['limit','Move Limit','Win in 200 moves or fewer. Every draw counts.',1],
  ['blitz','Blitz','90 seconds. Send as many cards home as you can.',1],
  ['iron','Ironman','Draw 3, 3 passes, no undo, no hints, no auto.',1],
  ['draw3','Draw Three','Classic Klondike but you turn three cards at a time.',1],
  ['xray','X-Ray','Face-down cards are shown faintly so you can plan ahead.',1],
  ['openking','Open Kingdom','Any card may be placed on an empty column, not just kings.',1],
  ['jokerk','Joker Klondike','Two jokers in the deck, plus one wild token.',1],
  ['twopass','Two Passes','Draw three with only two trips through the stock.',1]];
var PRE={draw3:{draw:3,passes:0},xray:{xray:true},openking:{anyEmpty:true},jokerk:{jokers:2,wilds:1},twopass:{draw:3,passes:2}};
function red(c){return c.s===1||c.s===2}
function canStackT(c,t){if(!t)return cfg.anyEmpty||c.joker||c.r===13;if(c.joker||t.joker)return true;return red(c)!==red(t)&&c.r===t.r-1}
function canFound(c,f,i){if(c.joker)return true;if(c.s!==i)return false;return c.r===f.length+1}
function runOk(p,i){for(var j=i+1;j<p.length;j++){if(!p[j].up||!p[j-1].up)return false;if(!canStackT(p[j],p[j-1]))return false}return p[i].up}

/* ---------- shared effects: deal + win animations ---------- */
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
    el.__from=[x,y,parseFloat(el.style.rotate)||0,el.style.scale===''?1:+el.style.scale];el.style.opacity=el.style.rotate=el.style.scale='';return [x,y];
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



var fresh=true;
function deal(seed){try{window.__dealSnd&&window.__dealSnd()}catch(e){}var __pv=(S&&!S.over&&S.hist&&S.hist.length)?{s:S,t:TIME}:null;deal_(seed);if(S&&__pv){S.prev=__pv;var ub=$('bUndo');if(ub)ub.disabled=false}}
function deal_(seed){
  FX.begin(cfg.dealfx);
  Object.keys(els).forEach(function(id){els[id].remove()});els={};sel=null;clearInterval(autoTimer);
  var bd=BOARDS[cfg.board],r=rng(seed),deck=[],id=0;
  for(var s=0;s<4;s++)for(var rk=1;rk<=13;rk++)deck.push({id:'c'+id++,r:rk,s:s,joker:false,up:false});
  for(var j=0;j<cfg.jokers;j++)deck.push({id:'j'+j,r:0,s:0,joker:true,up:false});
  for(var i=deck.length-1;i>0;i--){var k=Math.floor(r()*(i+1)),t=deck[i];deck[i]=deck[k];deck[k]=t}
  var tab=bd.counts.map(function(n){var p=deck.splice(0,n);p.forEach(function(c,ix){c.up=!!bd.up||!!cfg.upAll||ix===n-1});return p});
  S={gid:(S?S.gid+1:1),free:false,counted:false,limit:cfg.mode==='limit'?LIMIT:0,seed:seed,tab:tab,stock:deck,waste:[],found:[[],[],[],[]],gone:[],hist:[],score:0,moves:0,passes:0,wilds:cfg.wilds,wc:0,over:false,won:false,dealAnim:true,
     maxPasses:cfg.mode==='vegas'?(cfg.draw===3?3:1):cfg.passes};
  S.byId={};tab.concat([deck]).forEach(function(p){p.forEach(function(c){S.byId[c.id]=c})});
  TIME=cfg.mode==='time'?300:cfg.mode==='blitz'?90:0;
  if(cfg.mode==='vegas'){stats.bank-=52;save()}
  layout();render();
  FX.finish(els,2400);
}

/* ---------- layout ---------- */
function layout(){
  if(!S)return;var t=$('table'),tw=t.clientWidth,th=t.clientHeight;if(!tw||!th)return;
  var n=S.tab.length,nTop=(cfg.draw===3&&n<7)?6.7:Math.max(n,6),pad=6,gap=5;
  var w=Math.min((tw-2*pad-(nTop-1)*gap)/nTop,104);
  w=Math.min(w,(th-2*pad)/(CH*3.3));
  var h=w*CH,total=nTop*w+(nTop-1)*gap,x0=(tw-total)/2;
  var tabTotal=n*w+(n-1)*gap,tx0=(tw-tabTotal)/2;
  G={w:w,h:h,gap:gap,pad:pad,y0:pad,y1:pad+h+gap+6,th:th,tw:tw,nTop:nTop,
     colX:function(i){return tx0+i*(w+gap)},topX:function(i){return x0+i*(w+gap)},fanX:Math.max(0,Math.min(.35*w,(nTop-6)*(w+gap)/2))};
  t.querySelectorAll('.slot,.badge').forEach(function(e){e.remove()});
  mkSlot('stock','stock',G.topX(0),G.y0,'');mkSlot('waste','',G.topX(1),G.y0,'');
  for(var f=0;f<4;f++)mkSlot('f'+f,'f',G.topX(nTop-4+f),G.y0,SUITS[f]);
  for(var c=0;c<n;c++)mkSlot('t'+c,'',G.colX(c),G.y1,'');
  var bdg=document.createElement('div');bdg.className='badge';bdg.id='stockBadge';bdg.style.left=(G.topX(0)+w-4)+'px';bdg.style.top=(G.y0-7)+'px';bdg.style.transform='translateX(-100%)';t.appendChild(bdg);
  Object.keys(els).forEach(function(id){sizeEl(els[id])});
}
function mkSlot(id,cls,x,y,txt){var e=document.createElement('div');e.className='slot '+cls;e.id='s_'+id;e.dataset.slot=id;e.style.cssText='left:'+x+'px;top:'+y+'px;width:'+G.w+'px;height:'+G.h+'px';e.textContent=txt;$('table').appendChild(e)}
function sizeEl(e){e.style.width=G.w+'px';e.style.height=G.h+'px';e.style.fontSize=G.w+'px'}

/* ---------- render ---------- */
function makeEl(c){
  var el=document.createElement('div');el.className='card down'+(c.joker?' joker':'');el.dataset.id=c.id;
  var rk=c.joker?'★':RK[c.r],su=c.joker?'':SUITS[c.s];
  el.innerHTML='<div class="face s'+c.s+'"><div class="corner"><b>'+rk+'</b><i>'+su+'</i></div>'+(c.joker?'<div class="pip">★</div><div class="wl">WILD</div>':'<div class="pip">'+su+'</div>')+'</div><div class="back"></div>';
  return el;
}
function setCard(c,x,y,z,where,delay){
  var el=els[c.id];
  if(!el){el=els[c.id]=makeEl(c);sizeEl(el);var T0=$('table'),st0=FX.start(el,x,y,G.topX(0),G.y0,T0.clientWidth,T0.clientHeight,G.w);el.style.transform='translate('+st0[0]+'px,'+st0[1]+'px)';$('table').appendChild(el);void el.offsetWidth}
  el.style.transitionDelay=delay?delay+'ms':'';
  el.style.transform='translate('+x+'px,'+y+'px)';el.style.zIndex=z;
  el.classList.toggle('down',!c.up);el.classList.toggle('xray',!!cfg.xray);
  loc[c.id]=where;
}
function render(){
  if(!S||!G)return;loc={};var seen={},n=0;
  S.stock.forEach(function(c,i){c.up=false;setCard(c,G.topX(0),G.y0,1+i,{t:'s'},0);seen[c.id]=1});
  var wl=S.waste.length,show=cfg.draw===3?3:1;
  S.waste.forEach(function(c,i){c.up=true;var k=Math.max(0,i-(wl-show));setCard(c,G.topX(1)+k*G.fanX,G.y0,100+i,{t:'w',i:i},0);seen[c.id]=1});
  S.found.forEach(function(f,fi){f.forEach(function(c,i){c.up=true;setCard(c,G.topX(G.nTop-4+fi),G.y0,100+i,{t:'f',i:fi,idx:i},0);seen[c.id]=1})});
  var avail=G.th-G.y1-G.pad;
  S.tab.forEach(function(p,ci){
    var offs=p.map(function(c,i){return i===p.length-1?0:(c.up?.36*G.h:.15*G.h)}),sum=offs.reduce(function(a,b){return a+b},0);
    var f=sum>avail-G.h?(avail-G.h)/sum:1,y=G.y1;
    p.forEach(function(c,i){setCard(c,G.colX(ci),y,10+i,{t:'t',i:ci,idx:i},S.dealAnim?n*22:0);n++;seen[c.id]=1;y+=offs[i]*f});
  });
  Object.keys(els).forEach(function(id){if(!seen[id]){els[id].remove();delete els[id]}});
  S.dealAnim=false;
  Object.keys(els).forEach(function(id){els[id].classList.remove('sel')});
  if(sel){var src=srcCards(sel);src.forEach(function(c){els[c.id].classList.add('sel')})}
  var ss=$('s_stock');ss.textContent=S.stock.length?'':(canRecycle()?'↻':'✕');ss.style.borderColor=S.stock.length?'transparent':'';
  $('stockBadge').textContent=S.stock.length||'';
  $('bUndo').disabled=(!S.hist.length&&!S.prev)||S.over||cfg.mode==='iron';$('bHint').disabled=S.over||cfg.mode==='iron';
  var bw=$('bWild');bw.innerHTML='<span>★</span>Wild<em>'+S.wilds+'</em>';bw.disabled=S.wilds<=0||S.over;bw.style.display=cfg.wilds>0?'':'none';
  var ba=$('bAuto');ba.classList.toggle('go',!S.over&&allOpen());ba.disabled=S.over||cfg.mode==='iron';
  hud();
}
function allOpen(){if(S.stock.length||S.waste.length>1)return false;for(var i=0;i<S.tab.length;i++)for(var j=0;j<S.tab[i].length;j++)if(!S.tab[i][j].up)return false;return true}
function fmt(t){t=Math.max(0,Math.floor(t));return Math.floor(t/60)+':'+('0'+t%60).slice(-2)}
function hud(){
  if(!S)return;var m=cfg.mode,c,up=upTotal(),money=(stats.bank<0?'-':'')+'$'+Math.abs(stats.bank);
  if(m==='classic'||m==='thoughtful')c=[['Score',S.score],['Time',fmt(TIME)],['Moves',S.moves]];
  else if(m==='iron')c=[['Ironman',S.score],['Time',fmt(TIME)],['Moves',S.moves]];
  else if(m==='vegas')c=[['Bankroll',money],['Time',fmt(TIME)],['Moves',S.moves]];
  else if(m==='time')c=[['Time left',fmt(TIME)],['Score',S.score],['Moves',S.moves]];
  else if(m==='daily')c=[['Daily',todayStr().slice(5)],['Time',fmt(TIME)],['Moves',S.moves]];
  else if(m==='gauntlet')c=[['Deal',SES.deal+'/5'],['Time',fmt(TIME)],['Moves',SES.total+S.moves]];
  else if(m==='limit')c=[['Moves left',Math.max(0,S.limit-S.moves)],['Time',fmt(TIME)],['Home',up+'/52']];
  else if(m==='blitz')c=[['Time left',fmt(TIME)],['Score',up*10],['Home',up+'/52']];
  else c=[['Board',BOARDS[cfg.board].name],['Done',up+'/52'],['Moves',S.moves]];
  $('hud').innerHTML=c.map(function(x,i){return '<div class="cell"><small>'+x[0]+'</small><b'+((m==='time'||m==='blitz')&&i===0&&TIME<30?' class="warn"':'')+(String(x[1]).length>8?' style="font-size:14px;line-height:1.5"':'')+'>'+x[1]+'</b></div>'}).join('');
  updBar();
}
function toast(t){var e=$('toast');e.textContent=t;e.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(function(){e.classList.remove('on')},1500)}
function pop(txt,x,y){var d=document.createElement('div');d.className='pop';d.textContent=txt;d.style.left=x+'px';d.style.top=y+'px';$('table').appendChild(d);setTimeout(function(){d.remove()},950)}
function confetti(){window.__fxw(FX,cfg.winfx)}
function shake(id){var el=els[id];if(!el)return;var f=el.querySelector('.face');f.classList.remove('shake');void f.offsetWidth;f.classList.add('shake')}

/* ---------- moves ---------- */
function snap(){S.hist.push({tab:S.tab.map(function(p){return p.map(function(c){return [c,c.up]})}),stock:S.stock.slice(),waste:S.waste.slice(),found:S.found.map(function(f){return f.slice()}),gone:S.gone.slice(),score:S.score,moves:S.moves,passes:S.passes,wilds:S.wilds,bank:stats.bank});if(S.hist.length>500)S.hist.shift()}
function undo(){
  if(!S||S.over)return;
  if(!S.hist.length){
    if(S.prev){var pv=S.prev;S.prev=null;S=pv.s;TIME=pv.t;Object.keys(els).forEach(function(id){els[id].remove()});els={};try{if(typeof sel!=='undefined')sel=null}catch(e){}layout();render();toast('Back to your previous game');return}
    toast('Nothing to undo');return}
  if(S.ul==null)S.ul=5;
  if(S.ul<=0){modal('Out of undos','You\'ve used your 5 undos. Want 5 more?','',[{l:'+5 undos',p:true,f:function(){closeModal();S.ul=5;undo()}},{l:'No thanks',f:function(){closeModal()}}]);return}
  S.ul--;undo0();if(S.ul>0)toast(S.ul+' undo'+(S.ul===1?'':'s')+' left');else toast('Last undo used');
}
function undo0(){
  if(!S||S.over||cfg.mode==='iron')return;var h=S.hist.pop();if(!h){toast('Nothing to undo');return}
  S.tab=h.tab.map(function(p){return p.map(function(x){x[0].up=x[1];return x[0]})});S.stock=h.stock;S.waste=h.waste;S.found=h.found;S.gone=h.gone;S.score=h.score;S.moves=h.moves;S.passes=h.passes;S.wilds=h.wilds;
  if(cfg.mode==='vegas')stats.bank=h.bank;sel=null;render();
}
function srcCards(src){
  if(src.t==='w')return S.waste.length?[S.waste[S.waste.length-1]]:[];
  if(src.t==='f')return S.found[src.i].length?[S.found[src.i].slice(-1)[0]]:[];
  return S.tab[src.i].slice(src.idx);
}
function takeSrc(src){var cs=srcCards(src);if(src.t==='w')S.waste.pop();else if(src.t==='f')S.found[src.i].pop();else S.tab[src.i].splice(src.idx);return cs}
function legal(src,dst){
  var cs=srcCards(src);if(!cs.length)return false;
  if(dst.t==='f'){if(cs.length!==1)return false;if(src.t==='f')return false;return canFound(cs[0],S.found[dst.i],dst.i)}
  if(dst.t==='t'){if(src.t==='t'&&src.i===dst.i)return false;var p=S.tab[dst.i];return canStackT(cs[0],p[p.length-1])}
  return false;
}
function addScore(n){if(cfg.mode==='zen')return;S.score=Math.max(0,S.score+n)}
function doMove(src,dst){
  if(!legal(src,dst))return false;snap();
  var cs=takeSrc(src),fromT=src.t==='t'?S.tab[src.i]:null;
  if(dst.t==='f'){
    var c=cs[0];if(c.joker)S.gone.push(c);else S.found[dst.i].push(c);
    addScore(10);if(cfg.mode==='vegas'&&!c.joker){stats.bank+=5;pop('+$5',G.topX(G.nTop-4+dst.i),G.y0-4)}
  }else{
    S.tab[dst.i]=S.tab[dst.i].concat(cs);
    if(src.t==='w')addScore(5);if(src.t==='f'){addScore(-15);if(cfg.mode==='vegas')stats.bank-=5}
  }
  if(fromT&&fromT.length&&!fromT[fromT.length-1].up){fromT[fromT.length-1].up=true;addScore(5)}
  S.moves++;sel=null;render();checkEnd();return true;
}
function canRecycle(){return S.waste.length>0&&(S.maxPasses===0||S.passes<S.maxPasses)}
function drawStock(){try{window.__sfx&&window.__sfx.flick&&window.__sfx.flick()}catch(e){}
  if(!S||S.over)return;sel=null;
  if(S.stock.length){snap();for(var i=0;i<cfg.draw&&S.stock.length;i++){var c=S.stock.pop();c.up=true;S.waste.push(c)}S.moves++;render();checkEnd()}
  else if(canRecycle()){snap();S.stock=S.waste.reverse();S.stock.forEach(function(c){c.up=false});S.waste=[];S.passes++;if(cfg.draw===1)addScore(-100);else if(S.passes>=4)addScore(-20);S.moves++;render();checkEnd();
    toast(S.maxPasses?'Pass '+(S.passes+1)+' of '+S.maxPasses:'Stock recycled')}
  else{render();toast(S.waste.length?'No passes left':'Stock is empty')}
}
function useWild(){if(!S||S.over||S.wilds<=0)return;snap();S.wilds--;var w={id:'w'+(S.wc++),r:0,s:0,joker:true,up:true};S.byId[w.id]=w;S.waste.push(w);S.moves++;sel=null;render();toast('Wild card added to the waste pile')}

function autoDest(src){
  var cs=srcCards(src);if(!cs.length)return null;
  if(cs.length===1&&src.t!=='f')for(var f=0;f<4;f++)if(legal(src,{t:'f',i:f}))return {t:'f',i:f};
  var best=null,bs=-1;
  for(var i=0;i<S.tab.length;i++){var d={t:'t',i:i};if(!legal(src,d))continue;
    var sc=S.tab[i].length?2:(cs[0].r===13&&src.t==='t'&&src.idx===0?-1:1);
    if(src.t==='t'&&src.idx===0&&!S.tab[i].length)sc=-1;
    if(sc>bs){bs=sc;best=d}}
  return best;
}
function tapAt(src){
  if(!S||S.over)return;
  if(sel){
    var dst=src.t==='t'?{t:'t',i:src.i}:src.t==='f'?{t:'f',i:src.i}:null;
    var same=sel.t===src.t&&sel.i===src.i&&(sel.t!=='t'||sel.idx===src.idx);
    if(!same&&dst&&legal(sel,dst)){doMove(sel,dst);return}
    if(same){var d2=autoDest(sel);if(d2){doMove(sel,d2);return}sel=null;render();return}
  }
  var cs=srcCards(src);if(!cs.length){sel=null;render();return}
  if(src.t==='t'&&!runOk(S.tab[src.i],src.idx)){if(src.idx===S.tab[src.i].length-1&&!cs[0].up){flipTop(src.i)}else shake(cs[0].id);return}
  if(src.t==='f'){sel=src;render();return}
  var d=autoDest(src);
  if(d){doMove(src,d);return}
  sel=src;render();
}
function flipTop(i){var p=S.tab[i];if(!p.length||p[p.length-1].up)return;snap();p[p.length-1].up=true;addScore(5);S.moves++;render()}
function autoPlay(){
  if(!S||S.over||cfg.mode==='iron')return;var moved=false;
  function step(){
    if(S.over)return;
    var srcs=[{t:'w'}];S.tab.forEach(function(p,i){if(p.length)srcs.push({t:'t',i:i,idx:p.length-1})});
    for(var k=0;k<srcs.length;k++){var cs=srcCards(srcs[k]);if(!cs.length)continue;for(var f=0;f<4;f++)if(legal(srcs[k],{t:'f',i:f})){doMove(srcs[k],{t:'f',i:f});moved=true;autoTimer=setTimeout(step,90);return}}
    if(allOpen()&&S.stock.length===0&&!S.over){
      if(S.waste.length){/* nothing playable from waste */}
    }
    if(!moved)toast('Nothing to send up');
  }
  clearTimeout(autoTimer);step();
}
function hint(){
  if(!S||S.over||cfg.mode==='iron')return;var srcs=[{t:'w'}];
  S.tab.forEach(function(p,i){for(var j=0;j<p.length;j++)if(runOk(p,j))srcs.push({t:'t',i:i,idx:j})});
  var best=null,bs=-99;
  srcs.forEach(function(s){
    for(var f=0;f<4;f++)if(legal(s,{t:'f',i:f})){var sc=s.t==='w'?8:9;if(sc>bs){bs=sc;best=[s,{t:'f',i:f}]}}
    for(var i=0;i<S.tab.length;i++){var d={t:'t',i:i};if(!legal(s,d))continue;var sc2=1;
      if(s.t==='t'){var p=S.tab[s.i];if(s.idx>0&&!p[s.idx-1].up)sc2=7;else if(s.idx===0&&S.tab[i].length===0)sc2=-5;else if(s.idx===0)sc2=3;else sc2=0}
      if(s.t==='w')sc2=5;if(!S.tab[i].length&&sc2>0)sc2-=1;
      if(sc2>bs){bs=sc2;best=[s,d]}}
  });
  if(best&&bs>0){var a=srcCards(best[0])[0];glow(els[a.id]);var tgt=best[1].t==='f'?(S.found[best[1].i].slice(-1)[0]):(S.tab[best[1].i].slice(-1)[0]);glow(tgt?els[tgt.id]:$('s_'+(best[1].t==='f'?'f':'t')+best[1].i));return}
  for(var i2=0;i2<S.tab.length;i2++){var p2=S.tab[i2];if(p2.length&&!p2[p2.length-1].up){glow(els[p2[p2.length-1].id]);return}}
  if(S.stock.length||canRecycle()){glow($('s_stock'));if(S.stock.length)glow(els[S.stock[S.stock.length-1].id]);return}
  if(S.wilds>0){toast('Try a Wild card ★');return}
  toast('No useful moves — try Undo');
}
function glow(el){if(!el)return;el.classList.add('hint');setTimeout(function(){el.classList.remove('hint')},2600)}

/* ---------- win / modes ---------- */
function upTotal(){return S.found.reduce(function(a,f){return a+f.length},0)}
function scored(){var m=cfg.mode;return m==='classic'||m==='time'||m==='thoughtful'||m==='iron'}
function elapsedT(){return cfg.mode==='time'?300-TIME:cfg.mode==='blitz'?90-TIME:TIME}
function noMoves(){
  if(S.stock.length||canRecycle()||S.wilds>0)return false;
  var srcs=[{t:'w'}];S.tab.forEach(function(p,i){for(var j=0;j<p.length;j++)if(runOk(p,j))srcs.push({t:'t',i:i,idx:j})});
  for(var k=0;k<srcs.length;k++){if(!srcCards(srcs[k]).length)continue;
    for(var f=0;f<4;f++)if(legal(srcs[k],{t:'f',i:f}))return false;
    for(var i=0;i<S.tab.length;i++)if(legal(srcs[k],{t:'t',i:i})){if(srcs[k].t==='t'&&srcs[k].idx===0&&!S.tab[i].length)continue;return false}}
  return true;
}
function checkEnd(){
  if(!S||S.over)return;
  if(S.found.every(function(f){return f.length===13})){finishGame('win');return}
  if(S.limit&&!S.free&&S.moves>=S.limit){finishGame('limit');return}
  if(noMoves())finishGame('stuck');
}
function finishGame(kind){
  if(!S||S.over)return;S.over=true;S.won=kind==='win';S.kind=kind;clearTimeout(autoTimer);sel=null;
  var bonus=0;
  if(S.won&&scored()){bonus=Math.round(700000/Math.max(30,elapsedT()));S.score+=bonus}
  if(S.won&&cfg.mode==='blitz')S.bonus=300;
  render();if(S.won)confetti();
  var gid=S.gid;setTimeout(function(){if(S&&S.gid===gid)showResult(bonus,kind)},S.won?800:450);
}
function giveUp(){if(!S||S.over)return;if(cfg.mode==='zen'){toast('Zen never ends — start a new deal anytime');return}finishGame('quit')}
function commit(){
  if(!S||S.counted||cfg.mode==='zen')return;S.counted=true;var m=cfg.mode,el=Math.round(elapsedT());
  stats.played++;
  if(S.won){stats.wins++;stats.streak++;if(scored()&&S.score>stats.best)stats.best=S.score;if(m!=='blitz'&&(!stats.bestTime||el<stats.bestTime))stats.bestTime=el;if(!stats.bestMoves||S.moves<stats.bestMoves)stats.bestMoves=S.moves}
  else stats.streak=0;
  if(m==='blitz'){var sc=upTotal()*10+(S.bonus||0);if(sc>stats.bestBlitz)stats.bestBlitz=sc}
  if(m==='daily')stats.daily[todayStr()]={won:S.won,moves:S.moves,time:el};
  if(m==='gauntlet'){SES.total+=S.moves;if(S.won&&SES.deal===5&&(!stats.gaunt||SES.total<stats.gaunt))stats.gaunt=SES.total}
  save();
}
function newRun(){commit();closeModal();SES={deal:1,total:0};applyLevel();deal(newSeed())}
function showResult(bonus,kind){
  var m=cfg.mode,btns=[],won=S.won,el=elapsedT(),t,sub,big,money=(stats.bank<0?'-':'')+'$'+Math.abs(stats.bank);
  var leave=function(fn){return function(){commit();fn()}};
  t=won?'You won! 🏆':kind==='stuck'?'No moves left':kind==='limit'?'Out of moves':kind==='time'?'Time\'s up ⏱️':'Game over';
  if(m==='vegas'){big=money;sub='Bankroll after this deal · '+S.moves+' moves · '+fmt(el)}
  else if(m==='zen'){big=S.moves+' moves';sub=fmt(el)}
  else if(m==='blitz'){var sc=upTotal()*10+(S.bonus||0);big=sc+' pts';sub=upTotal()+' cards sent home'+(S.bonus?' + 300 bonus':'')+(stats.bestBlitz?'<br>Best '+Math.max(stats.bestBlitz,sc):'')}
  else if(m==='gauntlet'){big=won?(SES.deal<5?'Deal '+SES.deal+' done':'All 5 done!'):'Deal '+SES.deal+'/5';sub=won&&SES.deal===5?(SES.total+S.moves)+' moves in total'+(stats.gaunt?'<br>Best '+Math.min(stats.gaunt,SES.total+S.moves):''):S.moves+' moves this deal'}
  else if(m==='limit'){big=won?S.moves+' moves':upTotal()+'/52';sub=won?fmt(el):'Limit is '+S.limit+' moves'}
  else{big=S.score+' pts';sub=(bonus?'Time bonus +'+bonus+' · ':'')+S.moves+' moves · '+fmt(el)+(stats.best?'<br>Best score '+stats.best:'')}
  if(m==='gauntlet'&&won&&SES.deal<5)btns.push({l:'Next deal →',p:true,f:function(){commit();closeModal();SES.total+=S.moves;S.counted=true;SES.deal++;applyLevel();deal(newSeed());toast('Deal '+SES.deal+'/5 · draw '+cfg.draw+(cfg.passes?' · '+cfg.passes+' pass'+(cfg.passes>1?'es':''):' · unlimited passes'))}});
  else if(m==='daily')btns.push({l:'📋 Copy result',p:true,f:function(){commit();var tx='♠ Klondike Daily '+todayStr()+'\n'+(won?'Solved in '+S.moves+' moves · '+fmt(el)+' 🏆':'Not solved');
    try{navigator.clipboard.writeText(tx).then(function(){toast('Copied!')},function(){toast(tx)})}catch(e){toast(tx)}}});
  else btns.push({l:m==='gauntlet'?'New gauntlet':'New deal',p:true,f:newRun});
  if(!won&&kind==='stuck'&&m!=='iron'&&S.hist.length)btns.push({l:'↶ Undo last move',f:function(){closeModal();S.over=false;undo();render();checkEnd()}});
  if(!won&&(kind==='time'||kind==='limit')&&m!=='blitz')btns.push({l:'Keep playing (free play)',f:function(){closeModal();S.over=false;S.free=true;S.counted=true;render()}});
  if(m!=='vegas'&&m!=='gauntlet'&&m!=='iron')btns.push({l:'Replay this deal',f:leave(function(){closeModal();deal(S.seed)})});
  btns.push({l:'Menu',f:leave(function(){closeModal();openMenu()})});
  modal(t,sub,big,btns);
}
function modal(t,sub,big,btns){
  var m=$('modal');m.innerHTML='<div class="box"><h2>'+t+'</h2><div class="sub">'+(sub||'')+'</div>'+(big?'<div class="big">'+big+'</div>':'')+'<div class="mbtns"></div></div>';
  var box=m.querySelector('.mbtns');btns.forEach(function(b){var e=document.createElement('button');e.textContent=b.l;if(b.p)e.className='pri';e.onclick=b.f;box.appendChild(e)});
  m.classList.add('on');modalOpen=true;
}
function closeModal(){$('modal').classList.remove('on');modalOpen=false}
function applyLevel(){if(cfg.mode==='gauntlet'){var L=GL[SES.deal-1];cfg.draw=L[0];cfg.passes=L[1]}}
function startGame(){
  fresh=false;closePicker();
  closeMenu();closeModal();cfg=Object.assign({},ST);var m=cfg.mode;
  if(PRE[m]){Object.assign(cfg,PRE[m]);cfg.mode=m='classic'}
  if(m==='daily'){cfg.board='classic';cfg.draw=3;cfg.passes=0;cfg.jokers=0;cfg.wilds=0;cfg.anyEmpty=false}
  if(m==='gauntlet'){cfg.board='classic';cfg.jokers=0;cfg.wilds=0;cfg.anyEmpty=false}
  if(m==='iron'){cfg.draw=3;cfg.passes=3;cfg.wilds=0}
  cfg.upAll=m==='thoughtful';
  document.body.classList.toggle('four',!!cfg.four);
  SES={deal:1,total:0};applyLevel();
  deal(m==='daily'?hash('kl'+todayStr()):newSeed());save();
}

/* ---------- menu ---------- */
function preview(k){
  var b=BOARDS[k],n=b.counts.length,mx=Math.max.apply(null,b.counts),rs='',W=n*42,H=(mx-1)*9+56;
  b.counts.forEach(function(c,i){for(var j=0;j<c;j++)rs+='<rect x="'+(i*42)+'" y="'+(j*9)+'" width="38" height="54" rx="5" fill="'+(j===c-1||b.up?'#fff':'#e06c7c')+'" stroke="#07213a" stroke-width="2"/>'});
  return '<svg viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="xMidYMid meet">'+rs+'</svg>';
}
function chipsHtml(){return CATS.map(function(c){var n=Object.keys(BOARDS).filter(function(k){return BOARDS[k].cat===c}).length;return '<button data-cat="'+c+'" class="'+(bcat===c?'sel':'')+'">'+c+' <small>'+n+'</small></button>'}).join('')}
function gridHtml(){return Object.keys(BOARDS).filter(function(k){return BOARDS[k].cat===bcat}).map(function(k){var b=BOARDS[k],n=b.counts.reduce(function(a,c){return a+c},0);
    return '<button class="bd2 '+(ST.board===k?'sel':'')+'" data-board="'+k+'">'+preview(k)+'<b>'+b.name+'</b><small>'+b.counts.length+' piles · '+n+' cards'+(b.hint?' · '+b.hint:'')+'</small></button>'}).join('')}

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
    if(/^Current/i.test(title)){s.h.remove();s.items.forEach(function(it){if(it.classList&&it.classList.contains('row'))it.classList.add('cur')});return}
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
function seg(k,label,hint,opts){
  return '<div class="row"><div class="lab"><b>'+label+'</b><small>'+hint+'</small></div><div class="seg" data-k="'+k+'">'+
    opts.map(function(o){return '<button data-v="'+o[0]+'" class="'+(String(ST[k])===String(o[0])?'sel':'')+'">'+o[1]+'</button>'}).join('')+'</div></div>';
}
function openMenu(){
  menuOpen=true;var m=$('menu'),inGame=S&&!S.over;
  var h='<div class="mscroll"><div class="mwrap"><h1>♠ Klondike Solitaire</h1>'+(fresh?'<div class="prompt">⚙ Review your settings below — pick a mode, board and options — then tap <b>Deal</b> to play.</div>':'')+'<p class="tag">Build the four foundations from Ace to King. Tap a card to move it, or drag it where you want.</p>';
  if(S){h+='<h2>Current game</h2><div class="row"><div class="seg" style="width:100%">'+(inGame?'<button id="mResume" class="sel" style="flex:1">▶ Resume</button>':'')+(cfg.mode!=='vegas'&&cfg.mode!=='gauntlet'?'<button id="mRestart" style="flex:1">↺ Restart deal</button>':'')+(inGame&&cfg.mode!=='zen'?'<button id="mEnd" style="flex:1">🏳 Give up</button>':'')+'</div></div>'}
  h+='<h2>Game mode</h2>'+MODES.map(function(x){return '<button class="opt '+(ST.mode===x[0]?'sel':'')+'" data-mode="'+x[0]+'"><b>'+x[1]+(x[3]?'<em class="new">NEW</em>':'')+'</b><small>'+x[2]+'</small></button>'}).join('');
  var lk=(ST.mode==='daily'||ST.mode==='gauntlet')?'locked':'',lkr=(lk||ST.mode==='iron')?'locked':'';
  h+='<h2>Board · <span id="bName" style="text-transform:none;letter-spacing:0">'+BOARDS[ST.board].name+'</span></h2><div class="'+lk+'"><div class="chips" id="chips">'+chipsHtml()+'</div><div class="bscroll"><div class="bgrid" id="bgrid">'+gridHtml()+'</div></div><button class="rand" data-rand="1">🎲 Random board</button></div>';
  h+='<h2>Rules &amp; wild cards</h2><div class="'+lkr+'">'+
    seg('draw','Draw','Cards turned from the stock at a time',[[1,'1'],[3,'3']])+
    seg('passes','Stock passes','Times you can go through the stock (Vegas sets its own)',[[0,'∞'],[3,'3'],[1,'1']])+
    seg('anyEmpty','Empty columns','What may be placed in an empty column',[[false,'Kings'],[true,'Any']])+
    seg('jokers','Jokers','Wild cards shuffled into the deck',[[0,'0'],[1,'1'],[2,'2'],[4,'4']])+
    seg('wilds','Wild tokens','Add a wild card to the waste any time',[[0,'0'],[1,'1'],[2,'2'],[3,'3']])+'</div>';
  h+='<h2>Display</h2>'+seg('xray','X-ray','Faintly show face-down cards',[[false,'Off'],[true,'On']])+
    FXSEL('dealfx','Deal animation',FX.DEALS,FX.DEAL_LABELS)+
    FXSEL('winfx','Win animation',FX.WINS,FX.WIN_LABELS,1)+
    ''+seg('ask','Ask where to move','Press and hold a card to choose where it goes when it has several legal places',[[false,'Off'],[true,'On']])+seg('four','Four-color suits','Easier to tell ♦ and ♣ apart',[[false,'Off'],[true,'On']]);
  h+='<h2>Stats</h2><div class="stats"><div class="stat"><small>Games / wins</small><b>'+stats.played+' / '+stats.wins+'</b></div><div class="stat"><small>Win streak</small><b>'+stats.streak+'</b></div>'+
    '<div class="stat"><small>Best score</small><b>'+stats.best+'</b></div><div class="stat"><small>Fastest win</small><b>'+(stats.bestTime?fmt(stats.bestTime):'–')+'</b></div>'+
    '<div class="stat"><small>Fewest moves</small><b>'+(stats.bestMoves||'–')+'</b></div><div class="stat"><small>Blitz best</small><b>'+stats.bestBlitz+'</b></div><div class="stat"><small>Gauntlet best</small><b>'+(stats.gaunt?stats.gaunt+' moves':'–')+'</b></div><div class="stat"><small>Vegas bankroll</small><b>'+(stats.bank<0?'-':'')+'$'+Math.abs(stats.bank)+'</b></div></div>';
  h+='<details><summary>How to play</summary><p><b>Tap</b> a card to send it to the best spot (foundation first). Tap a card and then a column or foundation to choose where it goes. You can also <b>drag</b> a card or a run of cards.</p><p>Columns build down in alternating colors; foundations build up by suit from Ace. Tap the stock to turn cards; tap it again when empty to recycle the waste.</p><p><b>Jokers</b> and <b>wild tokens</b> are wild: anything stacks on them and they stack on anything. Tap a wild card to send it to a foundation to discard it.</p><p><b>Auto</b> sends every card that can go up to the foundations — it glows when the game is won in all but name.</p></details>';
  h+='<div class="links"><a class="xlink" href="#" data-go="hub">🏠 Home</a><a class="xlink" href="#" data-go="mahjong">🀄 Mahjong</a><a class="xlink" href="#" data-go="golf">⛳ Golf</a><a class="xlink" href="#" data-go="freecell">♣ FreeCell</a><a class="xlink" href="#" data-go="sudoku">▦ Sudoku</a></div>';
  h+='<div style="height:12px"></div></div></div><div class="startbar"><button class="pri" id="mStart">'+(S?'New game':'Deal ♠')+'</button></div>';
  m.innerHTML=h;ACC(m);m.classList.add('on');
}
function closeMenu(){$('menu').classList.remove('on');menuOpen=false}
$('menu').addEventListener('click',function(e){
  var t=e.target.closest('button');if(!t)return;
  if(t.id==='pvWin'){window.__fxw(FX,ST.winfx);return}
  if(t.id==='mStart'){startGame();return}
  if(t.id==='mResume'){closeMenu();return}
  if(t.id==='mRestart'){closeMenu();closeModal();deal(S.seed);return}
  if(t.id==='mEnd'){closeMenu();giveUp();return}
  if(t.dataset.mode){ST.mode=t.dataset.mode;save();var sc=$('menu').querySelector('.mscroll').scrollTop;openMenu();$('menu').querySelector('.mscroll').scrollTop=sc;return}
  if(t.dataset.cat){bcat=t.dataset.cat;$('chips').innerHTML=chipsHtml();$('bgrid').innerHTML=gridHtml();$('bgrid').parentNode.scrollTop=0;return}
  if(t.dataset.board){ST.board=t.dataset.board;save();[].forEach.call($('bgrid').children,function(b){b.classList.toggle('sel',b===t)});$('bName').textContent=BOARDS[ST.board].name;return}
  if(t.dataset.rand){var ks=Object.keys(BOARDS);ST.board=ks[Math.floor(Math.random()*ks.length)];bcat=BOARDS[ST.board].cat;save();$('chips').innerHTML=chipsHtml();$('bgrid').innerHTML=gridHtml();$('bName').textContent=BOARDS[ST.board].name;var se=$('bgrid').querySelector('.sel');if(se)$('bgrid').parentNode.scrollTop=Math.max(0,se.offsetTop-100);return}
  var sg=t.closest('.seg');
  if(sg&&sg.dataset.k){var v=t.dataset.v;ST[sg.dataset.k]=(v==='true'?true:v==='false'?false:(isNaN(+v)?v:+v));save();[].forEach.call(sg.children,function(b){b.classList.toggle('sel',b===t)})}
});

/* ---------- pointer: tap + drag ---------- */
var drag=null;
function srcOfEl(el){var id=el.dataset.id,l=loc[id];if(!l)return null;if(l.t==='s')return {t:'s'};if(l.t==='w')return l.i===S.waste.length-1?{t:'w'}:null;if(l.t==='f')return l.idx===S.found[l.i].length-1?{t:'f',i:l.i}:null;return {t:'t',i:l.i,idx:l.idx}}
function dstAt(x,y){
  if(y<G.y1-G.gap){var f=Math.floor((x-G.topX(G.nTop-4)+G.gap/2)/(G.w+G.gap));if(f>=0&&f<4)return {t:'f',i:f};return null}
  var c=Math.floor((x-G.colX(0)+G.gap/2)/(G.w+G.gap));if(c<0||c>=S.tab.length)return null;return {t:'t',i:c};
}

/* ---------- long-press: choose destination ---------- */
var lpT=null;
function lpName(c){return c.joker?'Wild':RK[c.r]+SUITS[c.s]}
function lpClose(){var b=document.getElementById('lpbox');if(b)b.classList.remove('on');modalOpen=false;sel=null;render()}
function lpOpen(src){
  var cs=srcCards(src);if(!cs.length)return;var opts=[],i;
  for(i=0;i<4;i++){var d={t:'f',i:i};if(legal(src,d))opts.push([d,'Foundation '+(i+1)])}
  for(i=0;i<S.tab.length;i++){var d2={t:'t',i:i};if(legal(src,d2)){var p=S.tab[i];opts.push([d2,p.length?'On '+lpName(p[p.length-1]):'Empty column '+(i+1)])}}
  if(!opts.length){toast('No legal place for that card');return}
  var b=document.getElementById('lpbox');if(!b){b=document.createElement('div');b.id='lpbox';document.body.appendChild(b)}
  b.innerHTML='<h4>Place '+lpName(cs[0])+(cs.length>1?' +'+(cs.length-1):'')+' where?</h4><div class="lpb"></div>';
  var w=b.querySelector('.lpb');
  opts.forEach(function(o){var bt=document.createElement('button');bt.textContent=o[1];bt.onclick=function(ev){ev.stopPropagation();lpClose();doMove(src,o[0])};w.appendChild(bt)});
  var x=document.createElement('button');x.className='x';x.textContent='Cancel';x.onclick=function(ev){ev.stopPropagation();lpClose()};w.appendChild(x);
  b.classList.add('on');modalOpen=true;
}
var tb=$('table');
tb.addEventListener('pointerdown',function(e){
  if(!S||S.over||menuOpen||modalOpen)return;
  var r=tb.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
  var el=e.target.closest('.card'),src=null;
  if(el)src=srcOfEl(el);
  drag={x0:x,y0:y,x:x,y:y,src:src,el:el,slot:e.target.closest('.slot'),moving:false,cards:[],id:e.pointerId};
  if(src&&src.t!=='s'){var cs=srcCards(src);if(cs.length&&(src.t!=='t'||runOk(S.tab[src.i],src.idx))){drag.cards=cs.map(function(c){var m=els[c.id].style.transform.match(/translate\(([-\d.]+)px, ?([-\d.]+)px\)/);return {c:c,el:els[c.id],ox:+m[1],oy:+m[2]}})}}
  try{tb.setPointerCapture(e.pointerId)}catch(err){}
  clearTimeout(lpT);if(ST.ask&&src&&src.t!=='s'){var dd=drag;lpT=setTimeout(function(){if(drag===dd&&!dd.moving){dd.lp=true;dd.cards.forEach(function(k){k.el.classList.remove('drag')});try{navigator.vibrate&&navigator.vibrate(15)}catch(z){}lpOpen(dd.src)}},450)}
});
tb.addEventListener('pointermove',function(e){
  if(!drag)return;var r=tb.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;drag.x=x;drag.y=y;
  if(drag.lp)return;if(!drag.moving&&Math.hypot(x-drag.x0,y-drag.y0)>8&&drag.cards.length){clearTimeout(lpT);drag.moving=true;drag.cards.forEach(function(d){d.el.classList.add('drag');d.el.style.zIndex=900+(+d.el.style.zIndex)})}
  if(drag.moving)drag.cards.forEach(function(d){d.el.style.transform='translate('+(d.ox+x-drag.x0)+'px,'+(d.oy+y-drag.y0)+'px)'});
});
function endDrag(e){
  clearTimeout(lpT);if(!drag)return;var d=drag;drag=null;if(d.lp)return;
  if(d.moving){d.cards.forEach(function(k){k.el.classList.remove('drag')});
    var ref=d.cards[0],cx=ref.ox+d.x-d.x0+G.w/2,cy=ref.oy+d.y-d.y0+G.h*.4,dst=dstAt(cx,cy);
    if(dst&&legal(d.src,dst)){doMove(d.src,dst)}else{if(dst)shake(ref.c.id);sel=null;render()}
    return}
  if(e.type==='pointercancel')return;
  if(d.src){if(d.src.t==='s')drawStock();else tapAt(d.src);return}
  if(d.el){var l=loc[d.el.dataset.id];if(l&&l.t==='w'&&sel){sel=null;render()}else if(l&&l.t==='t'){tapAt({t:'t',i:l.i,idx:l.idx})}return}
  if(d.slot){var id=d.slot.dataset.slot;if(id==='stock')drawStock();else if(id[0]==='f'&&sel)tapAt({t:'f',i:+id.slice(1)});else if(id[0]==='t'&&sel)tapAt({t:'t',i:+id.slice(1)});else if(id[0]==='t'||id[0]==='f'){sel=null;render()}return}
  if(sel){sel=null;render()}
}
tb.addEventListener('pointerup',endDrag);tb.addEventListener('pointercancel',endDrag);

$('bUndo').onclick=undo;$('bHint').onclick=hint;$('bAuto').onclick=autoPlay;$('bWild').onclick=useWild;$('bMenu').onclick=openMenu;
window.addEventListener('resize',function(){layout();render()});
window.addEventListener('orientationchange',function(){setTimeout(function(){layout();render()},250)});
if(window.ResizeObserver)new ResizeObserver(function(){layout();render()}).observe(tb);

var last=performance.now();
setInterval(function(){
  var n=performance.now(),dt=(n-last)/1000;last=n;
  if(!S||S.over||S.free||menuOpen||modalOpen||cfg.mode==='zen')return;
  if(cfg.mode==='time'||cfg.mode==='blitz'){TIME-=dt;if(TIME<=0){TIME=0;finishGame('time');return}}else TIME+=dt;
  hud();
},250);


/* ---------- in-game board switcher ---------- */
var LOCKED_MODES=['daily','gauntlet','vegas'],pickerOpen=false;
function boardLocked(){return !S||LOCKED_MODES.indexOf(cfg.mode)>=0}
function updBar(){var bb=$('boardbar');if(!bb)return;var show=!boardLocked();bb.style.display=show?'flex':'none';if(show)$('bbPick').textContent='⇄ '+BOARDS[cfg.board].name+' · change board'}
function openPicker(){
  if(boardLocked())return;pickerOpen=true;modalOpen=true;bcat=BOARDS[cfg.board].cat;
  var p=$('picker');
  p.innerHTML='<div class="mscroll"><div class="mwrap"><h1>⇄ Switch board</h1><p class="tag">Pick a board for a fresh deal, or roll the dice.</p><div class="chips" id="pchips">'+chipsHtml()+'</div><div class="bscroll" style="max-height:none"><div class="bgrid" id="pgrid">'+gridHtml()+'</div></div></div></div><div class="startbar"><button class="pri" id="pRand">🎲 Random board</button><button id="pClose">Cancel</button></div>';
  p.classList.add('on');
  var cur=p.querySelector('.bd2.sel');if(cur)setTimeout(function(){p.querySelector('.mscroll').scrollTop=Math.max(0,cur.offsetTop-120)},0);
}
function closePicker(){$('picker').classList.remove('on');pickerOpen=false;modalOpen=false}
function randomBoard(){var ks=Object.keys(BOARDS).filter(function(k){return k!==cfg.board});return ks[Math.floor(Math.random()*ks.length)]}
function switchBoard(key){
  if(boardLocked())return;closePicker();closeModal();
  ST.board=key;cfg.board=key;bcat=BOARDS[key].cat;save();deal(newSeed());toast('Board: '+BOARDS[key].name);
}
$('picker').addEventListener('click',function(e){
  var t=e.target.closest('button');if(!t)return;
  if(t.id==='pClose'){closePicker();return}
  if(t.id==='pRand'||t.dataset.rand){switchBoard(randomBoard());return}
  if(t.dataset.cat){bcat=t.dataset.cat;$('pchips').innerHTML=chipsHtml();$('pgrid').innerHTML=gridHtml();return}
  if(t.dataset.board)switchBoard(t.dataset.board);
});
$('bbPick').onclick=openPicker;
$('bbRand').onclick=function(){if(!boardLocked()&&!menuOpen&&!modalOpen)switchBoard(randomBoard())};
window.__dbg={BOARDS:BOARDS,deal:deal,setCfg:function(o){cfg=Object.assign({},ST,o)},get cfg(){return cfg},S:function(){return S},start:startGame,doMove:doMove,legal:legal,srcCards:srcCards,drawStock:drawStock,runOk:runOk,noMoves:noMoves};
window.__scoreInfo=function(){if(!S||!S.won||['zen','blitz','vegas','gauntlet','limit','time'].indexOf(cfg.mode)>=0)return null;return {ref:S,bucket:'Draw '+cfg.draw,metric:'time',low:1,value:Math.round(elapsedT()),par:cfg.draw==3?420:300}};
cfg=Object.assign({},ST);document.body.classList.toggle('four',!!cfg.four);
if(window.__AUTOPLAY){window.__AUTOPLAY=false;window.__rnd&&window.__rnd();startGame()}else openMenu();
})();
