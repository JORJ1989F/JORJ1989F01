(function(){
"use strict";
var $=function(id){return document.getElementById(id)};
var SUITS=['♠','♥','♦','♣'],RK=['★','A','2','3','4','5','6','7','8','9','10','J','Q','K'];
var P=1.06,CH=1.4;

/* ---------- boards ---------- */
function cols(lens,center){
  var maxLen=Math.max.apply(null,lens),out=[];
  for(var r=0;r<maxLen;r++)for(var c=0;c<lens.length;c++)if(r<lens[c])out.push({x:c*P,ry:r+(center?(maxLen-lens[c])/2:0)});
  return {slots:out,base:.5,max:.95};
}
function pyr(n){var out=[];for(var r=0;r<n;r++)for(var c=0;c<=r;c++)out.push({x:(c+(n-1-r)/2)*P,ry:r});return{slots:out,base:.74,max:1};}
function stairs(n){var out=[];for(var r=0;r<n;r++)for(var c=r;c<n;c++)out.push({x:c*P,ry:r});return{slots:out,base:.5,max:.95};}
var BOARDS={
  big:{cat:'Classic',name:'Big Cards',make:function(){return cols([6,6,6,6,6])}},
  classic:{cat:'Classic',name:'Classic',make:function(){return cols([5,5,5,5,5,5,5])}},
  mini:{cat:'Classic',name:'Mini',make:function(){return cols([4,4,4,4,4])}},
  pyramid:{cat:'Classic',name:'Pyramid',make:function(){return pyr(7)}},
  stairs:{cat:'Classic',name:'Staircase',make:function(){return stairs(7)}},
  hourglass:{cat:'Classic',name:'Hourglass',make:function(){return cols([7,5,3,1,3,5,7],true)}}
};

/* ---------- 100 generated boards ---------- */
function reg(key,name,cat,make){BOARDS[key]={name:name,cat:cat,make:make}}
function shapeSlots(C,R,f){var out=[];for(var r=0;r<R;r++)for(var c=0;c<C;c++)if(f(r,c,R,C))out.push({x:c*P,ry:r});return{slots:out,base:.5,max:.95}}
function colsPat(lens,al){var m=Math.max.apply(null,lens),out=[];for(var r=0;r<m;r++)for(var c=0;c<lens.length;c++)if(r<lens[c]){var o=al==='B'?m-lens[c]:al==='C'?(m-lens[c])/2:0;out.push({x:c*P,ry:r+o})}return{slots:out,base:.5,max:.95}}
function brickRows(counts,alt){var mx=Math.max.apply(null,counts),out=[];counts.forEach(function(n,r){var off=alt?(r%2?.5:0):(mx-n)/2;for(var c=0;c<n;c++)out.push({x:(c+off)*P,ry:r})});return{slots:out,base:.74,max:1}}
function twin(n,k){var out=[],off=0;for(var i=0;i<k;i++){for(var r=0;r<n;r++)for(var c=0;c<=r;c++)out.push({x:(off+c+(n-1-r)/2)*P,ry:r});off+=n+.3}return{slots:out,base:.74,max:1}}
function range(a,b){var o=[];for(var i=a;i<=b;i++)o.push(i);return o}
function up(n){return range(1,n)}function down(n){return range(1,n).reverse()}
(function(){
  [[3,5],[3,6],[3,7],[3,8],[4,4],[4,5],[4,6],[4,7],[4,8],[5,5],[5,7],[5,8],[6,4],[6,5],[6,6],[7,3],[7,4]].forEach(function(a){
    reg('grid'+a[0]+'x'+a[1],'Grid '+a[0]+'×'+a[1],'Grids',function(){return shapeSlots(a[0],a[1],function(){return true})})});
  [[5,5],[6,5],[7,5],[5,6],[6,6],[7,6],[6,7],[7,7]].forEach(function(a){
    reg('frame'+a[0]+'x'+a[1],'Frame '+a[0]+'×'+a[1],'Frames',function(){return shapeSlots(a[0],a[1],function(r,c,R,C){return r===0||c===0||r===R-1||c===C-1})})});
  [[5,5,2],[5,5,3],[7,7,3],[5,7,3],[7,5,3],[6,6,3]].forEach(function(a){
    reg('dia'+a.join('_'),'Diamond '+a[0]+'×'+a[1]+(a[2]===3&&a[0]===5&&a[1]===5?' wide':''),'Shapes',function(){return shapeSlots(a[0],a[1],function(r,c,R,C){return Math.abs(r-(R-1)/2)+Math.abs(c-(C-1)/2)<=a[2]})})});
  [[5,5,0],[5,5,1],[7,7,0],[7,7,1],[6,6,.5],[7,5,1],[5,7,1]].forEach(function(a){
    reg('plus'+a.join('_'),'Plus '+a[0]+'×'+a[1]+(a[2]?' fat':' thin'),'Shapes',function(){return shapeSlots(a[0],a[1],function(r,c,R,C){return Math.abs(r-(R-1)/2)<=a[2]||Math.abs(c-(C-1)/2)<=a[2]})})});
  [[5,0],[7,0],[7,1],[6,0],[6,1]].forEach(function(a){
    reg('x'+a[0]+'_'+a[1],'X '+a[0]+'×'+a[0]+(a[1]?' thick':''),'Shapes',function(){return shapeSlots(a[0],a[0],function(r,c,R){return Math.abs(r-c)<=a[1]||Math.abs(r+c-(R-1))<=a[1]})})});
  [[7,7,0],[7,7,1],[6,6,0],[5,7,0]].forEach(function(a){
    reg('chk'+a.join('_'),'Checker '+a[0]+'×'+a[1]+(a[2]?' B':' A'),'Shapes',function(){return shapeSlots(a[0],a[1],function(r,c){return (r+c)%2===a[2]})})});
  [5,6,7].forEach(function(n){
    reg('triL'+n,'Left Stairs '+n,'Shapes',function(){return shapeSlots(n,n,function(r,c){return c<=r})});
    reg('triI'+n,'Hanging Stairs '+n,'Shapes',function(){return shapeSlots(n,n,function(r,c,R){return c<=R-1-r})});
    reg('triR'+n,'Right Ramp '+n,'Shapes',function(){return shapeSlots(n,n,function(r,c,R){return c>=R-1-r})})});
  [['Mountain',[2,4,6,4,2],'B'],['Great Mountain',[3,5,7,5,3],'B'],['Diamond Columns',[1,3,5,7,5,3,1],'C'],['Slope',[7,6,5,4,3,2,1],'T'],
   ['Zigzag',[4,6,4,6,4],'C'],['Fence',[3,6,3,6,3,6,3],'B'],['Pillars',[2,5,2,5,2,5,2],'T'],['Teeth',[6,3,6,3,6,3],'T'],
   ['Valley',[5,4,3,4,5],'C'],['Gem',[1,2,3,4,3,2,1],'C'],['Ramp',[3,4,5,6,7],'B'],['Crown',[7,5,7,5,7],'T'],
   ['Long Ramp',[2,3,4,5,6,7],'C'],['Bridge',[4,4,6,6,4,4],'C'],['Castle',[5,7,5,7,5],'B'],['Canyon',[6,4,2,4,6],'C']].forEach(function(a,i){
    reg('col'+i,a[0],'Columns',function(){return colsPat(a[1],a[2])})});
  [4,5,6].forEach(function(n){reg('bpyr'+n,'Pyramid '+n,'Pyramids',function(){return brickRows(up(n))})});
  [4,5,6,7].forEach(function(n){reg('binv'+n,'Inverted '+n,'Pyramids',function(){return brickRows(down(n))})});
  [3,4,5,6].forEach(function(k){reg('bdia'+k,'Brick Diamond '+k,'Pyramids',function(){return brickRows(up(k).concat(down(k-1)))})});
  [3,4,5].forEach(function(k){reg('bhg'+k,'Brick Hourglass '+k,'Pyramids',function(){return brickRows(down(k).concat(up(k).slice(1)))})});
  [[3,4,5,6,7],[7,6,5,4,3],[4,5,6,7],[7,6,5,4],[5,6,7]].forEach(function(a,i){reg('trap'+i,'Trapezoid '+a[0]+'-'+a[a.length-1],'Pyramids',function(){return brickRows(a)})});
  [[4,5],[5,5],[6,4],[6,5],[5,6],[6,6],[4,7],[5,7]].forEach(function(a){
    reg('brk'+a[0]+'x'+a[1],'Brick Wall '+a[0]+'×'+a[1],'Pyramids',function(){var cs=[];for(var i=0;i<a[1];i++)cs.push(a[0]);return brickRows(cs,true)})});
  reg('twin3','Twin Peaks','Pyramids',function(){return twin(3,2)});
})();
function buildBoard(key){
  var b=BOARDS[key].make(),sl=b.slots.map(function(s){return {x:s.x,ry:s.ry,cov:[]}});
  for(var i=0;i<sl.length;i++)for(var j=i+1;j<sl.length;j++)
    if(Math.abs(sl[j].x-sl[i].x)<.95&&Math.abs(sl[j].ry-sl[i].ry)*b.base<CH-.05)sl[i].cov.push(j);
  var mx=0,mr=0;sl.forEach(function(s){mx=Math.max(mx,s.x);mr=Math.max(mr,s.ry)});
  return {slots:sl,base:b.base,max:b.max,bw:mx+1,maxRy:mr||1};
}

/* ---------- persistence (light convenience only) ---------- */
var ST={dealfx:'random',winfx:'random',mode:'classic',board:'big',wrap:true,jokers:0,wildRank:0,wilds:0,redeals:0,hidden:false,hl:false,four:false,puzzle:1,deal5:0,unlock:0,showmv:false};
var stats={played:0,wins:0,best:{},bestArcade:0,bestTime:0,bestNine:null,daily:{},bestSudden:0,bestSpeed:{},puz:{}};
try{var a=JSON.parse(localStorage.getItem('golf.st')||'null');if(window.__ADV&&window.__ADV.g==='golf')a=Object.assign({},a||{},window.__ADV.st);if(a)for(var k in a)if(k in ST)ST[k]=a[k];
    var b=JSON.parse(localStorage.getItem('golf.stats')||'null');if(b)for(var k2 in b)stats[k2]=b[k2];}catch(e){}
window.__TOURB=function(){return Object.keys(BOARDS).map(function(k){return [k,BOARDS[k].name,BOARDS[k].cat]})};
if(!BOARDS[ST.board])ST.board='big';
function save(){if(window.__ADV&&window.__ADV.g==='golf')return;try{localStorage.setItem('golf.st',JSON.stringify(ST));localStorage.setItem('golf.stats',JSON.stringify(stats))}catch(e){}}
try{if(!localStorage.getItem('golf.hldef')){ST.hl=false;localStorage.setItem('golf.hldef','1')}}catch(e){}
try{if(!localStorage.getItem('golf.wrapdef')){ST.wrap=true;localStorage.setItem('golf.wrapdef','1')}}catch(e){}

/* ---------- rng ---------- */
function rng(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function hash(s){var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function newSeed(){return Math.floor(Math.random()*1e9)}
function todayStr(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}

/* ---------- state ---------- */
var cfg=Object.assign({},ST),S=null,G=null,els={},SES={hole:1,holes:[]},TM={left:0,running:false,score:0};
var menuOpen=false,modalOpen=false,pickerOpen=false,TIME=0;
var BS_OK={classic:1,arcade:1,time:1,zen:1,speed:1,nine:1,sudden:1};
function paused(){return menuOpen||modalOpen||pickerOpen}

function isWild(c){return c.joker||(cfg.wildRank&&c.r===cfg.wildRank)}
function canPlay(c,t){if(!t)return false;if(isWild(c)||isWild(t))return true;var d=Math.abs(c.r-t.r);return d===1||(cfg.wrap&&d===12)}
function remaining(){return S.slots.filter(function(s){return !s.removed}).length}
function free(i){var s=S.slots[i];return !s.removed&&s.cov.every(function(j){return S.slots[j].removed})}
function top(){return S.waste[S.waste.length-1]}
function recyclable(){var t=top();return S.waste.filter(function(c){return c.so&&c!==t})}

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
  Object.keys(els).forEach(function(id){els[id].remove()});els={};
  var bd=buildBoard(cfg.board),r=rng(seed),deck=[],id=0;
  for(var s=0;s<4;s++)for(var rk=1;rk<=13;rk++)deck.push({id:'c'+id++,r:rk,s:s,joker:false,so:true});
  for(var j=0;j<cfg.jokers;j++)deck.push({id:'j'+j,r:0,s:0,joker:true,so:true});
  for(var i=deck.length-1;i>0;i--){var k=Math.floor(r()*(i+1)),t=deck[i];deck[i]=deck[k];deck[k]=t}
  var byId={};deck.forEach(function(c){byId[c.id]=c});
  var slots=bd.slots.map(function(sl,i){return {x:sl.x,ry:sl.ry,cov:sl.cov,card:deck[i],removed:false}});
  var stock=deck.slice(slots.length),first=stock.pop();
  TIME=0;
  S={seed:seed,slots:slots,stock:stock,waste:[first],hist:[],score:0,streak:0,maxStreak:0,redeals:cfg.redeals,wilds:cfg.wilds,deal5:cfg.deal5||0,unlocked:0,moves:0,
     over:false,committed:false,result:null,byId:byId,wc:0,bw:bd.bw,maxRy:bd.maxRy,base:bd.base,maxD:bd.max,dealAnim:true};
  layout();render();
  FX.finish(els,2400);
}

/* ---------- layout ---------- */
function layout(){
  if(!S)return;
  var t=$('table'),tw=t.clientWidth,th=t.clientHeight;if(!tw||!th)return;
  var pad=8,gap=12,btnW=(cfg.deal5>0||cfg.showmv)?156:116,g2=10,availW=tw-2*pad;
  var w=Math.min(availW/S.bw,96);
  w=Math.min(w,(th-pad*2-gap)/(S.maxRy*S.base+CH+1.25*CH));
  var pw=Math.min(1.25*w,(availW-btnW-2*g2)/2),ph=pw*CH,pilesY=th-pad-ph,boardAvail=pilesY-gap-pad;
  var dy=(boardAvail/w-CH)/S.maxRy;dy=Math.max(S.base,Math.min(S.maxD,dy));
  var bh=(S.maxRy*dy+CH)*w,by=pad+Math.max(0,(boardAvail-bh)/2),bx=(tw-S.bw*w)/2;
  var tot=2*pw+2*g2+btnW,x0=(tw-tot)/2;
  G={w:w,dy:dy,bx:bx,by:by,pw:pw,ph:ph,s:pw/w,sx:x0,wx:x0+pw+g2,py:pilesY,bx2:x0+2*pw+2*g2};
  place($('stockSlot'),G.sx,G.py,pw,ph);place($('wasteSlot'),G.wx,G.py,pw,ph);
  var c=$('ctl');c.style.left=G.bx2+'px';var ch=Math.max(ph,94);c.style.top=Math.max(0,Math.min(G.py,th-ch-4))+'px';c.style.width=btnW+'px';c.style.height=ch+'px';c.style.setProperty('--nc',(cfg.deal5>0||cfg.showmv)?4:3);
  var u=$('unl');u.style.left=G.sx+'px';u.style.width=pw+'px';u.style.top=(G.py+ph-18)+'px';
  var b=$('stockBadge');b.style.left=(G.sx+pw-6)+'px';b.style.top=(G.py-8)+'px';b.style.transform='translateX(-100%)';
  Object.keys(els).forEach(function(id){sizeEl(els[id])});
}
function place(e,x,y,w,h){e.style.left=x+'px';e.style.top=y+'px';e.style.width=w+'px';e.style.height=h+'px'}
function sizeEl(e){e.style.width=G.w+'px';e.style.height=G.w*CH+'px';e.style.fontSize=G.w+'px'}

/* ---------- rendering ---------- */
function makeEl(c){
  var el=document.createElement('div');
  el.className='card down'+(c.joker?' joker':'')+(isWild(c)&&!c.joker?' wildr':'');el.dataset.id=c.id;
  var rk=c.joker?'★':RK[c.r],su=c.joker?'':SUITS[c.s];
  el.innerHTML='<div class="face s'+c.s+'"><div class="corner"><b>'+rk+'</b><i>'+su+'</i></div>'+
    (c.joker?'<div class="pip">★</div><div class="wl">WILD</div>':'<div class="pip">'+su+'</div>')+
    (isWild(c)&&!c.joker?'<div class="bd">★</div>':'')+'</div><div class="back"></div>';
  return el;
}
function tf(x,y,s){return 'translate('+x+'px,'+y+'px) scale('+s+')'}
function setCard(c,x,y,s,z,down,cls,delay){
  var el=els[c.id];
  if(!el){
    el=els[c.id]=makeEl(c);sizeEl(el);var T0=$('table'),st0=FX.start(el,x,y,G.sx,G.py,T0.clientWidth,T0.clientHeight,G.w);el.style.transform=tf(st0[0],st0[1],G.s);
    $('table').appendChild(el);void el.offsetWidth;
  }
  el.style.transitionDelay=delay?delay+'ms':'';
  el.style.transform=tf(x,y,s);el.style.zIndex=z;
  el.classList.toggle('down',down);
  el.classList.toggle('playable',cls==='p');el.classList.toggle('covered',cls==='c');
}
function render(){
  if(!S||!G)return;
  var seen={},n=0,pl=S.over?null:top();
  S.slots.forEach(function(sl,i){
    if(sl.removed)return;
    var f=free(i),down=cfg.hidden&&!f,cls=f?(cfg.hl&&!S.over&&canPlay(sl.card,pl)?'p':''):'c';
    setCard(sl.card,G.bx+sl.x*G.w,G.by+sl.ry*G.dy*G.w,1,10+i,down,cls,S.dealAnim?n*16:0);n++;seen[sl.card.id]=1;
  });
  S.stock.forEach(function(c,i){setCard(c,G.sx,G.py,G.s,1+i,true,'',0);seen[c.id]=1;els[c.id].classList.toggle('nosh',i<S.stock.length-1)});
  S.waste.forEach(function(c,i){setCard(c,G.wx,G.py,G.s,200+i,false,'',0);seen[c.id]=1;els[c.id].classList.toggle('nosh',i<S.waste.length-1)});
  Object.keys(els).forEach(function(id){if(!seen[id]){els[id].remove();delete els[id]}});
  S.dealAnim=false;
  var ss=$('stockSlot');
  ss.style.borderColor=S.stock.length?'transparent':'';ss.innerHTML=S.stock.length?'':(S.redeals>0&&recyclable().length?'<div style="text-align:center;font-size:26px">↻<div style="font-size:12px">×'+S.redeals+'</div></div>':'');
  $('stockBadge').textContent=S.stock.length?S.stock.length:(S.redeals>0?'↻'+S.redeals:'0');
  $('bUndo').disabled=(!S.hist.length&&!S.prev)||S.over;
  var bw=$('bWild');
  if(cfg.wilds>0){bw.innerHTML='<span>★</span>Wild'+'<em>'+(S.wilds>=50?'+1':S.wilds)+'</em>';bw.disabled=S.wilds<=0||S.over}
  else{bw.innerHTML='<span>↺</span>Redo';bw.disabled=cfg.mode==='time'}
  bw.dataset.mode=cfg.wilds>0?'wild':'redo';
  var b5=$('bD5');b5.style.display=cfg.deal5>0?'':'none';$('bMove').style.display=cfg.showmv?'':'none';$('bMove').disabled=S.over;
  if(cfg.deal5>0){b5.innerHTML='<span>🂠</span>Deal 5<em>'+S.deal5+'</em>';b5.disabled=S.deal5<=0||S.over||!S.stock.length}
  $('ctl').classList.toggle('six',cfg.deal5>0||!!cfg.showmv);
  var ul=$('unl');if(cfg.unlock>0&&!S.over){ul.style.display='block';var pr=S.streak%cfg.unlock;ul.textContent='🔓 '+pr+'/'+cfg.unlock+(S.unlocked?' · +'+S.unlocked:'')}else ul.style.display='none';
  hud();
}
function fmtT(t){var m=Math.floor(t/60),x=t-m*60;return m+':'+(x<10?'0':'')+x.toFixed(1)}
function hud(){
  if(!S)return;var left=remaining(),m=cfg.mode,c,P=par();
  if(m==='classic'||m==='zen')c=[['Board',BOARDS[cfg.board].name],['Left',left],['Stock',S.stock.length]];
  else if(m==='daily')c=[['Daily',todayStr().slice(5)],['Left',left],['Stock',S.stock.length]];
  else if(m==='nine'||m==='hopper'){var tot=SES.holes.reduce(function(a,b){return a+b},0),cp=SES.par+(S.committed?0:P);c=[['Hole',SES.hole+'/9'],['Left',left],['Total',tot+' · par '+cp]]}
  else if(m==='arcade')c=[['Score',S.score],['Left',left],['Streak','×'+Math.max(1,Math.min(S.streak,10))]];
  else if(m==='sudden')c=[['Hole',SES.hole],['Left',left],['Par',P]];
  else if(m==='speed'){var bs=stats.bestSpeed[cfg.board];c=[['Time',fmtT(TIME)],['Left',left],['Best',bs?fmtT(bs):'–']]}
  else if(m==='puzzle')c=[['Puzzle',ST.puzzle+'/10'],['Left',left],['Par',P]];
  else{var sec=Math.max(0,Math.ceil(TM.left/1000));c=[['Time',Math.floor(sec/60)+':'+('0'+sec%60).slice(-2)],['Left',left],['Score',TM.score+(S.over?0:S.slots.length-left)]]}
  $('hud').innerHTML=c.map(function(x,i){return '<div class="cell"><small>'+x[0]+'</small><b'+(m==='time'&&i===0&&TM.left<15000?' class="warn"':'')+(String(x[1]).length>8?' style="font-size:14px;line-height:1.5"':'')+'>'+x[1]+'</b></div>'}).join('');
  var bb=$('boardbar'),show=!!BS_OK[m];bb.style.display=show?'flex':'none';
  if(show)$('bbPick').textContent='⇄ '+BOARDS[cfg.board].name+' · change';
}
function toast(t){var e=$('toast');e.textContent=t;e.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(function(){e.classList.remove('on')},1600)}
function pop(txt){var d=document.createElement('div');d.className='pop';d.textContent=txt;d.style.left=(G.wx+G.pw/2-20)+'px';d.style.top=(G.py-6)+'px';$('table').appendChild(d);setTimeout(function(){d.remove()},950)}
function confetti(){window.__fxw(FX,cfg.winfx)}

/* ---------- moves ---------- */
function snap(){S.hist.push({rem:S.slots.map(function(s){return s.removed}),stock:S.stock.slice(),waste:S.waste.slice(),score:S.score,streak:S.streak,redeals:S.redeals,wilds:S.wilds,deal5:S.deal5,unlocked:S.unlocked,moves:S.moves});if(S.hist.length>600)S.hist.shift()}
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
  if(!S||S.over)return;var h=S.hist.pop();if(!h){toast('Nothing to undo');return}
  S.slots.forEach(function(s,i){s.removed=h.rem[i]});S.stock=h.stock;S.waste=h.waste;S.score=h.score;S.streak=h.streak;S.redeals=h.redeals;S.wilds=h.wilds;S.deal5=h.deal5;S.unlocked=h.unlocked;S.moves=h.moves;render();
}
function shake(id){var el=els[id];if(!el)return;var f=el.querySelector('.face');f.classList.remove('shake');void f.offsetWidth;f.classList.add('shake')}
function tapCard(id){
  if(!S||S.over||menuOpen||modalOpen)return;var c=S.byId[id];if(!c)return;
  if(S.stock.indexOf(c)>=0){drawStock();return}
  var i=-1;S.slots.forEach(function(s,k){if(s.card===c&&!s.removed)i=k});
  if(i<0)return;
  if(!free(i)||!canPlay(c,top())){shake(id);return}
  snap();S.slots[i].removed=true;S.waste.push(c);S.moves++;S.streak++;S.maxStreak=Math.max(S.maxStreak,S.streak);
  if(cfg.mode==='arcade'){var m=Math.min(S.streak,10),p=10*m;S.score+=p;pop('+'+p+(m>1?' ×'+m:''))}
  if(cfg.unlock>0&&S.streak%cfg.unlock===0){
    var rr=rng(S.seed*31+S.moves*7+S.unlocked),bc={id:'b'+S.unlocked+'_'+S.moves,r:1+Math.floor(rr()*13),s:Math.floor(rr()*4),joker:false,so:true};
    S.unlocked++;S.byId[bc.id]=bc;S.stock.push(bc);toast('🔓 Streak! Bonus card unlocked');pop('+1 card');
  }
  render();checkEnd();
}
function drawStock(){try{window.__sfx&&window.__sfx.flick&&window.__sfx.flick()}catch(e){}
  if(!S||S.over||menuOpen||modalOpen)return;
  if(S.stock.length){snap();S.waste.push(S.stock.pop());S.streak=0;S.moves++;render();checkEnd()}
  else if(S.redeals>0&&recyclable().length){
    snap();var t=top(),rc=recyclable().reverse();S.waste=[t];S.stock=rc;S.redeals--;S.streak=0;toast('Redeal!');render();
  }else toast('Stock is empty');
}
function openD5(){
  if(!S||S.over||menuOpen||modalOpen||S.deal5<=0||!S.stock.length)return;
  var k=Math.min(5,S.stock.length),cs=[];for(var i=0;i<k;i++)cs.push(S.stock[S.stock.length-1-i]);
  var t=$('table'),w=Math.min(78,(t.clientWidth-40-8*(k-1))/k),h=w*CH,d=$('d5'),tp=top();
  d.innerHTML='<h2>Deal 5 · pick one</h2><p>Tap a card to play it on the pile.<br>The other '+(k-1)+' go to the bottom of the stock.</p><div class="row" id="d5row"></div><button id="d5x">Cancel</button>';
  var row=d.querySelector('#d5row');
  cs.forEach(function(c){var wr=document.createElement('div');wr.className='cw'+(canPlay(c,tp)?' canp':'');wr.style.width=w+'px';wr.style.height=h+'px';
    var el=makeEl(c);el.classList.remove('down');el.style.fontSize=w+'px';el.style.width=w+'px';el.style.height=h+'px';wr.appendChild(el);
    wr.onclick=function(){pickD5(cs,c)};row.appendChild(wr)});
  d.classList.add('on');modalOpen=true;
}
function closeD5(){$('d5').classList.remove('on');modalOpen=false}
function pickD5(cs,c){
  closeD5();snap();
  cs.forEach(function(){S.stock.pop()});
  var rest=cs.filter(function(x){return x!==c});S.stock=rest.reverse().concat(S.stock);
  S.waste.push(c);S.deal5--;S.moves++;S.streak=0;render();checkEnd();
}
$('bD5').onclick=openD5;
$('d5').addEventListener('click',function(e){if(e.target.id==='d5x')closeD5()});
function useWild(){
  if(!S||S.over||S.wilds<=0)return;snap();if(S.wilds<50)S.wilds--;
  var w={id:'w'+(S.wc++)+'_'+S.moves,r:0,s:0,joker:true};S.byId[w.id]=w;S.waste.push(w);S.moves++;S.streak=0;render();
}
function showMoves(){
  if(!S||S.over)return;var t=top(),n=0;
  S.slots.forEach(function(s,i){if(free(i)&&canPlay(s.card,t)){var el=els[s.card.id];if(el){n++;el.classList.add('hint');setTimeout(function(){el.classList.remove('hint')},2600)}}});
  if(!n){if(S.stock.length){var e2=els[S.stock[S.stock.length-1].id];if(e2){e2.classList.add('hint');setTimeout(function(){e2.classList.remove('hint')},2600)}toast('No plays — draw from the stock')}else toast('No moves left')}
  else toast(n+' possible move'+(n===1?'':'s'));
}
function hint(){
  if(!S||S.over)return;var t=top(),best=-1,bs=-9;
  S.slots.forEach(function(s,i){if(free(i)&&canPlay(s.card,t)){
    var sc=S.slots.filter(function(o,k){return !o.removed&&k!==i&&o.cov.indexOf(i)>=0&&o.cov.every(function(j){return j===i||S.slots[j].removed})}).length-(isWild(s.card)?.5:0);
    if(sc>bs){bs=sc;best=i}}});
  var el;
  if(best>=0)el=els[S.slots[best].card.id];
  else if(S.stock.length)el=els[S.stock[S.stock.length-1].id];
  else if(S.redeals>0&&recyclable().length){$('stockSlot').classList.add('hint');setTimeout(function(){$('stockSlot').classList.remove('hint')},2600);return}
  else if(S.wilds>0){toast('Try a Wild card ★');return}
  else{toast('No moves left');return}
  if(el){el.classList.add('hint');setTimeout(function(){el.classList.remove('hint')},2600)}
}
function isDead(){
  if(S.stock.length||S.wilds>0||(S.redeals>0&&recyclable().length))return false;
  var t=top();for(var i=0;i<S.slots.length;i++)if(free(i)&&canPlay(S.slots[i].card,t))return false;
  return true;
}
function checkEnd(){
  if(!S||S.over)return;
  if(remaining()===0){setTimeout(function(){if(S&&!S.over&&remaining()===0)finish()},350);return}
  if(isDead())setTimeout(function(){if(S&&!S.over&&remaining()>0&&isDead())finish()},450);
}

/* ---------- finishing / modes ---------- */
function par(){return Math.round(S.slots.length*.2)}
function pstars(left,P){return left===0?3:left<=Math.floor(P/2)?2:left<=P?1:0}
function finish(){
  if(!S||S.over)return;S.over=true;
  var left=remaining(),won=left===0;
  if(cfg.mode==='arcade'&&won)S.score+=500+50*S.stock.length;
  S.result={left:left,won:won,stockLeft:S.stock.length,time:TIME};
  render();
  if(won)confetti();
  if(cfg.mode==='time'){
    var cl=S.slots.length-left;TM.score+=cl+(won?10:0);
    toast(won?'Board cleared! +'+(cl+10):'Stuck! +'+cl);
    setTimeout(function(){if(TM.running)deal(newSeed())},1000);hud();return;
  }
  setTimeout(won?showResult:rescue,won?700:350);
}
function rescue(){
  if(!S||!S.result||S.result.won)return;
  function back(){closeModal();S.over=false;S.result=null;S.committed=false;S.rescues=(S.rescues||0)+1}
  modal('Out of moves 😮','No plays left. Want a lifeline and keep going?','',[
    {l:'★ Add a wild token',p:true,nc:true,f:function(){back();var w={id:'w'+(S.wc++)+'_'+S.moves,r:0,s:0,joker:true};S.byId[w.id]=w;S.waste.push(w);S.moves++;S.streak=0;render();toast('★ Wild card played')}},
    {l:'🂠 Deal 5 more cards',nc:true,f:function(){back();for(var i=0;i<5;i++){var rr=rng(S.seed*17+S.moves*5+i+(S.rescues||0)*101),bc={id:'r'+(S.rescues||0)+'_'+i+'_'+S.moves,r:1+Math.floor(rr()*13),s:Math.floor(rr()*4),joker:false,so:true};S.byId[bc.id]=bc;S.stock.push(bc)}render();toast('+5 cards added to the stock')}},
    {l:'No thanks — see result',nc:true,f:function(){closeModal();showResult()}}]);
}
function commit(){
  if(!S||S.committed||!S.result)return;S.committed=true;var r=S.result,m=cfg.mode;
  if(m==='zen')return;
  stats.played++;if(r.won)stats.wins++;
  if(m==='classic'||m==='daily'){var k=m==='daily'?'daily':cfg.board;if(stats.best[k]==null||r.left<stats.best[k])stats.best[k]=r.left}
  if(m==='daily'){var d=todayStr();if(stats.daily[d]==null||r.left<stats.daily[d])stats.daily[d]=r.left}
  if(m==='arcade'&&S.score>stats.bestArcade)stats.bestArcade=S.score;
  if(m==='nine'||m==='hopper'){SES.holes.push(r.left);SES.par+=par()}
  if(m==='speed'&&r.won){var b=stats.bestSpeed[cfg.board],t=Math.round(r.time*10)/10;if(!b||t<b)stats.bestSpeed[cfg.board]=t}
  if(m==='sudden'&&r.left<=par()&&SES.hole>stats.bestSudden)stats.bestSudden=SES.hole;
  if(m==='puzzle'){var st=pstars(r.left,par()),o=stats.puz[ST.puzzle]||0;if(st>o)stats.puz[ST.puzzle]=st}
  save();
}
function again(){closeModal();SES={hole:1,holes:[],boards:[],par:0};deal(newSeed())}
function showResult(){
  if(!S||!S.result)return;
  var r=S.result,m=cfg.mode,btns=[],title,sub,big,P=par();
  var undoBtn={l:'↶ Undo last move',nc:true,f:function(){closeModal();S.over=false;S.result=null;S.committed=false;undo();render()}};
  function bp(l,f){btns.push({l:l,p:true,f:f})}function bn(l,f){btns.push({l:l,f:f})}
  function menuBtn(){bn('Menu',function(){closeModal();openMenu()})}
  function boardBtn(){bn('⇄ Change board',function(){closeModal();openPicker()})}
  title=r.won?(r.stockLeft>=8?'Hole in one! ⛳':'Board cleared! ⛳'):'Stuck in the rough';
  var leftTxt=r.left+' card'+(r.left===1?'':'s')+' left on the board';
  if(m==='classic'||m==='daily'||m==='zen'){
    big=r.won?'0 strokes':r.left+' stroke'+(r.left>1?'s':'');
    sub=r.won?'Cleared with '+r.stockLeft+' stock card'+(r.stockLeft===1?'':'s')+' to spare':leftTxt;
    var best=stats.best[m==='daily'?'daily':cfg.board];
    if(m!=='zen'&&best!=null)sub+='<br>Best: '+Math.min(best,r.left)+' strokes';
    if(m==='daily')bp('📋 Copy result',function(){var tx='⛳ Golf Solitaire Daily '+todayStr()+'\n'+(r.won?'Cleared! 🏆':r.left+' strokes');
        try{navigator.clipboard.writeText(tx).then(function(){toast('Copied!')},function(){toast(tx)})}catch(e){toast(tx)}});
    else bp('New deal',again);
    if(!r.won)btns.push(undoBtn);
    if(m!=='daily'){bn('Replay this deal',function(){closeModal();deal(S.seed)});boardBtn()}
    menuBtn();
  }else if(m==='nine'||m==='hopper'){
    var h=SES.hole;big=r.left+' stroke'+(r.left===1?'':'s');sub='Hole '+h+' of 9 · par '+P+(m==='hopper'?'<br>'+BOARDS[cfg.board].name:'');
    if(h<9)bp('Next hole →',function(){closeModal();SES.hole++;m==='hopper'?hopperDeal():deal(newSeed())});
    else bp('See scorecard',function(){closeModal();scorecard()});
    if(!r.won)btns.push(undoBtn);
    if(m==='nine')boardBtn();
    menuBtn();
  }else if(m==='arcade'){
    big=S.score+' pts';sub=(r.won?'Cleared + '+(500+50*r.stockLeft)+' bonus':leftTxt)+'<br>Best streak ×'+S.maxStreak+' · High score '+Math.max(stats.bestArcade,S.score);
    bp('Play again',again);if(!r.won)btns.push(undoBtn);boardBtn();menuBtn();
  }else if(m==='sudden'){
    var ok=r.left<=P;
    if(ok){title='Hole '+SES.hole+' survived ✔';big=r.left+' left';sub='Par '+P+' · '+(r.won?'perfect clear!':'good enough')+'<br>Holes survived: '+SES.hole+' · best '+Math.max(stats.bestSudden,SES.hole);
      bp('Next hole →',function(){closeModal();SES.hole++;deal(newSeed())});}
    else{title='Eliminated! 💀';big='Hole '+SES.hole;sub='You left '+r.left+' cards — par was '+P+'<br>Holes survived: '+(SES.hole-1)+' · best '+stats.bestSudden;
      btns.push(undoBtn);bp('New run',again);}
    boardBtn();menuBtn();
  }else if(m==='speed'){
    if(r.won){title='Cleared in '+fmtT(r.time)+' ⚡';big=fmtT(r.time);sub='Best on '+BOARDS[cfg.board].name+': '+fmtT(Math.min(stats.bestSpeed[cfg.board]||r.time,r.time));bp('New deal',again)}
    else{big='';sub=leftTxt;btns.push(undoBtn);bp('Retry this deal',function(){closeModal();deal(S.seed)});bn('New deal',again)}
    if(r.won)bn('Replay this deal',function(){closeModal();deal(S.seed)});
    boardBtn();menuBtn();
  }else if(m==='puzzle'){
    var n=ST.puzzle,st=pstars(r.left,P);
    title=st?'Puzzle '+n+' complete!':'Puzzle '+n+': not yet';big='★'.repeat(st)+'☆'.repeat(3-st);
    sub=leftTxt+' · par '+P+'<br>3★ clear it · 2★ ≤ '+Math.floor(P/2)+' left · 1★ ≤ '+P+' left';
    if(st&&n<10)bp('Next puzzle →',function(){closeModal();ST.puzzle=n+1;save();startGame()});
    if(!r.won)btns.push(undoBtn);
    bn('Retry',function(){closeModal();deal(S.seed)});menuBtn();
  }
  modal(title,sub,big,btns);
}
function scorecard(){
  var h=SES.holes,tot=h.reduce(function(a,b){return a+b},0),pr=SES.par;
  var rows='';for(var i=0;i<9;i++)rows+='<tr><td>Hole '+(i+1)+(cfg.mode==='hopper'&&SES.boards[i]?' · '+BOARDS[SES.boards[i]].name:'')+'</td><td>'+h[i]+'</td></tr>';
  if(cfg.mode==='nine'&&(stats.bestNine==null||tot<stats.bestNine)){stats.bestNine=tot;save()}
  var d=tot-pr;
  modal('Round complete! 🏌️','Par '+pr+(cfg.mode==='nine'?' · Best round '+stats.bestNine:''),(tot)+' ('+(d>0?'+':'')+d+')',
    [{l:'New round',p:true,nc:true,f:function(){closeModal();startGame()}},{l:'Menu',nc:true,f:function(){closeModal();openMenu()}}],
    '<table class="sc">'+rows+'</table>');
}
function endTime(){
  TM.running=false;
  if(!S.over){S.over=true;TM.score+=S.slots.length-remaining()}
  S.committed=true;
  if(TM.score>stats.bestTime)stats.bestTime=TM.score;stats.played++;save();render();
  modal('Time\'s up! ⏱️','High score '+stats.bestTime,TM.score+' cards',
    [{l:'Play again',p:true,nc:true,f:function(){closeModal();startGame()}},{l:'Menu',nc:true,f:function(){closeModal();openMenu()}}]);
}
function modal(t,sub,big,btns,extra){
  var m=$('modal');m.innerHTML='<div class="box"><h2>'+t+'</h2><div class="sub">'+(sub||'')+'</div>'+(big?'<div class="big">'+big+'</div>':'')+(extra||'')+'<div class="mbtns"></div></div>';
  var box=m.querySelector('.mbtns');btns.forEach(function(b){var e=document.createElement('button');e.textContent=b.l;if(b.p)e.className='pri';e.onclick=function(){if(!b.nc)commit();b.f()};box.appendChild(e)});
  m.classList.add('on');modalOpen=true;
}
function closeModal(){$('modal').classList.remove('on');modalOpen=false}

/* ---------- in-game board picker ---------- */
function openPicker(){
  if(!S||!BS_OK[cfg.mode])return;pickerOpen=true;if(!bcat||true)bcat=BOARDS[cfg.board].cat;
  var p=$('picker');
  p.innerHTML='<div class="mscroll"><div class="mwrap"><h1>⇄ Switch board</h1><p class="tag">Pick a board for a fresh deal, or roll the dice.</p>'+
    '<div class="chips" id="pchips">'+chipsHtml(true)+'</div><div class="bscroll" style="max-height:none"><div class="bgrid" id="pgrid">'+gridHtml()+'</div></div></div></div>'+
    '<div class="startbar"><button class="pri" id="pRand">🎲 Random board</button><button id="pClose">Cancel</button></div>';
  p.classList.add('on');
  var cur=p.querySelector('.bd2.sel');if(cur)setTimeout(function(){p.querySelector('.mscroll').scrollTop=Math.max(0,cur.offsetTop-120)},0);
}
function closePicker(){$('picker').classList.remove('on');pickerOpen=false}
function randomBoard(){var ks=Object.keys(BOARDS).filter(function(k){return k!==cfg.board});return ks[Math.floor(Math.random()*ks.length)]}
function switchBoard(key){
  if(!S||!BS_OK[cfg.mode])return;closePicker();closeModal();
  ST.board=key;cfg.board=key;save();deal(newSeed());toast('Board: '+BOARDS[key].name);
}
$('picker').addEventListener('click',function(e){
  var t=e.target.closest('button');if(!t)return;
  if(t.id==='pClose'){closePicker();return}
  if(t.id==='pRand'||t.dataset.rand){switchBoard(randomBoard());return}
  if(t.dataset.cat){bcat=t.dataset.cat;$('pchips').innerHTML=chipsHtml(true);$('pgrid').innerHTML=gridHtml();return}
  if(t.dataset.board){switchBoard(t.dataset.board)}
});
$('bbPick').onclick=openPicker;
$('bbRand').onclick=function(){if(S&&BS_OK[cfg.mode]&&!paused())switchBoard(randomBoard())};

/* ---------- game start ---------- */
var PUZ=[{n:'Fairway',b:'big'},{n:'Pyramid Scheme',b:'pyramid'},{n:'Second Chance',b:'stairs',redeals:1},{n:'Around the Corner',b:'hourglass',wrap:true},
  {n:'Wild Frame',b:'frame6x6',wilds:1,deal5:1},{n:'Joker Diamond',b:'dia7_7_3',jokers:1},{n:'Blind Bricks',b:'brk5x5',hidden:true,redeals:1},
  {n:'Ace High',b:'col2',wildRank:1},{n:'Long Grid',b:'grid5x8',wrap:true,wilds:1,unlock:3},{n:'The Gauntlet',b:'bdia6',hidden:true,jokers:2,wilds:2,wrap:true}];
function puzDesc(p){var a=[BOARDS[p.b].name+' · '+buildBoard(p.b).slots.length+' cards'];if(p.wrap)a.push('wrap-around');if(p.jokers)a.push(p.jokers+' joker'+(p.jokers>1?'s':''));if(p.wildRank)a.push('Aces wild');if(p.wilds)a.push(p.wilds+' wild token'+(p.wilds>1?'s':''));if(p.redeals)a.push(p.redeals+' redeal');if(p.deal5)a.push(p.deal5+' Deal-5');if(p.unlock)a.push('streak unlock ×'+p.unlock);if(p.hidden)a.push('hidden cards');return a.join(' · ')}
function applyPuzzle(n){var p=PUZ[n-1];cfg.board=p.b;cfg.wrap=!!p.wrap;cfg.jokers=p.jokers||0;cfg.wildRank=p.wildRank||0;cfg.wilds=p.wilds||0;cfg.redeals=p.redeals||0;cfg.hidden=!!p.hidden;cfg.deal5=p.deal5||0;cfg.unlock=p.unlock||0}
function hopperDeal(){
  var ks=Object.keys(BOARDS),k;do{k=ks[Math.floor(Math.random()*ks.length)]}while(k===cfg.board&&ks.length>1);
  cfg.board=k;SES.boards[SES.hole-1]=k;deal(newSeed());toast('Hole '+SES.hole+': '+BOARDS[k].name);
}
function startGame(){
  fresh=false;
  closeMenu();closeModal();closePicker();
  cfg=Object.assign({},ST);var m=cfg.mode;
  if(PRE[m]){Object.assign(cfg,PRE[m]);cfg.mode=m='classic'}
  if(m==='daily'){cfg.board='classic';cfg.wrap=false;cfg.jokers=0;cfg.wildRank=0;cfg.wilds=0;cfg.redeals=0;cfg.hidden=false;cfg.deal5=0;cfg.unlock=0}
  document.body.classList.toggle('four',!!cfg.four);
  SES={hole:1,holes:[],boards:[],par:0};TM={left:180000,running:m==='time',score:0};TIME=0;
  if(m==='daily')deal(hash('golf'+todayStr()));
  else if(m==='puzzle'){applyPuzzle(ST.puzzle);deal(hash('golfpz'+ST.puzzle))}
  else if(m==='hopper')hopperDeal();
  else deal(newSeed());
  save();
}

/* ---------- menu ---------- */
var MODES=[['classic','Classic','Clear the board. Fewest cards left (strokes) wins.'],
  ['nine','Nine Holes','Nine deals in a row. Lowest total vs. par wins.'],
  ['arcade','Arcade','Chain plays for streak multipliers and bonus points.'],
  ['time','Time Attack','3 minutes. Clear as many cards as you can on fresh boards.'],
  ['daily','Daily Challenge','One shared classic deal for today. Same for everyone.'],
  ['zen','Zen','No score, no records. Unlimited undo and new deals.'],
  ['sudden','Sudden Death','Finish every hole with par or fewer cards left. One miss and you are out.'],
  ['speed','Speed Run','Clear the board as fast as you can. Best times kept per board.'],
  ['hopper','Board Hopper','Nine holes, a different random board on every hole.'],
  ['puzzle','Puzzle Pack','Ten hand-picked deals with twists. Earn up to 3 stars each.'],
  ['pure','Pure Golf','No wrap-around, no wilds, no jokers, no redeals. Just skill.'],
  ['clock','Round the Clock','Kings and Aces connect. A clean wrap-around game with no helpers.'],
  ['blind','Blind Golf','Covered cards stay face-down until you free them.'],
  ['party','Joker Party','Four jokers in the deck, each one wild.'],
  ['mulligan','Mulligan','Three redeals and three wild tokens to rescue a bad deal.']];
var PRE={pure:{wrap:false,jokers:0,wildRank:0,wilds:0,redeals:0,hidden:false,deal5:0,unlock:0},clock:{wrap:true,jokers:0,wildRank:0,wilds:0,redeals:0,deal5:0,unlock:0},blind:{hidden:true},party:{wrap:true,jokers:4},mulligan:{redeals:3,wilds:3,wrap:true}};
var PV={};
function preview(key){
  if(PV[key])return PV[key];
  var b=buildBoard(key),W=b.bw*40,H=(b.maxRy*b.base+CH)*40,rs='';
  b.slots.forEach(function(s){rs+='<rect x="'+s.x*40+'" y="'+s.ry*b.base*40+'" width="38" height="'+CH*40*.97+'" rx="5" fill="#fff" stroke="#0a3b24" stroke-width="2"/>'});
  return PV[key]='<svg viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="xMidYMid meet">'+rs+'</svg>';
}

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
var bcat=null,CATS=['Classic','Grids','Frames','Shapes','Columns','Pyramids'];
function chipsHtml(noRand){return CATS.map(function(c){var n=Object.keys(BOARDS).filter(function(k){return BOARDS[k].cat===c}).length;return '<button data-cat="'+c+'" class="'+(bcat===c?'sel':'')+'">'+c+' <small>'+n+'</small></button>'}).join('')+'<button data-rand="1">🎲 Random</button>'}
function gridHtml(){return Object.keys(BOARDS).filter(function(k){return BOARDS[k].cat===bcat}).map(function(k){var n=buildBoard(k).slots.length;
  return '<button class="bd2 '+(ST.board===k?'sel':'')+'" data-board="'+k+'">'+preview(k)+'<b>'+BOARDS[k].name+'</b><small>'+n+' cards</small></button>'}).join('')}
function openMenu(){
  menuOpen=true;var m=$('menu'),inGame=S&&!S.over;
  var h='<div class="mscroll"><div class="mwrap"><h1>⛳ Golf Solitaire</h1>'+(fresh?'<div class="prompt">⚙ Review your settings below — pick a mode, board and options — then tap <b>Deal</b> to play.</div>':'')+'<p class="tag">Play a card one rank higher or lower than the pile. Clear the board!</p>';
  if(S){h+='<h2>Current game</h2><div class="row" style="flex-wrap:wrap"><div class="seg" style="width:100%;flex-wrap:wrap">'+
    (inGame?'<button id="mResume" class="sel" style="flex:1">▶ Resume</button>':'')+
    (cfg.mode!=='time'?'<button id="mRestart" style="flex:1">↺ Restart deal</button>':'')+
    (inGame&&cfg.mode!=='time'?'<button id="mEnd" style="flex:1">🏳 End hole</button>':'')+
    (inGame&&BS_OK[cfg.mode]?'<button id="mBoard" style="flex:1">⇄ Board</button>':'')+'</div></div>'}
  h+='<h2>Game mode</h2>'+MODES.map(function(x){return '<button class="opt '+(ST.mode===x[0]?'sel':'')+'" data-mode="'+x[0]+'"><b>'+x[1]+'</b><small>'+x[2]+'</small></button>'}).join('');
  if(!bcat)bcat=BOARDS[ST.board].cat;
  var fixedB=ST.mode==='daily'||ST.mode==='puzzle'||ST.mode==='hopper',fixedR=ST.mode==='daily'||ST.mode==='puzzle';
  if(ST.mode==='puzzle'){h+='<h2>Puzzle</h2><div class="pgrid">'+PUZ.map(function(p,i){var st=stats.puz[i+1]||0;return '<button class="pz '+(ST.puzzle===i+1?'sel':'')+'" data-puz="'+(i+1)+'"><b>'+(i+1)+'</b><small>'+(st?'★'.repeat(st):'·')+'</small></button>'}).join('')+'</div><p class="tag" style="margin-top:8px"><b>'+PUZ[ST.puzzle-1].n+'</b> — '+puzDesc(PUZ[ST.puzzle-1])+'</p>'}
  h+='<h2>Board · <span id="bName" style="text-transform:none;letter-spacing:0">'+BOARDS[ST.board].name+'</span></h2><div class="'+(fixedB?'locked':'')+'"><div class="chips" id="chips">'+chipsHtml()+'</div><div class="bscroll"><div class="bgrid" id="bgrid">'+gridHtml()+'</div></div></div>';
  h+='<h2>Rules &amp; wild cards</h2><div class="'+(fixedR?'locked':'')+'">'+
    seg('wrap','Wrap-around','Kings and Aces connect',[[false,'Off'],[true,'On']])+
    seg('jokers','Jokers','Wild cards added to the deck',[[0,'0'],[1,'1'],[2,'2'],[4,'4']])+
    seg('wildRank','Wild rank','Every card of this rank is wild',[[0,'None'],[1,'A'],[7,'7'],[13,'K']])+
    seg('wilds','Wild tokens','Drop a wild on the pile any time',[[0,'Off'],[1,'1'],[2,'2'],[3,'3'],[99,'∞']])+
    seg('deal5','Deal-5 picks','Peek at 5 stock cards and choose which one to play',[[0,'0'],[1,'1'],[2,'2'],[3,'3'],[4,'4'],[5,'5']])+
    seg('unlock','Streak unlock','Plays in a row without drawing to earn a bonus stock card',[[0,'Off'],[2,'2'],[3,'3'],[4,'4'],[5,'5'],[6,'6']])+
    seg('redeals','Redeals','Re-use the stock when it runs out',[[0,'0'],[1,'1'],[2,'2'],[3,'3']])+
    seg('hidden','Hidden cards','Covered cards stay face-down',[[false,'Off'],[true,'On']])+'</div>';
  h+='<h2>Extra buttons</h2>'+seg('showmv','Show-moves button','Adds a button that outlines every card you can play',[[false,'Off'],[true,'On']])+'<h2>Display</h2>'+seg('hl','Highlight playable','Gold outline on legal cards',[[true,'On'],[false,'Off']])+
    FXSEL('dealfx','Deal animation',FX.DEALS,FX.DEAL_LABELS)+
    FXSEL('winfx','Win animation',FX.WINS,FX.WIN_LABELS,1)+
    ''+seg('four','Four-color suits','Easier to tell ♦ and ♣ apart',[[false,'Off'],[true,'On']]);
  var bs=stats.best,bestAny=Object.keys(bs).length?Math.min.apply(null,Object.keys(bs).map(function(k){return bs[k]})):'–';
  h+='<h2>Stats</h2><div class="stats"><div class="stat"><small>Games / wins</small><b>'+stats.played+' / '+stats.wins+'</b></div><div class="stat"><small>Best strokes</small><b>'+bestAny+'</b></div>'+
    '<div class="stat"><small>Arcade high</small><b>'+stats.bestArcade+'</b></div><div class="stat"><small>Time Attack best</small><b>'+stats.bestTime+'</b></div>'+
    '<div class="stat"><small>Sudden Death best</small><b>'+(stats.bestSudden?stats.bestSudden+' holes':'–')+'</b></div><div class="stat"><small>Puzzle stars</small><b>'+Object.keys(stats.puz).reduce(function(a,k){return a+stats.puz[k]},0)+'/30</b></div>'+
    '<div class="stat"><small>Best 9-hole round</small><b>'+(stats.bestNine==null?'–':stats.bestNine)+'</b></div><div class="stat"><small>Today\'s daily</small><b>'+(stats.daily[todayStr()]==null?'–':stats.daily[todayStr()])+'</b></div></div>';
  h+='<details><summary>How to play</summary><p>Tap an open card (not covered by another) that is <b>one rank higher or lower</b> than the top card of the pile. It moves onto the pile. Tap the stock to flip a new pile card.</p><p>Score is the number of cards left on the board — lower is better, zero is a perfect hole.</p><p><b>Wild</b> cards (jokers, wild ranks, tokens) match anything and anything matches them. <b>Wrap-around</b> lets King and Ace connect.</p></details>';
  h+='<div class="links"><a class="xlink" href="#" data-go="hub">🏠 Home</a><a class="xlink" href="#" data-go="mahjong">🀄 Mahjong</a><a class="xlink" href="#" data-go="klondike">♠ Klondike</a><a class="xlink" href="#" data-go="freecell">♣ FreeCell</a><a class="xlink" href="#" data-go="sudoku">▦ Sudoku</a></div>';
  h+='<div style="height:12px"></div></div></div><div class="startbar"><button class="pri" id="mStart">'+(S?'New game':'Tee off ⛳')+'</button></div>';
  m.innerHTML=h;ACC(m);m.classList.add('on');
}
function closeMenu(){$('menu').classList.remove('on');menuOpen=false}
$('menu').addEventListener('click',function(e){
  var t=e.target.closest('button');if(!t)return;
  if(t.id==='pvWin'){window.__fxw(FX,ST.winfx);return}
  if(t.id==='mStart'){startGame();return}
  if(t.id==='mResume'){closeMenu();return}
  if(t.id==='mRestart'){closeMenu();closeModal();deal(S.seed);return}
  if(t.id==='mEnd'){closeMenu();finish();return}
  if(t.id==='mBoard'){closeMenu();openPicker();return}
  if(t.dataset.puz){ST.puzzle=+t.dataset.puz;save();var sp=$('menu').querySelector('.mscroll').scrollTop;openMenu();$('menu').querySelector('.mscroll').scrollTop=sp;return}
  if(t.dataset.mode){ST.mode=t.dataset.mode;save();var sc=$('menu').querySelector('.mscroll').scrollTop;openMenu();$('menu').querySelector('.mscroll').scrollTop=sc;return}
  if(t.dataset.board){ST.board=t.dataset.board;save();[].forEach.call($('bgrid').children,function(b){b.classList.toggle('sel',b===t)});$('bName').textContent=BOARDS[ST.board].name;return}
  if(t.dataset.cat){bcat=t.dataset.cat;$('chips').innerHTML=chipsHtml();$('bgrid').innerHTML=gridHtml();$('bgrid').parentNode.scrollTop=0;return}
  if(t.dataset.rand){var ks=Object.keys(BOARDS);ST.board=ks[Math.floor(Math.random()*ks.length)];bcat=BOARDS[ST.board].cat;save();$('chips').innerHTML=chipsHtml();$('bgrid').innerHTML=gridHtml();$('bName').textContent=BOARDS[ST.board].name;var sel=$('bgrid').querySelector('.sel');if(sel)$('bgrid').parentNode.scrollTop=sel.offsetTop-10;return}
  var sg=t.closest('.seg');
  if(sg&&sg.dataset.k){var v=t.dataset.v;ST[sg.dataset.k]=(v==='true'?true:v==='false'?false:(isNaN(+v)?v:+v));save();
    [].forEach.call(sg.children,function(b){b.classList.toggle('sel',b===t)})}
});

/* ---------- wiring ---------- */
$('table').addEventListener('click',function(e){
  var c=e.target.closest('.card');if(c){tapCard(c.dataset.id);return}
  if(e.target.closest('#stockSlot'))drawStock();
});
$('bUndo').onclick=undo;$('bHint').onclick=hint;$('bMove').onclick=showMoves;
$('bWild').onclick=function(){if(this.dataset.mode==='wild')useWild();else if(S&&cfg.mode!=='time'){closeModal();deal(S.seed);toast('Deal restarted')}};
$('bMenu').onclick=openMenu;
window.addEventListener('resize',function(){layout();render()});
window.addEventListener('orientationchange',function(){setTimeout(function(){layout();render()},250)});
if(window.ResizeObserver)new ResizeObserver(function(){layout();render()}).observe($('table'));

var last=performance.now();
setInterval(function(){
  var n=performance.now(),dt=n-last;last=n;
  if(!S||paused())return;
  if(cfg.mode==='time'&&TM.running){TM.left-=dt;if(TM.left<=0){TM.left=0;endTime()}else hud()}
  else if(cfg.mode==='speed'&&!S.over&&S.moves>0){TIME+=dt/1000;hud()}
},200);

/* initial: show a quiet background deal and the menu */
cfg=Object.assign({},ST);document.body.classList.toggle('four',!!cfg.four);
deal(newSeed());TM.running=false;S.over=true;S=null;
Object.keys(els).forEach(function(i){els[i].remove()});els={};
$('hud').innerHTML='';
window.__scoreInfo=function(){if(!S||!S.result||!S.result.won||cfg.mode==='zen'||cfg.mode==='time')return null;return {ref:S,bucket:String(cfg.mode),metric:'time',low:1,value:Math.round(TIME),par:80}};
if(location.hash==='#test')window.__T={finish:finish,rescue:rescue,get S(){return S},get cfg(){return cfg},setCfg:function(o){cfg=Object.assign({},ST,o)},deal:deal,canPlay:canPlay,free:free,remaining:remaining,tapCard:tapCard,isDead:isDead,BOARDS:BOARDS,buildBoard:buildBoard,top:top,drawStock:drawStock,undo:undo,PUZ:PUZ,par:par,recyclable:recyclable};
if(window.__AUTOPLAY){window.__AUTOPLAY=false;window.__rnd&&window.__rnd();startGame()}else openMenu();
})();
