(function(){
"use strict";
var $=function(id){return document.getElementById(id)};
var SUITS=['♠','♥','♦','♣'],RK=['★','A','2','3','4','5','6','7','8','9','10','J','Q','K'],CH=1.4;
var GOLF_URL='',KL_URL='';

/* ---------- boards: column layouts (52 cards) ---------- */
var BOARDS={
  classic:{name:'Classic',counts:[7,7,7,7,6,6,6,6],cells:4},
  reverse:{name:'Reverse',counts:[6,6,6,6,7,7,7,7],cells:4},
  seven:{name:'Seven',counts:[8,8,8,8,8,6,6],cells:4},
  six:{name:'Big Six',counts:[9,9,9,9,8,8],cells:5},
  five:{name:'Giant Five',counts:[11,11,10,10,10],cells:6},
  stairs:{name:'Staircase',counts:[1,2,4,6,8,10,10,11],cells:4},
  hill:{name:'Hill',counts:[3,5,7,9,10,10,8],cells:4},
  valley:{name:'Valley',counts:[10,8,5,3,5,8,13],cells:4},
  heavy:{name:'Heavy Left',counts:[10,10,9,5,5,5,4,4],cells:4},
  ramp:{name:'Ramp',counts:[4,6,8,10,12,12],cells:5}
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
genBoards([52],13,[5,6,7,8],100,function(b,o){var c={5:6,6:5,7:4,8:4}[o.n];if(Math.max.apply(null,o.counts)>=11)c++;b.cells=Math.min(6,c)});
var bcat='Classic';
var CATS=['Classic'].concat(GK.map(function(g){return g[1]}));
/* ---------- puzzle pack & gauntlet ---------- */
var PUZ=[
  {n:'Warm-up',b:'classic',cells:4,seed:101},
  {n:'Tight Squeeze',b:'classic',cells:3,seed:118},
  {n:'Big Six',b:'six',cells:5,seed:135,wilds:1},
  {n:'Any Suit',b:'classic',cells:3,build:'any',seed:152},
  {n:'Kings Only',b:'classic',cells:5,empty:'king',seed:169},
  {n:'Seven Stack',b:'seven',cells:4,seed:186},
  {n:'Staircase',b:'stairs',cells:4,seed:203,wilds:1},
  {n:'One at a Time',b:'hill',cells:5,multi:'one',seed:220},
  {n:'Giant Five',b:'five',cells:6,seed:237},
  {n:'Same Suit',b:'classic',cells:5,build:'suit',multi:'all',seed:254,wilds:2}
];
var GAUNT=[{cells:5},{cells:4},{cells:4,empty:'king'},{cells:3},{cells:3,empty:'king'}];
var MODES=[
 ['classic','Classic','Solve the deal in as few moves as you can. Free undo.'],
 ['miser','Miser','Every undo costs 5 moves. Fewest total moves earns stars.'],
 ['time','Time Attack','Solve it before the 8-minute clock runs out.'],
 ['daily','Daily Deal','One shared classic deal for today. Same for everyone.'],
 ['zen','Zen','No score, no clock, no pressure.'],
 ['speed','Speed Run','Race the clock. Your best time is kept for every board.'],
 ['puzzle','Puzzle Pack','Ten hand-picked solvable deals with rule twists. Up to 3 stars each.'],
 ['gauntlet','Gauntlet','Five deals in a row. Free cells shrink and rules tighten each stage.'],
 ['chaos','Chaos','Every deal brings a random board and random rules.'],
 ['rush','Rush','6 minutes. Solve as many deals as you can; skip the hopeless ones.'],
 ['twocells','Two Cells','Only two free cells. Plan every move.'],
 ['kings','Kings Only','Only a King may fill an empty column.'],
 ['anysuit','Anything Goes','Build columns in any order, regardless of color or suit.'],
 ['unlimited','Unlimited Moves','Move as many cards at once as you like.'],
 ['wildcards','Wild Cards','Two jokers and two wild tokens shake up the deal.']];
var PRE={twocells:{cells:2},kings:{empty:'king'},anysuit:{build:'any'},unlimited:{multi:'all'},wildcards:{jokers:2,wilds:2}};

/* ---------- settings / stats ---------- */
var ST={dealfx:'random',winfx:'random',mode:'classic',board:'classic',cells:0,build:'alt',empty:'any',multi:'super',jokers:0,wilds:0,auto:false,four:false,ask:false,puzzle:1};
var stats={played:0,wins:0,bestMoves:0,bestTime:0,streak:0,bestSpeed:{},puz:{},bestGauntlet:0,chaosBest:0,rushBest:0,daily:{}};
try{var a=JSON.parse(localStorage.getItem('fc.st')||'null');if(window.__ADV&&window.__ADV.g==='freecell')a=Object.assign({},a||{},window.__ADV.st);if(a)for(var k in a)if(k in ST)ST[k]=a[k];
    var b=JSON.parse(localStorage.getItem('fc.stats')||'null');if(b)for(var k2 in b)stats[k2]=b[k2];}catch(e){}
window.__TOURB=function(){return Object.keys(BOARDS).map(function(k){return [k,BOARDS[k].name,BOARDS[k].cat]})};
if(!BOARDS[ST.board])ST.board='classic';
bcat=BOARDS[ST.board].cat;
function save(){if(window.__ADV&&window.__ADV.g==='freecell')return;try{localStorage.setItem('fc.st',JSON.stringify(ST));localStorage.setItem('fc.stats',JSON.stringify(stats))}catch(e){}}
function rng(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function hash(s){var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function newSeed(){return Math.floor(Math.random()*1e9)}
function todayStr(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
function fmt(t){t=Math.max(0,Math.floor(t));return Math.floor(t/60)+':'+('0'+t%60).slice(-2)}

/* ---------- state ---------- */
var cfg=Object.assign({},ST),S=null,G=null,els={},loc={},pos={},sel=null,menuOpen=false,modalOpen=false,TIME=0,TM={left:0,score:0,running:false},SES={},autoTimer=null;
function nCells(){return cfg.cells||BOARDS[cfg.board].cells}
function isWild(c){return c.joker||c.wild}
function red(c){return c.s===1||c.s===2}
function realFound(){return S.found.reduce(function(a,f){return a+f.length},0)}

/* ---------- rules ---------- */
function canStackK(c,t){
  if(!t)return cfg.empty==='any'||c.r===13||isWild(c);
  if(isWild(c)||isWild(t))return true;
  if(c.r!==t.r-1)return false;
  if(cfg.build==='alt')return red(c)!==red(t);
  if(cfg.build==='suit')return c.s===t.s;
  return true;
}
function canFound(c,fi){if(c.joker)return true;if(c.s!==fi)return false;var f=S.found[fi];return c.r===f.length+1}
function runOk(p,i){if(i<0||i>=p.length)return false;for(var j=i+1;j<p.length;j++)if(!canStackK(p[j],p[j-1]))return false;return true}
function limit(destIdx){
  if(cfg.multi==='one')return 1;if(cfg.multi==='all')return 99;
  var fc=S.cells.filter(function(c){return !c}).length,ec=0;
  S.cols.forEach(function(p,i){if(!p.length&&i!==destIdx)ec++});
  return (fc+1)*Math.pow(2,ec);
}
function srcCards(src){
  if(src.t==='c')return S.cells[src.i]?[S.cells[src.i]]:[];
  return S.cols[src.i].slice(src.idx);
}
function legal(src,dst){
  var cs=srcCards(src);if(!cs.length)return false;
  if(dst.t==='f'){return cs.length===1&&canFound(cs[0],dst.i)}
  if(dst.t==='c'){return cs.length===1&&src.t==='k'&&!S.cells[dst.i]}
  if(src.t==='k'&&src.i===dst.i)return false;
  if(src.t==='k'&&!runOk(S.cols[src.i],src.idx))return false;
  var p=S.cols[dst.i];
  if(!canStackK(cs[0],p[p.length-1]))return false;
  return cs.length<=limit(dst.i);
}
function dests(src){
  var cs=srcCards(src),out=[];if(!cs.length)return out;
  if(cs.length===1){var fi=cs[0].joker?0:cs[0].s;if(legal(src,{t:'f',i:fi}))out.push({t:'f',i:fi,pr:3})}
  var emptyDone=false;
  for(var i=0;i<S.cols.length;i++){
    var d={t:'k',i:i};if(!legal(src,d))continue;
    if(!S.cols[i].length){if(emptyDone)continue;emptyDone=true;d.pr=1}else d.pr=2;out.push(d);
  }
  if(cs.length===1&&src.t==='k'){for(var c=0;c<S.cells.length;c++)if(!S.cells[c]){out.push({t:'c',i:c,pr:1});break}}
  out.sort(function(a,b){return b.pr-a.pr});
  return out;
}
function allMoves(){
  var out=[];
  function add(src){
    for(var f=0;f<4;f++)if(legal(src,{t:'f',i:f}))out.push([src,{t:'f',i:f}]);
    for(var i=0;i<S.cols.length;i++)if(legal(src,{t:'k',i:i}))out.push([src,{t:'k',i:i}]);
    if(src.t==='k'){for(var c=0;c<S.cells.length;c++)if(!S.cells[c]){if(legal(src,{t:'c',i:c}))out.push([src,{t:'c',i:c}]);break}}
  }
  S.cells.forEach(function(c,i){if(c)add({t:'c',i:i})});
  S.cols.forEach(function(p,ci){for(var k=p.length-1;k>=0;k--){if(!runOk(p,k))break;add({t:'k',i:ci,idx:k})}});
  return out;
}

/* ---------- deal ---------- */

/* ---------- solvability check (single-card-move search; if it finds a win, the deal is winnable) ---------- */
var NOCHECK=false;
function solvable(cols0,N,build,empty,cap){
  function red(c){var q=c&3;return q===1||q===2}
  function stk(c,t){if(t===undefined)return empty==='any'||(c>>2)===13;if((c>>2)!==(t>>2)-1)return false;if(build==='alt')return red(c)!==red(t);if(build==='suit')return(c&3)===(t&3);return true}
  function safe(c,f){var r=c>>2;if(r<=2)return true;if(build!=='alt')return false;var a=red(c)?[0,3]:[1,2];return Math.min(f[a[0]],f[a[1]])>=r-1}
  function key(st){return st.k.map(function(p){return p.join(',')}).sort().join('|')+'#'+st.c.slice().sort().join(',')+'#'+st.f.join(',')}
  function cl(st){return{k:st.k.map(function(p){return p.slice()}),c:st.c.slice(),f:st.f.slice(),n:st.n}}
  function h(st){var d=0,b=0;st.k.forEach(function(p){for(var i=0;i<p.length;i++){if(i+1<p.length&&!stk(p[i+1],p[i]))d++;if((p[i]>>2)===st.f[p[i]&3]+1)b+=p.length-1-i}});return 10*(52-st.n)+3*d+2*st.c.length+2*b}
  function auto(st){var mv=true;while(mv){mv=false;var src=[];st.k.forEach(function(p,i){if(p.length)src.push([i,p[p.length-1]])});st.c.forEach(function(c){src.push([-1,c])});
    for(var j=0;j<src.length;j++){var i=src[j][0],c=src[j][1];if((c>>2)===st.f[c&3]+1&&safe(c,st.f)){if(i>=0)st.k[i].pop();else st.c.splice(st.c.indexOf(c),1);st.f[c&3]++;st.n++;mv=true;break}}}}
  var s0={k:cols0.map(function(p){return p.slice()}),c:[],f:[0,0,0,0],n:0};auto(s0);
  var heap=[],seen={},nodes=0;
  function push(n){heap.push(n);var i=heap.length-1;while(i>0){var q=(i-1)>>1;if(heap[q].f<=heap[i].f)break;var t=heap[q];heap[q]=heap[i];heap[i]=t;i=q}}
  function pop(){var top=heap[0],last=heap.pop();if(heap.length){heap[0]=last;var i=0;for(;;){var l=2*i+1,r=l+1,m=i;if(l<heap.length&&heap[l].f<heap[m].f)m=l;if(r<heap.length&&heap[r].f<heap[m].f)m=r;if(m===i)break;var t=heap[m];heap[m]=heap[i];heap[i]=t;i=m}}return top}
  push({st:s0,f:h(s0)});seen[key(s0)]=1;
  while(heap.length&&nodes<cap){
    var st=pop().st;nodes++;if(st.n===52)return true;
    var src=[];st.k.forEach(function(p,i){if(p.length)src.push([i,p[p.length-1]])});st.c.forEach(function(c){src.push([-1,c])});
    for(var j=0;j<src.length;j++){var i=src[j][0],c=src[j][1],dests=[];
      if((c>>2)===st.f[c&3]+1)dests.push('f');
      var ed=false;for(var x=0;x<st.k.length;x++){if(x===i)continue;var p=st.k[x];if(p.length){if(stk(c,p[p.length-1]))dests.push(x)}else if(!ed&&stk(c,undefined)){ed=true;if(!(i>=0&&st.k[i].length===1))dests.push(x)}}
      if(i>=0&&st.c.length<N)dests.push('c');
      for(var d=0;d<dests.length;d++){var n=cl(st),to=dests[d];if(i>=0)n.k[i].pop();else n.c.splice(n.c.indexOf(c),1);
        if(to==='f'){n.f[c&3]++;n.n++}else if(to==='c')n.c.push(c);else n.k[to].push(c);
        auto(n);var kk=key(n);if(seen[kk])continue;seen[kk]=1;push({st:n,f:h(n)})}}
  }
  return false;
}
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
  Object.keys(els).forEach(function(id){els[id].remove()});els={};pos={};sel=null;clearTimeout(autoTimer);
  var bd=BOARDS[cfg.board],N=nCells(),cols;
  function mk(sd){
    var r=rng(sd),deck=[],id=0;
    for(var s=0;s<4;s++)for(var rk=1;rk<=13;rk++)deck.push({id:'c'+id++,r:rk,s:s,joker:false,wild:false});
    for(var j=0;j<cfg.jokers;j++)deck.push({id:'j'+j,r:0,s:0,joker:true,wild:false});
    for(var i=deck.length-1;i>0;i--){var k=Math.floor(r()*(i+1)),t=deck[i];deck[i]=deck[k];deck[k]=t}
    var cs=bd.counts.map(function(n){return deck.splice(0,n)}),q=0;
    while(deck.length){cs[q%cs.length].push(deck.shift());q++}
    return cs;
  }
  cols=mk(seed);
  if(!cfg.jokers&&!NOCHECK){for(var tr=0;tr<8;tr++){
    var ok=solvable(cols.map(function(p){return p.map(function(c){return c.r*4+c.s})}),N,cfg.build,cfg.empty,9000);
    if(ok)break;seed+=104729;cols=mk(seed)}}
  var cells=[];for(var c=0;c<N;c++)cells.push(null);
  S={seed:seed,cols:cols,cells:cells,found:[[],[],[],[]],gone:[],hist:[],moves:0,undos:0,wilds:cfg.wilds,over:false,won:false,committed:false,
     dealAnim:true,wildMode:false,last:null,maxInit:Math.max.apply(null,cols.map(function(p){return p.length}))};
  TIME=cfg.mode==='time'?480:0;
  layout();render();
  FX.finish(els,2400);
}

/* ---------- layout ---------- */
function layout(){
  if(!S)return;var t=$('table'),tw=t.clientWidth,th=t.clientHeight;if(!tw||!th)return;
  var nc=S.cols.length,N=S.cells.length,nTop=N+4,pad=6,availW=tw-2*pad;
  var wW=Math.min(availW/nc-3,104);
  var wH=(th-2*pad-12)/(0.46*(S.maxInit-1)+2.8);
  var w=Math.max(28,Math.min(wW,wH)),h=w*CH;
  var gap=nc>1?Math.max(2,Math.min(.18*w,(availW-nc*w)/(nc-1))):0;
  var x0=(tw-(nc*w+(nc-1)*gap))/2;
  function xc(i){return x0+i*(w+gap)}
  var xt,ts=1;
  if(nTop<=nc){xt=function(j){return j<N?xc(j):xc(nc-nTop+j+(nc-nTop>0?0:0))}
    xt=function(j){return j<N?xc(j):xc(nc-4+(j-N))}}
  else{var pt=availW/nTop;ts=Math.min(1,(pt-3)/w);xt=function(j){return pad+j*pt+(pt-ts*w)/2}}
  var topY=pad,tabY=pad+ts*h+10;
  G={w:w,h:h,gap:gap,xc:xc,xt:xt,ts:ts,topY:topY,tabY:tabY,avail:th-tabY-pad,N:N,nc:nc,nTop:nTop};
  t.querySelectorAll('.slot').forEach(function(e){e.remove()});
  for(var c=0;c<N;c++)mkSlot('c'+c,xt(c),topY,w*ts,h*ts,'');
  for(var f=0;f<4;f++)mkSlot('f'+f,xt(N+f),topY,w*ts,h*ts,SUITS[f],true);
  for(var k=0;k<nc;k++)mkSlot('k'+k,xc(k),tabY,w,h,'');
  Object.keys(els).forEach(function(id){sizeEl(els[id])});
}
function mkSlot(id,x,y,w,h,txt,big){var e=document.createElement('div');e.className='slot';e.id='s_'+id;e.style.cssText='left:'+x+'px;top:'+y+'px;width:'+w+'px;height:'+h+'px;'+(big?'font-size:'+Math.round(w*.55)+'px':'');e.textContent=txt;$('table').insertBefore(e,$('table').firstChild)}
function sizeEl(e){e.style.width=G.w+'px';e.style.height=G.h+'px';e.style.fontSize=G.w+'px'}
function colOff(n){return n<=1?0:Math.max(G.w*.12,Math.min(G.w*.55,(G.avail-G.h)/(n-1)))}

/* ---------- render ---------- */
function makeEl(c){
  var el=document.createElement('div');el.className='card'+(c.joker?' joker':'');el.dataset.id=c.id;
  var rk=c.joker?'★':RK[c.r],su=c.joker?'':SUITS[c.s];
  el.innerHTML='<div class="face s'+c.s+'"><div class="corner"><b>'+rk+'</b><i>'+su+'</i></div>'+(c.joker?'<div class="pip">★</div><div class="wl">WILD</div>':'<div class="pip">'+su+'</div>')+'<div class="bd"></div></div>';
  return el;
}
function setCard(c,x,y,sc,z,where,delay){
  var el=els[c.id];
  if(!el){el=els[c.id]=makeEl(c);sizeEl(el);var T0=$('table'),st0=FX.start(el,x,y,G.xc(0),G.tabY,T0.clientWidth,T0.clientHeight,G.w);el.style.transform='translate('+st0[0]+'px,'+st0[1]+'px)';$('table').appendChild(el);void el.offsetWidth}
  el.style.transitionDelay=delay?delay+'ms':'';
  el.style.transform='translate('+x+'px,'+y+'px) scale('+sc+')';el.style.zIndex=z;
  el.classList.toggle('wildc',!!c.wild);el.querySelector('.bd').textContent=c.wild?'★':'';
  pos[c.id]={x:x,y:y,s:sc};loc[c.id]=where;
}
function render(){
  if(!S||!G)return;loc={};var seen={},N=G.N,n=0;
  S.cells.forEach(function(c,i){if(c){setCard(c,G.xt(i),G.topY,G.ts,20,{t:'c',i:i},0);seen[c.id]=1}});
  S.found.forEach(function(f,fi){f.forEach(function(c,i){setCard(c,G.xt(N+fi),G.topY,G.ts,5+i,{t:'f',i:fi},0);seen[c.id]=1})});
  S.cols.forEach(function(p,ci){var off=colOff(p.length),y=G.tabY;
    p.forEach(function(c,i){setCard(c,G.xc(ci),y,1,10+i,{t:'k',i:ci,idx:i},S.dealAnim?n*14:0);n++;seen[c.id]=1;y+=off})});
  Object.keys(els).forEach(function(id){if(!seen[id]){els[id].remove();delete els[id]}});
  S.dealAnim=false;
  Object.keys(els).forEach(function(id){els[id].classList.remove('sel','hint')});
  document.querySelectorAll('.slot.hint').forEach(function(e){e.classList.remove('hint')});
  if(sel){srcCards(sel).forEach(function(c){els[c.id].classList.add('sel')})}
  $('bUndo').disabled=(!S.hist.length&&!S.prev)||S.over;
  var bw=$('bWild');bw.innerHTML='<span>★</span>Wild<em>'+S.wilds+'</em>';bw.disabled=S.wilds<=0||S.over;bw.style.display=cfg.wilds>0?'':'none';bw.classList.toggle('on',S.wildMode);
  var ba=$('bAuto');ba.classList.toggle('go',!S.over&&canFinish());ba.disabled=S.over;
  hud();
}
function canFinish(){
  if(S.cells.some(function(c){return c}))return false;
  for(var i=0;i<S.cols.length;i++){var p=S.cols[i];if(p.length&&!runOk(p,0))return false;}
  return true;
}
function hud(){
  if(!S)return;var m=cfg.mode,c,done=realFound()+'/52';
  if(m==='classic'||m==='daily')c=[[m==='daily'?'Daily':'Moves',m==='daily'?todayStr().slice(5):S.moves],['Time',fmt(TIME)],['Done',done]];
  else if(m==='miser')c=[['Score',S.moves+S.undos*5],['Undos',S.undos],['Done',done]];
  else if(m==='time')c=[['Time left',fmt(TIME)],['Moves',S.moves],['Done',done]];
  else if(m==='zen')c=[['Board',BOARDS[cfg.board].name],['Moves',S.moves],['Done',done]];
  else if(m==='speed'){var bs=stats.bestSpeed[cfg.board];c=[['Time',fmt(TIME)],['Moves',S.moves],['Best',bs?fmt(bs):'–']]}
  else if(m==='puzzle')c=[['Puzzle',ST.puzzle+'/10'],['Moves',S.moves],['Done',done]];
  else if(m==='gauntlet')c=[['Stage',SES.stage+'/5'],['Cells',S.cells.length],['Done',done]];
  else if(m==='chaos')c=[['Deal','#'+SES.deal],['Wins',SES.wins],['Done',done]];
  else c=[['Time left',fmt(TM.left)],['Score',TM.score+realFound()],['Done',done]];
  $('hud').innerHTML=c.map(function(x,i){return '<div class="cell"><small>'+x[0]+'</small><b'+((m==='time'||m==='rush')&&i===0&&((m==='time'?TIME:TM.left)<30)?' class="warn"':'')+(String(x[1]).length>8?' style="font-size:14px;line-height:1.5"':'')+'>'+x[1]+'</b></div>'}).join('');
  updBar();
}
function toast(t){var e=$('toast');e.textContent=t;e.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(function(){e.classList.remove('on')},1700)}
function confetti(){window.__fxw(FX,cfg.winfx)}
function shake(id){var el=els[id];if(!el)return;var f=el.querySelector('.face');f.classList.remove('shake');void f.offsetWidth;f.classList.add('shake')}
function glow(el){if(!el)return;el.classList.add('hint');setTimeout(function(){el.classList.remove('hint')},2600)}

/* ---------- moves ---------- */
function snap(){S.hist.push({cols:S.cols.map(function(p){return p.slice()}),cells:S.cells.slice(),found:S.found.map(function(f){return f.slice()}),gone:S.gone.slice(),
  moves:S.moves,undos:S.undos,wilds:S.wilds,wild:allCards().filter(function(c){return c.wild}).map(function(c){return c.id}),last:S.last});if(S.hist.length>600)S.hist.shift()}
function allCards(){var o=[];S.cols.forEach(function(p){o=o.concat(p)});S.cells.forEach(function(c){if(c)o.push(c)});S.found.forEach(function(f){o=o.concat(f)});return o.concat(S.gone)}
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
  var ws={};h.wild.forEach(function(i){ws[i]=1});allCards().forEach(function(c){c.wild=!!ws[c.id]});
  S.cols=h.cols;S.cells=h.cells;S.found=h.found;S.gone=h.gone;S.moves=h.moves;S.wilds=h.wilds;S.last=h.last;S.undos++;S.wildMode=false;sel=null;render();
}
function takeSrc(src){if(src.t==='c'){var c=S.cells[src.i];S.cells[src.i]=null;return [c]}return S.cols[src.i].splice(src.idx)}
function place(cs,dst){
  if(dst.t==='f'){var c=cs[0];if(c.joker)S.gone.push(c);else S.found[dst.i].push(c)}
  else if(dst.t==='c')S.cells[dst.i]=cs[0];
  else S.cols[dst.i]=S.cols[dst.i].concat(cs);
}
function doMove(src,dst,silent){
  if(!legal(src,dst))return false;
  if(!silent)snap();
  var cs=takeSrc(src);place(cs,dst);S.moves++;S.last={id:cs[0].id,from:src.t==='k'?src.i:-1,to:dst.t==='k'?dst.i:-1};sel=null;
  if(cfg.auto)autoCollect();
  if(!silent){render();checkEnd()}
  return true;
}
function safe(c){
  if(c.joker||c.wild&&false)return false;
  if(c.r<=2)return true;
  if(cfg.build!=='alt')return false;
  var a=red(c)?[0,3]:[1,2],mn=Math.min(S.found[a[0]].length,S.found[a[1]].length);
  return mn>=c.r-1;
}
function autoCollect(){
  var moved;
  do{moved=false;
    var srcs=[];S.cells.forEach(function(c,i){if(c)srcs.push({t:'c',i:i})});S.cols.forEach(function(p,i){if(p.length)srcs.push({t:'k',i:i,idx:p.length-1})});
    for(var k=0;k<srcs.length;k++){var c=srcCards(srcs[k])[0];if(!c||c.joker)continue;
      if(safe(c)&&canFound(c,c.s)){var cs=takeSrc(srcs[k]);place(cs,{t:'f',i:c.s});S.moves++;moved=true;break}}
  }while(moved);
}
function useWild(){
  if(!S||S.over||S.wilds<=0)return;S.wildMode=!S.wildMode;sel=null;render();
  if(S.wildMode)toast('Tap a free card: the bottom of a column or a cell');
}
function applyWild(src){
  S.wildMode=false;
  var ok=src.t==='c'||(src.t==='k'&&src.idx===S.cols[src.i].length-1);
  var c=ok?srcCards(src)[0]:null;
  if(!c){toast('Pick the bottom card of a column, or a card in a cell');render();return}
  if(isWild(c)){toast('That card is already wild');render();return}
  snap();c.wild=true;S.wilds--;S.moves++;render();toast('★ Wild card — it fits anywhere');checkEnd();
}
function sameSrc(a,b){return a.t===b.t&&a.i===b.i&&(a.t!=='k'||a.idx===b.idx)}
function showDests(ds){
  ds.forEach(function(d){
    if(d.t==='f')glow($('s_f'+d.i));
    else if(d.t==='c')glow($('s_c'+d.i));
    else{var p=S.cols[d.i];glow(p.length?els[p[p.length-1].id]:$('s_k'+d.i))}
  });
}
function tapAt(src){
  if(!S||S.over)return;
  if(S.wildMode){applyWild(src);return}
  if(sel){
    if(sameSrc(sel,src)){var d0=dests(sel);if(d0.length){doMove(sel,d0[0]);return}sel=null;render();return}
    if(src.t==='k'&&legal(sel,{t:'k',i:src.i})){doMove(sel,{t:'k',i:src.i});return}
  }
  var cs=srcCards(src);if(!cs.length)return;
  sel=null;
  if(src.t==='k'&&!runOk(S.cols[src.i],src.idx)){shake(cs[0].id);render();return}
  var ds=dests(src);
  if(!ds.length){
    if(src.t==='k'&&cs.length>1&&cs.length>limit(-1))toast('Not enough free cells or columns to move '+cs.length+' cards');
    shake(cs[0].id);render();return}
  var top=ds[0].pr,grp=ds.filter(function(d){return d.pr===top});
  if(grp.length===1){doMove(src,grp[0]);return}
  sel=src;render();showDests(ds);
}
function hint(){
  if(!S||S.over)return;var mv=allMoves(),best=null,bs=-1e9;
  mv.forEach(function(m){
    var src=m[0],dst=m[1],cs=srcCards(src),sc=0,c0=cs[0];
    if(S.last&&S.last.id===c0.id&&((dst.t==='k'&&dst.i===S.last.from)||(dst.t==='c'&&S.last.from===-1)))sc-=200;
    if(dst.t==='f')sc=100;
    else if(dst.t==='k'){
      var p=S.cols[dst.i];
      if(p.length){sc+=40;if(src.t==='c')sc+=15}else{sc+=5;if(src.t==='k'&&cs.length===S.cols[src.i].length)sc-=60}
      if(src.t==='k'){var rest=S.cols[src.i].length-cs.length;if(rest===0&&p.length)sc+=30;else if(rest>0){var ex=S.cols[src.i][rest-1];if(canFound(ex,ex.joker?0:ex.s))sc+=25;else sc+=8}}
      if(cs.length>1)sc+=3;
    }else{sc+=2;var rest2=S.cols[src.i].length-1;if(rest2>0){var ex2=S.cols[src.i][rest2-1];if(canFound(ex2,ex2.joker?0:ex2.s))sc+=25}}
    if(sc>bs){bs=sc;best=m}
  });
  if(!best){toast('No moves left');return}
  var c=srcCards(best[0])[0];glow(els[c.id]);showDests([best[1]]);
}
function autoPlay(){
  if(!S||S.over)return;var moved=false;clearTimeout(autoTimer);
  function step(){
    if(!S||S.over)return;
    var srcs=[];S.cells.forEach(function(c,i){if(c)srcs.push({t:'c',i:i})});S.cols.forEach(function(p,i){if(p.length)srcs.push({t:'k',i:i,idx:p.length-1})});
    for(var k=0;k<srcs.length;k++){var c=srcCards(srcs[k])[0];if(!c)continue;var fi=c.joker?0:c.s;
      if(legal(srcs[k],{t:'f',i:fi})){doMove(srcs[k],{t:'f',i:fi});moved=true;if(!S.over)autoTimer=setTimeout(step,80);return}}
    if(!moved)toast('Nothing can go up yet');
  }
  step();
}

/* ---------- end of game ---------- */
function checkEnd(){
  if(!S||S.over)return;
  if(realFound()===52){endGame('win');return}
  if(!allMoves().length)setTimeout(function(){if(S&&!S.over&&!allMoves().length&&realFound()<52)endGame('stuck')},500);
}
function timeUsed(){return cfg.mode==='time'?480-TIME:TIME}
function stars(){var sc=S.moves+S.undos*5,par=PUZ[ST.puzzle-1]&&cfg.mode==='puzzle'?(PUZ[ST.puzzle-1].par||110):100;return sc<=par?3:sc<=par*1.4?2:1}
function endGame(kind){
  if(!S||S.over)return;S.over=true;S.won=kind==='win';S.kind=kind;clearTimeout(autoTimer);
  render();
  if(S.won)confetti();
  if(cfg.mode==='rush'){rushDone();return}
  setTimeout(showResult,S.won?800:250);
}
function commit(){
  if(!S||S.committed)return;S.committed=true;var m=cfg.mode,el=Math.round(timeUsed());
  if(m==='zen'||m==='rush')return;
  stats.played++;
  if(S.won){stats.wins++;stats.streak++;
    var sc=S.moves+(m==='miser'?S.undos*5:0);
    if(m!=='gauntlet'&&m!=='chaos'&&(!stats.bestMoves||sc<stats.bestMoves))stats.bestMoves=sc;
    if(m!=='gauntlet'&&m!=='chaos'&&(!stats.bestTime||el<stats.bestTime))stats.bestTime=el;
    if(m==='speed'){var b=stats.bestSpeed[cfg.board];if(!b||el<b)stats.bestSpeed[cfg.board]=el}
    if(m==='puzzle'){var st=stars(),o=stats.puz[ST.puzzle]||0;if(st>o)stats.puz[ST.puzzle]=st}
    if(m==='daily')stats.daily[todayStr()]={moves:S.moves,time:el};
    if(m==='gauntlet'&&SES.stage>stats.bestGauntlet)stats.bestGauntlet=SES.stage;
    if(m==='chaos'&&SES.wins+1>stats.chaosBest)stats.chaosBest=SES.wins+1;
  }else stats.streak=0;
  save();
}
function undoBtn(){return {l:'↶ Undo last move',p:true,nc:true,f:function(){closeModal();S.over=false;S.won=false;S.committed=false;S.hist.length&&undo();render()}}}
function showResult(){
  if(!S)return;var m=cfg.mode,btns=[],won=S.won,kind=S.kind,el=Math.round(timeUsed()),t,sub,big;
  var done=realFound()+'/52 on the foundations';
  if(won)commit();
  function newDeal(l,fn){btns.push({l:l,p:true,f:fn||function(){closeModal();deal(newSeed())}})}
  function replay(){btns.push({l:'Replay this deal',f:function(){closeModal();deal(S.seed)}})}
  function menu(){btns.push({l:'Menu',f:function(){closeModal();openMenu()}})}
  if(won){
    t='Solved! 🏆';big=S.moves+' moves';sub=fmt(el)+(stats.bestMoves?'<br>Best '+stats.bestMoves+' moves':'');
    if(m==='miser'){var sc=S.moves+S.undos*5;big=sc+' pts';sub=S.moves+' moves + '+S.undos+' undos × 5<br>'+('★'.repeat(sc<=100?3:sc<=140?2:1))+' stars'}
    if(m==='speed'){big=fmt(el);sub=S.moves+' moves · best '+fmt(stats.bestSpeed[cfg.board]||el)+' on '+BOARDS[cfg.board].name}
    if(m==='puzzle'){var n=ST.puzzle,st=stars();t='Puzzle '+n+' solved!';big='★'.repeat(st)+'☆'.repeat(3-st);sub=S.moves+' moves · '+fmt(el)+'<br>3★ ≤ '+(PUZ[n-1].par||110)+' pts (moves + 5 per undo)';
      if(n<10)newDeal('Next puzzle →',function(){closeModal();ST.puzzle=n+1;save();startGame()});
      btns.push({l:'Replay for more stars',f:function(){closeModal();deal(S.seed)}});menu();modal(t,sub,big,btns);return}
    if(m==='gauntlet'){
      var tot=(SES.total||0)+S.moves;
      if(SES.stage<5){t='Stage '+SES.stage+' cleared!';big=S.moves+' moves';sub='Next: '+gauntDesc(SES.stage+1);newDeal('Stage '+(SES.stage+1)+' →',function(){closeModal();SES.total=tot;SES.stage++;startStage()})}
      else{t='Gauntlet champion! 👑';big=tot+' moves';sub='All five stages cleared';newDeal('New gauntlet',function(){closeModal();startGame()})}
      menu();modal(t,sub,big,btns);return}
    if(m==='chaos'){SES.wins++;t='Chaos tamed!';sub=SES.wins+' win'+(SES.wins>1?'s':'')+' · '+S.moves+' moves';newDeal('Next chaos deal →',function(){closeModal();SES.deal++;chaosDeal()});menu();modal(t,sub,big,btns);return}
    if(m==='daily'){btns.push({l:'📋 Copy result',p:true,f:function(){var tx='♣ FreeCell Daily '+todayStr()+'\nSolved in '+S.moves+' moves · '+fmt(el)+' 🏆';
      try{navigator.clipboard.writeText(tx).then(function(){toast('Copied!')},function(){toast(tx)})}catch(e){toast(tx)}}});menu();modal(t,sub,big,btns);return}
    if(m==='zen'){big='';sub=S.moves+' moves'}
    newDeal(m==='time'?'New deal':'New deal');replay();menu();modal(t,sub,big,btns);return;
  }
  /* not won */
  t=kind==='time'?'Time\'s up ⏱️':kind==='giveup'?'Deal ended':'No moves left';
  sub=done;big='';
  if(m==='gauntlet'){t='Eliminated at stage '+SES.stage;sub=done+'<br>Best: stage '+Math.max(stats.bestGauntlet,SES.stage-1);if(kind==='stuck')btns.push(undoBtn());newDeal('New gauntlet',function(){closeModal();startGame()});btns.push({l:'Retry this stage',f:function(){closeModal();deal(S.seed)}});menu();modal(t,sub,big,btns);return}
  if(m==='chaos'){if(kind==='stuck')btns.push(undoBtn());newDeal('Next chaos deal →',function(){closeModal();SES.deal++;chaosDeal()});replay();menu();modal(t,sub,big,btns);return}
  if(kind==='stuck')btns.push(undoBtn());
  newDeal('New deal');replay();menu();modal(t,sub,big,btns);
}
function gauntDesc(st){var g=GAUNT[st-1],a=[g.cells+' free cells'];if(g.empty==='king')a.push('Kings only in empty columns');return a.join(' · ')}
function modal(t,sub,big,btns){
  var m=$('modal');m.innerHTML='<div class="box"><h2>'+t+'</h2><div class="sub">'+(sub||'')+'</div>'+(big?'<div class="big">'+big+'</div>':'')+'<div class="mbtns"></div></div>';
  var box=m.querySelector('.mbtns');btns.forEach(function(b){var e=document.createElement('button');e.textContent=b.l;if(b.p)e.className='pri';e.onclick=function(){if(!b.nc)commit();b.f()};box.appendChild(e)});
  m.classList.add('on');modalOpen=true;
}
function closeModal(){$('modal').classList.remove('on');modalOpen=false}

/* ---------- mode plumbing ---------- */
function rushDone(){
  var add=realFound()+(S.won?25:0);TM.score+=add;
  toast(S.won?'Solved! +'+add:'Deal over · +'+add);
  setTimeout(function(){if(TM.running&&!menuOpen){deal(newSeed())}},900);hud();
}
function rushEnd(){
  TM.running=false;
  if(S&&!S.over){S.over=true;TM.score+=realFound()}
  if(TM.score>stats.rushBest)stats.rushBest=TM.score;stats.played++;save();render();
  modal('Time\'s up! ⏱️','Best '+stats.rushBest,TM.score+' pts',[{l:'Play again',p:true,f:function(){closeModal();startGame()}},{l:'Menu',f:function(){closeModal();openMenu()}}]);
}
function applyOpts(o){for(var k in o)cfg[k]=o[k]}
function baseCfg(){cfg=Object.assign({},ST);document.body.classList.toggle('four',!!cfg.four)}
function startStage(){baseCfg();cfg.mode='gauntlet';cfg.board='classic';cfg.cells=0;cfg.build='alt';cfg.empty='any';cfg.multi='super';cfg.jokers=0;cfg.wilds=0;applyOpts(GAUNT[SES.stage-1]);deal(newSeed())}
function chaosDeal(){
  var keys=Object.keys(BOARDS),R=function(a){return a[Math.floor(Math.random()*a.length)]};
  baseCfg();cfg.mode='chaos';cfg.board=R(keys);cfg.cells=R([3,4,4,5]);cfg.build=R(['alt','alt','alt','any']);cfg.empty=R(['any','any','any','king']);
  cfg.multi=R(['super','super','super','all']);cfg.jokers=R([0,0,1,2]);cfg.wilds=R([0,1,1,2]);cfg.auto=ST.auto;
  deal(newSeed());
  var bits=[BOARDS[cfg.board].name,nCells()+' cells'];if(cfg.build==='any')bits.push('any suit');if(cfg.empty==='king')bits.push('kings only');if(cfg.multi==='all')bits.push('unlimited moves');if(cfg.jokers)bits.push(cfg.jokers+' joker'+(cfg.jokers>1?'s':''));if(cfg.wilds)bits.push(cfg.wilds+' wild');
  toast('🌪 '+bits.join(' · '));
}
function startGame(){
  fresh=false;closePicker();
  closeMenu();closeModal();baseCfg();clearTimeout(autoTimer);
  var m=cfg.mode;if(PRE[m]){Object.assign(cfg,PRE[m]);cfg.mode=m='classic'}SES={};TM={left:0,score:0,running:false};
  if(m==='daily'){cfg.board='classic';cfg.cells=4;cfg.build='alt';cfg.empty='any';cfg.multi='super';cfg.jokers=0;cfg.wilds=0;cfg.auto=false;deal(hash('fc'+todayStr()))}
  else if(m==='puzzle'){var p=PUZ[ST.puzzle-1];cfg.board=p.b;cfg.cells=p.cells;cfg.build=p.build||'alt';cfg.empty=p.empty||'any';cfg.multi=p.multi||'super';cfg.jokers=p.jokers||0;cfg.wilds=p.wilds||0;deal(p.seed||hash('fcp'+ST.puzzle))}
  else if(m==='gauntlet'){SES={stage:1,total:0};startStage()}
  else if(m==='chaos'){SES={deal:1,wins:0};chaosDeal()}
  else if(m==='rush'){TM={left:360,score:0,running:true};deal(newSeed())}
  else deal(newSeed());
  save();
}

/* ---------- menu ---------- */
function preview(k){
  var b=BOARDS[k],n=b.counts.length,mx=Math.max.apply(null,b.counts),rs='',W=n*30,H=(mx-1)*6+40;
  b.counts.forEach(function(c,i){for(var j=0;j<c;j++)rs+='<rect x="'+(i*30)+'" y="'+(j*6)+'" width="27" height="38" rx="3" fill="#fff" stroke="#1a0b2e" stroke-width="1.5"/>'});
  return '<svg viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="xMidYMid meet">'+rs+'</svg>';
}
function chipsHtml(){return CATS.map(function(c){var n=Object.keys(BOARDS).filter(function(k){return BOARDS[k].cat===c}).length;return '<button data-cat="'+c+'" class="'+(bcat===c?'sel':'')+'">'+c+' <small>'+n+'</small></button>'}).join('')}
function gridHtml(){return Object.keys(BOARDS).filter(function(k){return BOARDS[k].cat===bcat}).map(function(k){var b=BOARDS[k];
    return '<button class="bd2 '+(ST.board===k?'sel':'')+'" data-board="'+k+'">'+preview(k)+'<b>'+b.name+'</b><small>'+b.counts.length+' columns · '+b.cells+' cells</small></button>'}).join('')}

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
  var h='<div class="mscroll"><div class="mwrap"><h1>♣ FreeCell Solitaire</h1>'+(fresh?'<div class="prompt">⚙ Review your settings below — pick a mode, board and options — then tap <b>Deal</b> to play.</div>':'')+'<p class="tag">Every card is face up. Move them all to the four foundations, Ace to King.</p>';
  if(S){h+='<h2>Current game</h2><div class="row"><div class="seg" style="width:100%">'+(inGame?'<button id="mResume" class="sel" style="flex:1">▶ Resume</button>':'')+
    (cfg.mode!=='rush'&&cfg.mode!=='chaos'?'<button id="mRestart" style="flex:1">↺ Restart</button>':'')+
    (inGame?'<button id="mEnd" style="flex:1">🏳 '+(cfg.mode==='rush'?'Skip':'Give up')+'</button>':'')+'</div></div>'}
  h+='<h2>Game mode</h2>'+MODES.map(function(x){return '<button class="opt '+(ST.mode===x[0]?'sel':'')+'" data-mode="'+x[0]+'"><b>'+x[1]+'</b><small>'+x[2]+'</small></button>'}).join('');
  var fixed=ST.mode==='daily'||ST.mode==='puzzle'||ST.mode==='gauntlet'||ST.mode==='chaos';
  if(ST.mode==='puzzle'){
    h+='<h2>Puzzle</h2><div class="pgrid">'+PUZ.map(function(p,i){var s=stats.puz[i+1]||0;return '<button class="pz '+(ST.puzzle===i+1?'sel':'')+'" data-puz="'+(i+1)+'"><b>'+(i+1)+'</b><small>'+(s?'★'.repeat(s):'·')+'</small></button>'}).join('')+'</div>'+
      '<p class="tag" style="margin-top:8px"><b>'+PUZ[ST.puzzle-1].n+'</b> — '+puzDesc(PUZ[ST.puzzle-1])+'</p>';
  }
  h+='<h2>Board · <span id="bName" style="text-transform:none;letter-spacing:0">'+BOARDS[ST.board].name+'</span></h2><div class="'+(fixed?'locked':'')+'"><div class="chips" id="chips">'+chipsHtml()+'</div><div class="bscroll"><div class="bgrid" id="bgrid">'+gridHtml()+'</div></div><button class="rand" data-rand="1">🎲 Random board</button></div>';
  h+='<h2>Rules &amp; wild cards</h2><div class="'+(fixed?'locked':'')+'">'+
    seg('cells','Free cells','Auto uses the board\'s own number',[[0,'Auto'],[2,'2'],[3,'3'],[4,'4'],[5,'5'],[6,'6']])+
    seg('build','Build columns','How cards stack in a column',[['alt','Alt'],['suit','Suit'],['any','Any']])+
    seg('empty','Empty column','What may fill an empty column',[['any','Any'],['king','King']])+
    seg('multi','Multi-card moves','How many cards move at once',[['super','Smart'],['all','Any'],['one','One']])+
    seg('jokers','Jokers','Wild cards shuffled in; send to a foundation to discard',[[0,'0'],[1,'1'],[2,'2'],[4,'4']])+
    seg('wilds','Wild tokens','Turn any free card into a wild card',[[0,'0'],[1,'1'],[2,'2'],[3,'3']])+
    seg('auto','Auto-collect','Send safe cards to the foundations',[[false,'Off'],[true,'On']])+'</div>';
  h+='<h2>Display</h2>'+FXSEL('dealfx','Deal animation',FX.DEALS,FX.DEAL_LABELS)+
    FXSEL('winfx','Win animation',FX.WINS,FX.WIN_LABELS,1)+
    ''+seg('ask','Ask where to move','Press and hold a card to choose where it goes when it has several legal places',[[false,'Off'],[true,'On']])+seg('four','Four-color suits','Easier to tell ♦ and ♣ apart',[[false,'Off'],[true,'On']]);
  h+='<h2>Stats</h2><div class="stats"><div class="stat"><small>Games / wins</small><b>'+stats.played+' / '+stats.wins+'</b></div><div class="stat"><small>Win streak</small><b>'+stats.streak+'</b></div>'+
    '<div class="stat"><small>Fewest moves</small><b>'+(stats.bestMoves||'–')+'</b></div><div class="stat"><small>Fastest win</small><b>'+(stats.bestTime?fmt(stats.bestTime):'–')+'</b></div>'+
    '<div class="stat"><small>Gauntlet best</small><b>'+(stats.bestGauntlet?'Stage '+stats.bestGauntlet:'–')+'</b></div><div class="stat"><small>Rush / Chaos best</small><b>'+stats.rushBest+' / '+stats.chaosBest+'</b></div></div>';
  h+='<details><summary>How to play</summary><p><b>Tap</b> a card to send it to the best spot: a foundation first, then a column, then a free cell. If there are several choices the possible spots glow and you tap the one you want. <b>Drag</b> works too, including runs of cards.</p><p>Columns build down in alternating colors. A free cell holds one card. How many cards you can move at once depends on your empty free cells and empty columns.</p><p><b>Wild</b> cards (jokers and wild tokens) fit on any card and take any card.</p></details>';
  h+='<div class="links"><a class="xlink" href="#" data-go="hub">🏠 Home</a><a class="xlink" href="#" data-go="mahjong">🀄 Mahjong</a><a class="xlink" href="#" data-go="golf">⛳ Golf</a><a class="xlink" href="#" data-go="klondike">♠ Klondike</a><a class="xlink" href="#" data-go="sudoku">▦ Sudoku</a></div>';
  h+='<div style="height:12px"></div></div></div><div class="startbar"><button class="pri" id="mStart">'+(S?'New game':'Deal ♣')+'</button></div>';
  m.innerHTML=h;ACC(m);m.classList.add('on');
}
function puzDesc(p){var a=[BOARDS[p.b].name,p.cells+' cells'];if(p.build==='any')a.push('any suit stacks');if(p.build==='suit')a.push('same-suit stacks');if(p.empty==='king')a.push('Kings only');if(p.multi==='one')a.push('one card at a time');if(p.multi==='all')a.push('unlimited runs');if(p.wilds)a.push(p.wilds+' wild token'+(p.wilds>1?'s':''));if(p.jokers)a.push(p.jokers+' joker');return a.join(' · ')}
function closeMenu(){$('menu').classList.remove('on');menuOpen=false}
$('menu').addEventListener('click',function(e){
  var t=e.target.closest('button');if(!t)return;
  if(t.id==='pvWin'){window.__fxw(FX,ST.winfx);return}
  if(t.id==='mStart'){startGame();return}
  if(t.id==='mResume'){closeMenu();return}
  if(t.id==='mRestart'){closeMenu();closeModal();if(cfg.mode==='gauntlet')deal(S.seed);else deal(S.seed);return}
  if(t.id==='mEnd'){closeMenu();endGame(cfg.mode==='rush'?'giveup':'giveup');return}
  var keep=function(){var sc=$('menu').querySelector('.mscroll').scrollTop;openMenu();$('menu').querySelector('.mscroll').scrollTop=sc};
  if(t.dataset.mode){ST.mode=t.dataset.mode;save();keep();return}
  if(t.dataset.puz){ST.puzzle=+t.dataset.puz;save();keep();return}
  if(t.dataset.cat){bcat=t.dataset.cat;$('chips').innerHTML=chipsHtml();$('bgrid').innerHTML=gridHtml();$('bgrid').parentNode.scrollTop=0;return}
  if(t.dataset.board){ST.board=t.dataset.board;save();[].forEach.call($('bgrid').children,function(b){b.classList.toggle('sel',b===t)});$('bName').textContent=BOARDS[ST.board].name;return}
  if(t.dataset.rand){var ks=Object.keys(BOARDS);ST.board=ks[Math.floor(Math.random()*ks.length)];bcat=BOARDS[ST.board].cat;save();$('chips').innerHTML=chipsHtml();$('bgrid').innerHTML=gridHtml();$('bName').textContent=BOARDS[ST.board].name;var se=$('bgrid').querySelector('.sel');if(se)$('bgrid').parentNode.scrollTop=Math.max(0,se.offsetTop-100);return}
  var sg=t.closest('.seg');
  if(sg&&sg.dataset.k){var v=t.dataset.v;ST[sg.dataset.k]=(v==='true'?true:v==='false'?false:(isNaN(+v)||v===''?v:+v));save();[].forEach.call(sg.children,function(b){b.classList.toggle('sel',b===t)})}
});

/* ---------- pointer: tap + drag ---------- */
var drag=null,tb=$('table');
function srcOfEl(el){var l=loc[el.dataset.id];if(!l||l.t==='f')return null;if(l.t==='c')return {t:'c',i:l.i};return {t:'k',i:l.i,idx:l.idx}}
function dstAt(x,y,card){
  if(y<G.tabY-4){
    for(var j=0;j<G.nTop;j++){var xx=G.xt(j);if(x>=xx-G.gap/2-2&&x<=xx+G.w*G.ts+G.gap/2+2){
      if(j<G.N){var fe=-1;for(var c=0;c<S.cells.length;c++)if(!S.cells[c]){fe=c;break}return {t:'c',i:S.cells[j]?(fe<0?j:fe):j}}
      return {t:'f',i:card.joker?0:card.s}}}
    var best=0,bd=1e9;for(var q=0;q<G.nTop;q++){var dd=Math.abs(x-(G.xt(q)+G.w*G.ts/2));if(dd<bd){bd=dd;best=q}}
    if(best<G.N){var fe2=-1;for(var c2=0;c2<S.cells.length;c2++)if(!S.cells[c2]){fe2=c2;break}return {t:'c',i:fe2<0?best:fe2}}
    return {t:'f',i:card.joker?0:card.s};
  }
  var ci=Math.floor((x-G.xc(0)+G.gap/2)/(G.w+G.gap));if(ci<0||ci>=S.cols.length)return null;return {t:'k',i:ci};
}

/* ---------- long-press: choose destination ---------- */
var lpT=null;
function lpName(c){return c.joker?'Wild':RK[c.r]+SUITS[c.s]}
function lpClose(){var b=document.getElementById('lpbox');if(b)b.classList.remove('on');modalOpen=false;sel=null;render()}
function lpOpen(src){
  var cs=srcCards(src);if(!cs.length)return;var opts=[],i;
  for(i=0;i<4;i++){var d={t:'f',i:i};if(legal(src,d))opts.push([d,'Foundation '+(i+1)])}
  for(i=0;i<S.cols.length;i++){var d2={t:'k',i:i};if(legal(src,d2)){var p=S.cols[i];opts.push([d2,p.length?'On '+lpName(p[p.length-1]):'Empty column '+(i+1)])}}
  if(cs.length===1&&src.t==='k')for(i=0;i<S.cells.length;i++){var d3={t:'c',i:i};if(legal(src,d3))opts.push([d3,'Free cell '+(i+1)])}
  if(!opts.length){toast('No legal place for that card');return}
  var b=document.getElementById('lpbox');if(!b){b=document.createElement('div');b.id='lpbox';document.body.appendChild(b)}
  b.innerHTML='<h4>Place '+lpName(cs[0])+(cs.length>1?' +'+(cs.length-1):'')+' where?</h4><div class="lpb"></div>';
  var w=b.querySelector('.lpb');
  opts.forEach(function(o){var bt=document.createElement('button');bt.textContent=o[1];bt.onclick=function(ev){ev.stopPropagation();lpClose();doMove(src,o[0])};w.appendChild(bt)});
  var x=document.createElement('button');x.className='x';x.textContent='Cancel';x.onclick=function(ev){ev.stopPropagation();lpClose()};w.appendChild(x);
  b.classList.add('on');modalOpen=true;
}
tb.addEventListener('pointerdown',function(e){
  if(!S||S.over||menuOpen||modalOpen)return;
  var r=tb.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,el=e.target.closest('.card'),src=el?srcOfEl(el):null;
  drag={x0:x,y0:y,x:x,y:y,src:src,el:el,slot:e.target.closest('.slot'),moving:false,cards:[]};
  if(src&&!S.wildMode){var cs=srcCards(src);if(cs.length&&(src.t==='c'||runOk(S.cols[src.i],src.idx)))drag.cards=cs.map(function(c){return {c:c,el:els[c.id],p:pos[c.id]}})}
  try{tb.setPointerCapture(e.pointerId)}catch(err){}
  clearTimeout(lpT);if(ST.ask&&src&&!S.wildMode){var dd=drag;lpT=setTimeout(function(){if(drag===dd&&!dd.moving){dd.lp=true;dd.cards.forEach(function(k){k.el.classList.remove('drag')});try{navigator.vibrate&&navigator.vibrate(15)}catch(z){}lpOpen(dd.src)}},450)}
});
tb.addEventListener('pointermove',function(e){
  if(!drag)return;var r=tb.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;drag.x=x;drag.y=y;
  if(drag.lp)return;if(!drag.moving&&Math.hypot(x-drag.x0,y-drag.y0)>8&&drag.cards.length){clearTimeout(lpT);drag.moving=true;drag.cards.forEach(function(d){d.el.classList.add('drag');d.el.style.zIndex=900+(+d.el.style.zIndex)})}
  if(drag.moving)drag.cards.forEach(function(d){d.el.style.transform='translate('+(d.p.x+x-drag.x0)+'px,'+(d.p.y+y-drag.y0)+'px) scale('+d.p.s+')'});
});
function endDrag(e){
  clearTimeout(lpT);if(!drag)return;var d=drag;drag=null;if(d.lp)return;
  if(d.moving){
    d.cards.forEach(function(k){k.el.classList.remove('drag')});
    var ref=d.cards[0],cx=ref.p.x+d.x-d.x0+G.w*ref.p.s/2,cy=ref.p.y+d.y-d.y0+G.h*ref.p.s*.35,dst=dstAt(cx,cy,ref.c);
    if(dst&&legal(d.src,dst))doMove(d.src,dst);else{if(dst)shake(ref.c.id);sel=null;render()}
    return}
  if(e.type==='pointercancel')return;
  if(d.src){tapAt(d.src);return}
  if(d.el){var l=loc[d.el.dataset.id];if(l&&l.t==='f'&&sel){var cd=srcCards(sel)[0];if(cd&&legal(sel,{t:'f',i:cd.joker?0:cd.s}))doMove(sel,{t:'f',i:cd.joker?0:cd.s})}else if(sel){sel=null;render()}return}
  if(d.slot&&sel){
    var id=d.slot.id.slice(2),ty=id[0],ix=+id.slice(1),cd2=srcCards(sel)[0],dst2=ty==='k'?{t:'k',i:ix}:ty==='c'?{t:'c',i:ix}:{t:'f',i:cd2&&!cd2.joker?cd2.s:ix};
    if(legal(sel,dst2)){doMove(sel,dst2);return}sel=null;render();return}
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
  if(!S||menuOpen||modalOpen)return;
  if(cfg.mode==='rush'&&TM.running){TM.left-=dt;if(TM.left<=0){TM.left=0;rushEnd()}else hud();return}
  if(S.over||cfg.mode==='zen'||S.moves===0)return;
  if(cfg.mode==='time'){TIME-=dt;if(TIME<=0){TIME=0;endGame('time');return}}else TIME+=dt;
  hud();
},250);


/* ---------- in-game board switcher ---------- */
var LOCKED_MODES=['daily','puzzle','gauntlet','chaos'],pickerOpen=false;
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
window.__scoreInfo=function(){if(!S||!S.won||['zen','rush','chaos','gauntlet','puzzle','time'].indexOf(cfg.mode)>=0)return null;var b=BOARDS[cfg.board];return {ref:S,bucket:b&&b.name?b.name:'Standard',metric:'moves',low:1,value:S.moves+(cfg.mode==='miser'?S.undos*5:0),par:115}};
if(location.hash==='#test')window.__T={get S(){return S},get cfg(){return cfg},setCfg:function(o){cfg=Object.assign({},ST,o)},deal:deal,doMove:doMove,legal:legal,allMoves:allMoves,srcCards:srcCards,BOARDS:BOARDS,PUZ:PUZ,runOk:runOk,limit:limit,undo:undo,hint:hint,startGame:startGame,ST:ST,dests:dests,tapAt:tapAt,realFound:realFound,PUZSET:function(i,s){PUZ[i].seed=s}};
cfg=Object.assign({},ST);document.body.classList.toggle('four',!!cfg.four);
if(window.__AUTOPLAY){window.__AUTOPLAY=false;window.__rnd&&window.__rnd();startGame()}else openMenu();
})();
