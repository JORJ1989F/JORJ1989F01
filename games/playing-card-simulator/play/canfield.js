var U={
 top:function(S,p){var a=S.p[p];return a[a.length-1]},
 red:function(c){return c.s===1||c.s===2},
 down:function(a,b,mode,wrap){if(!(b.r-1===a.r||(wrap&&b.r===1&&a.r===13)))return false;if(mode==='suit')return a.s===b.s;if(mode==='alt')return U.red(a)!==U.red(b);return true},
 seq:function(arr,i,mode,wrap){if(!arr[i]||!arr[i].up)return false;for(var k=i;k<arr.length-1;k++){if(!arr[k+1].up||!U.down(arr[k+1],arr[k],mode,wrap))return false}return true},
 found:function(S,cs,dst){if(cs.length!==1)return false;var a=S.p[dst],c=cs[0];if(!a.length)return c.r===1;var t=a[a.length-1];return t.s===c.s&&c.r===t.r+1},
 fcount:function(S){var n=0;for(var k in S.p)if(S.kind[k]==='f')n+=S.p[k].length;return n},
 lv:function(i,n){return i<n*.25?'Easy':i<n*.55?'Medium':i<n*.8?'Hard':'Expert'},
 boards:function(list){return list.map(function(b,i){var o=b[2]||{};o.n=b[0];o.lv=b[1]||U.lv(i,list.length);return o})},
 fslots:function(n,x0,row){var o=[];for(var i=0;i<n;i++)o.push({id:'f'+i,k:'f',x:x0+i,row:row==null?0:row,label:'A'});return o},
 tslots:function(n,x0,row,k){var o=[];for(var i=0;i<n;i++)o.push({id:'t'+i,k:k||'tab',x:x0+i,row:row==null?1:row});return o},
 /* a complete K..A same-suit run sitting at the end of a pile */
 runAt:function(a){if(a.length<13)return false;var n=a.length;for(var k=0;k<13;k++){var c=a[n-1-k];if(!c.up||c.r!==k+1||c.s!==a[n-1].s)return false}return true},
 removeRuns:function(S,cnt){var got=0;for(var k in S.p){if(S.kind[k]!=='tab')continue;var a=S.p[k];while(U.runAt(a)){var r=a.splice(a.length-13);r.forEach(function(c){S.p.f0.push(c)});S.x.runs++;got++}}return got},
 spread:function(deck,n,rows,x){/* deal rows (+x extra in first columns) */var out=[];for(var i=0;i<n;i++)out.push([]);var k=0;for(var i2=0;i2<n;i2++){var m=rows+(i2<(x||0)?1:0);for(var j=0;j<m;j++)out[i2].push(deck[k++])}return {cols:out,used:k}}
};

var NB_=[
 ['Canfield Gentle',0,{R:8,T:4,b:'alt'}],['Canfield Easy',0,{R:9,T:4,b:'alt'}],['Colourless',0,{R:13,T:4,b:'any'}],['Rainbow',0,{R:13,T:4,b:'any'}],['Five Piles',0,{R:11,T:5,b:'alt'}],['Six Piles',0,{R:9,T:6,b:'alt'}],
 ['Chameleon',0,{R:12,T:3,b:'alt'}],['Storehouse',0,{R:12,T:4,b:'suit'}],['Storehouse · five',0,{R:11,T:5,b:'suit'}],['Little Canfield',0,{R:10,T:4,b:'alt'}],['Demon Light',0,{R:12,T:4,b:'alt'}],['Classic Canfield',0,{R:13,T:4,b:'alt'}],
 ['Rainbow · five',0,{R:13,T:5,b:'any'}],['Rainbow · six',0,{R:11,T:6,b:'any'}],['Suit Canfield',0,{R:13,T:4,b:'suit'}],['Suit · five',0,{R:12,T:5,b:'suit'}],['Suit · six',0,{R:10,T:6,b:'suit'}],
 ['Colour Canfield',0,{R:13,T:4,b:'color'}],['Colour · five',0,{R:12,T:5,b:'color'}],['Big Reserve',0,{R:15,T:4,b:'alt'}],['Huge Reserve',0,{R:16,T:4,b:'alt'}],['Big Reserve · suit',0,{R:15,T:4,b:'suit'}],
 ['Three Piles',0,{R:14,T:3,b:'alt'}],['Three Piles · suit',0,{R:14,T:3,b:'suit'}],['Grand Canfield',0,{R:16,T:3,b:'suit'}]
];
window.GM={id:'canfield',name:'Canfield',emoji:'🎰',tag:'Thirteen reserve cards, four piles and a random foundation start. Casino classic.',
 opts:[{k:'draw',l:'Stock draw',h:'',v:[[1,'1 card'],[3,'3 cards']],def:3},{k:'redeals',l:'Redeals',h:'',v:[[0,'None'],[2,'2'],[-1,'Unlimited']],def:-1},{k:'wrap',l:'Wrap King→Ace',h:'',v:[[true,'On'],[false,'Off']],def:true}],
 how:'<p>The first card turned up sets the <b>foundation rank</b>. Build the foundations <b>up</b> in suit from that rank, wrapping from King to Ace. Build the piles <b>down</b> in alternating colours (the board may change that). Only the top reserve card can move, and an empty pile is filled from the reserve automatically.</p><p>Tap the stock to draw to the waste. Boards change the reserve size, the number of piles and the build rule.</p>',
 boards:U.boards(NB_),
 layout:function(cfg,b){var cols=Math.max(b.T+1,6),tx=1+(cols-1-b.T)/2;return {cols:cols,top:true,piles:[{id:'s',k:'s',x:0,row:0},{id:'w',k:'w',x:1,row:0,fan:cfg.draw===3?3:1}].concat(U.fslots(4,cols-4,0)).concat([{id:'r0',k:'r',x:0,row:1}]).concat(U.tslots(b.T,tx))}},
 deal:function(S,cfg,b,rng){var deck=SOLU.shuf(SOLU.mkCards(4,[0,1,2,3],0),rng),k=0;S.x={rd:0,base:0};
  for(var i=0;i<b.R;i++){var c=deck[k++];c.up=(i===b.R-1);S.p.r0.push(c)}
  var f=deck[k++];f.up=true;S.p.f0.push(f);S.x.base=f.r;
  for(var j=0;j<b.T;j++){var t=deck[k++];t.up=true;S.p['t'+j].push(t)}
  while(k<deck.length){S.p.s.push(deck[k++])}},
 total:function(){return 52},
 pick:function(S,p,i){var a=S.p[p],kd=S.kind[p];if(kd==='r'||kd==='w')return i===a.length-1;if(kd==='tab'){return U.seq(a,i,S.b.b==='color'?'any':S.b.b,S.cfg.wrap)&&colorOk(a,i,S)}return false},
 drop:function(S,src,i,dst){var kd=S.kind[dst],cs=S.p[src].slice(i);
  if(kd==='f'){if(cs.length!==1)return false;var a=S.p[dst],c=cs[0];if(!a.length){if(c.r!==S.x.base)return false;for(var k in S.kind)if(S.kind[k]==='f'&&S.p[k].length&&S.p[k][0].s===c.s)return false;return true}
    var t=a[a.length-1];return t.s===c.s&&(c.r===t.r+1||(S.cfg.wrap&&t.r===13&&c.r===1))}
  if(kd!=='tab')return false;var a2=S.p[dst],c2=cs[0];if(!a2.length)return S.p.r0.length===0;var t2=a2[a2.length-1];
  if(S.b.b==='color')return U.down(c2,t2,'any',S.cfg.wrap)&&U.red(c2)===U.red(t2);return U.down(c2,t2,S.b.b,S.cfg.wrap)},
 stock:function(S,pid,cfg){var s=S.p.s,w=S.p.w;if(s.length){for(var i=0;i<cfg.draw&&s.length;i++){var c=s.pop();c.up=true;w.push(c)}return true}
  if(w.length&&(cfg.redeals<0||S.x.rd<cfg.redeals)){while(w.length){var c2=w.pop();c2.up=false;s.push(c2)}S.x.rd++;return true}return false},
 canStock:function(S){return S.p.s.length>0},recycle:function(S){return S.p.w.length&&(S.cfg.redeals<0||S.x.rd<S.cfg.redeals)},
 post:function(S){var r=S.p.r0;for(var k in S.kind)if(S.kind[k]==='tab'&&!S.p[k].length&&r.length){var c=r.pop();c.up=true;S.p[k].push(c)}if(r.length&&!r[r.length-1].up)r[r.length-1].up=true;return null},
 done:function(S){return U.fcount(S)>=52},progress:function(S){return U.fcount(S)},same:function(a,b){return a.s===b.s}
};
function colorOk(a,i,S){if(S.b.b!=='color')return true;for(var k=i;k<a.length-1;k++){if(U.red(a[k])!==U.red(a[k+1]))return false}return true}

(function(){
"use strict";
var $=function(i){return document.getElementById(i)};
var SUITS=['♠','♥','♦','♣'],RK=['★','A','2','3','4','5','6','7','8','9','10','J','Q','K'],CH=1.4;
var GM=window.GM,KEY=GM.id,NB=GM.boards.length,NL=30;
var WORLDS=[['🌿','Meadow'],['⚓','Harbor'],['🏜️','Desert'],['❄️','Glacier'],['🏰','Castle']];
var cfg={},ST={smart:true,board:0},S=null,L=null,G=null,KM={},els={},loc={},sel=null,drag=null,menuOpen=true,modalOpen=false,pickerOpen=false,busy=false,ADV=null,tmr=null,fresh=true;
var stats={p:0,w:0,bm:0,bt:0},advP={};
GM.opts.forEach(function(o){ST[o.k]=o.def});
try{var a=JSON.parse(localStorage.getItem(KEY+'.st')||'null');if(a)for(var k in a)if(k in ST)ST[k]=a[k]}catch(e){}
try{var b=JSON.parse(localStorage.getItem(KEY+'.stats')||'null');if(b)for(var k2 in b)stats[k2]=b[k2]}catch(e){}
try{advP=JSON.parse(localStorage.getItem(KEY+'.adv')||'{}')||{}}catch(e){}
if(!(ST.board>=0&&ST.board<NB))ST.board=0;
function save(){try{localStorage.setItem(KEY+'.st',JSON.stringify(ST))}catch(e){}}
function saveS(){try{localStorage.setItem(KEY+'.stats',JSON.stringify(stats));localStorage.setItem(KEY+'.adv',JSON.stringify(advP))}catch(e){}}
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function toast(t){var e=$('toast');e.textContent=t;e.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(function(){e.classList.remove('on')},1700)}
function modal(title,sub,btns,big){var m=$('modal');m.innerHTML='<div class="box"><h2>'+title+'</h2>'+(big?'<div class="big">'+big+'</div>':'')+'<div class="sub">'+sub+'</div><div class="mbtns"></div></div>';var bt=m.querySelector('.mbtns');
  btns.forEach(function(b){var x=document.createElement('button');x.textContent=b.l;if(b.p)x.className='pri';x.onclick=function(){closeModal();b.f&&b.f()};bt.appendChild(x)});m.classList.add('on');modalOpen=true}
function closeModal(){$('modal').classList.remove('on');modalOpen=false}
function fmt(t){t=Math.max(0,Math.floor(t));return Math.floor(t/60)+':'+('0'+t%60).slice(-2)}
function red(c){return c.s===1||c.s===2}
/* ---------- cards ---------- */
var cid=0;
function mkCards(runs,suitsUsed,up){var out=[];for(var k=0;k<runs;k++){var s=suitsUsed[k%suitsUsed.length];for(var r=1;r<=13;r++)out.push({id:'c'+(++cid),r:r,s:s,up:!!up})}return out}
function shuf(a,rng){for(var i=a.length-1;i>0;i--){var j=Math.floor(rng()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
window.SOLU={mkCards:mkCards,shuf:shuf,red:red};
/* ---------- state ---------- */
function snap(){return JSON.stringify({p:S.p,x:S.x,m:S.moves})}
function restore(j){var o=JSON.parse(j);S.p=o.p;S.x=o.x;S.moves=o.m}
function newGame(opt){
  opt=opt||{};ADV=opt.adv||null;closeMenu();closeModal();pickerOpen=false;$('picker').classList.remove('on');sel=null;drag=null;busy=false;
  cfg=Object.assign({},ST);var b;
  if(ADV){var lv=advLevel(ADV.i);cfg.board=lv.board;b=GM.boards[cfg.board];ADV.lv=lv}else b=GM.boards[cfg.board];
  var seed=opt.seed||(ADV?(ADV.i+1)*7919+(ADV.re||0)*104729:Math.floor(Math.random()*1e9));
  S={p:{},x:{},moves:0,hist:[],t0:Date.now(),over:false,anim:true,seed:seed,undos:0};
  L=GM.layout(cfg,b);KM={};L.piles.forEach(function(p){S.p[p.id]=[];KM[p.id]=p.k});S.kind=KM;S.cfg=cfg;S.b=b;
  GM.deal(S,cfg,b,mulberry(seed));
  var n=0;L.piles.forEach(function(p){n+=S.p[p.id].length});S.total=GM.total?GM.total(S,cfg,b):n;
  if(ADV){var f=ADV.lv.frac,u=GM.unit||1;S.target=f>=1?S.total:Math.max(u>1?u:4,Math.round(S.total*f/u)*u)}
  fresh=false;Object.keys(els).forEach(function(id){els[id].remove()});els={};
  layout();render();try{window.__dealSnd&&window.__dealSnd()}catch(e){}
  clearInterval(tmr);tmr=setInterval(function(){if(S&&!S.over&&!menuOpen)hud()},1000);
  if(ADV&&!opt.quiet)toast('Level '+(ADV.i+1)+': '+goalText());
}
function advLevel(i){var w=Math.floor(i/6),j=i%6,fr=[.3,.42,.55,.68,.8,1][j];
  return {w:w,j:j,board:Math.min(NB-1,Math.round(i*(NB-1)/(NL-1))),frac:fr,limit:(j===2||j===4)?-1:0}}
function goalText(){if(!ADV)return '';var t=ADV.lv.frac>=1?'Win the game':'Clear '+S.target+' of '+S.total+' cards';var lim=moveLimit();return t+(lim?' in '+lim+' moves':'')}
function moveLimit(){if(!ADV||!S)return 0;var lv=ADV.lv;if(!lv.limit)return 0;return Math.round(S.total*(3.4-ADV.i*.04))}
function progress(){return GM.progress(S)}
/* ---------- layout ---------- */
function layout(){
  if(!S||!L)return;var t=$('table'),tw=t.clientWidth,th=t.clientHeight;if(!tw||!th)return;
  var cols=L.cols,pad=6,gap=cols>10?3:5,top=!!L.top;
  var w=Math.min((tw-2*pad-(cols-1)*gap)/cols,104);w=Math.min(w,(th-2*pad)/(CH*(top?3.5:3.1)));
  var h=w*CH,x0=(tw-(cols*w+(cols-1)*gap))/2,y0=pad,y1=top?pad+h+gap+8:pad;
  G={w:w,h:h,gap:gap,pad:pad,x0:x0,y0:y0,y1:y1,tw:tw,th:th,px:function(p){return x0+p.x*(w+gap)},py:function(p){return p.row===0?y0:y1}};
  t.querySelectorAll('.slot,.badge').forEach(function(e){e.remove()});
  L.piles.forEach(function(p){var e=document.createElement('div');e.className='slot '+(p.k==='f'?'f ':p.k==='s'?'stock ':'');e.id='s_'+p.id;e.dataset.slot=p.id;e.style.cssText='left:'+G.px(p)+'px;top:'+G.py(p)+'px;width:'+w+'px;height:'+h+'px;font-size:'+Math.max(14,w*.42)+'px';e.textContent=p.label||'';t.insertBefore(e,t.firstChild)});
  Object.keys(els).forEach(function(id){sizeEl(els[id])});
}
function sizeEl(e){e.style.width=G.w+'px';e.style.height=G.h+'px';e.style.fontSize=G.w+'px'}
function makeEl(c){var el=document.createElement('div');el.className='card down';el.dataset.id=c.id;el.innerHTML='<div class="face s'+c.s+'"><div class="corner"><b>'+RK[c.r]+'</b><i>'+SUITS[c.s]+'</i></div><div class="pip">'+SUITS[c.s]+'</div></div><div class="back"></div>';return el}
function setCard(c,x,y,z,where,delay){
  var el=els[c.id];
  if(!el){el=els[c.id]=makeEl(c);sizeEl(el);var sp=L.piles[0];el.style.transform='translate('+(G.tw/2)+'px,'+(-G.h)+'px)';$('table').appendChild(el);void el.offsetWidth}
  el.style.transitionDelay=delay?delay+'ms':'';el.style.transform='translate('+Math.round(x)+'px,'+Math.round(y)+'px)';el.style.zIndex=z;
  el.classList.toggle('down',!c.up);loc[c.id]=where;
}
function render(){
  if(!S||!G)return;loc={};var seen={},n=0,pi=0;
  L.piles.forEach(function(p){
    var arr=S.p[p.id],x=G.px(p),y0=G.py(p);pi++;
    if(p.k==='tab'||p.k==='r'){
      var avail=G.th-y0-G.pad,up=p.k==='r'?.2:.36,dn=p.k==='r'?.2:.15;
      var offs=arr.map(function(c,i){return i===arr.length-1?0:(c.up?up*G.h:dn*G.h)}),sum=offs.reduce(function(a,b){return a+b},0),f=sum>avail-G.h?Math.max(.3,(avail-G.h)/sum):1,y=y0;
      arr.forEach(function(c,i){setCard(c,x,y,10+i,{p:p.id,i:i},S.anim?n*14:0);n++;seen[c.id]=1;y+=offs[i]*f})
    }else if(p.k==='w'){
      var fan=p.fan||1,len=arr.length;arr.forEach(function(c,i){var k=Math.max(0,i-(len-fan));setCard(c,x+k*G.w*.3,y0,100+i,{p:p.id,i:i},0);seen[c.id]=1})
    }else{
      arr.forEach(function(c,i){setCard(c,x,y0,1+i,{p:p.id,i:i},S.anim?n*10:0);n++;seen[c.id]=1})
    }
    var se=$('s_'+p.id);if(se){var lab=p.label||'';if(p.k==='s')lab=arr.length?'':(GM.recycle&&GM.recycle(S)?'↻':'✕');se.textContent=arr.length&&p.k!=='f'?'':lab;se.classList.toggle('hint',false)}
  });
  Object.keys(els).forEach(function(id){if(!seen[id]){els[id].remove();delete els[id]}});
  S.anim=false;badges();
  Object.keys(els).forEach(function(id){els[id].classList.remove('sel')});
  if(sel)S.p[sel.p].slice(sel.i).forEach(function(c){els[c.id]&&els[c.id].classList.add('sel')});
  $('bUndo').disabled=!S.hist.length||S.over;$('bHint').disabled=S.over;$('bAuto').style.display=GM.noAuto?'none':'';$('bAuto').disabled=S.over;
  hud();
}
function badges(){$('table').querySelectorAll('.badge').forEach(function(e){e.remove()});
  L.piles.forEach(function(p){if(p.k==='s'||p.badge){var n=S.p[p.id].length;if(!n&&!p.badge)return;var b=document.createElement('div');b.className='badge';b.textContent=p.badge?(GM.badge?GM.badge(S,p.id):n):n;b.style.left=(G.px(p)+G.w-4)+'px';b.style.top=(G.py(p)-7)+'px';b.style.transform='translateX(-100%)';$('table').appendChild(b)}})}
function hud(){
  if(!S)return;var pr=progress(),tt=fmt((Date.now()-S.t0)/1000),h;
  if(ADV){var lim=moveLimit();h=[['Level',(ADV.i+1)+'/'+NL],['Goal',Math.min(pr,S.target)+'/'+S.target],['Moves',S.moves+(lim?'/'+lim:'')]]}
  else h=[['Done',pr+'/'+S.total],['Moves',S.moves],['Time',tt]];
  $('hud').innerHTML=h.map(function(x,i){var w=(x[0]==='Moves'&&moveLimit()&&S.moves>moveLimit()*.9);return '<div class="cell"><small>'+x[0]+'</small><b'+(w?' class="warn"':'')+'>'+x[1]+'</b></div>'}).join('');
  var bb=$('boardbar');bb.style.display='flex';
  if(ADV){$('bbPick').textContent='🗺️ '+WORLDS[ADV.lv.w][0]+' '+WORLDS[ADV.lv.w][1]+' · '+goalText();$('bbPick').dataset.mode='adv';$('bbRand').style.display='none'}
  else{$('bbPick').textContent='⇄ '+GM.boards[cfg.board].n+' · change board';$('bbPick').dataset.mode='board';$('bbRand').style.display=''}
}
/* ---------- moves ---------- */
function topCards(src,i){return S.p[src].slice(i)}
function doMove(src,i,dst,quiet){
  S.hist.push(snap());if(S.hist.length>400)S.hist.shift();
  var cs=S.p[src].splice(i);cs.forEach(function(c){S.p[dst].push(c)});S.moves++;sel=null;
  try{window.__sfx&&window.__sfx.flick&&window.__sfx.flick()}catch(e){}
  after();
}
function after(){
  L.piles.forEach(function(p){if(p.k==='tab'&&GM.flip!==false){var a=S.p[p.id];if(a.length&&!a[a.length-1].up)a[a.length-1].up=true}});
  var msg=GM.post&&GM.post(S,cfg);if(msg)toast(msg);
  L.piles.forEach(function(p){if(p.k==='tab'&&GM.flip!==false){var a=S.p[p.id];if(a.length&&!a[a.length-1].up)a[a.length-1].up=true}});
  render();check();
}
function check(){
  if(S.over)return;var pr=progress();
  if(GM.done(S)){finish(true);return}
  if(ADV&&pr>=S.target&&ADV.lv.frac<1){finish(true);return}
  var lim=moveLimit();if(lim&&S.moves>=lim){finish(false,'move')}
}
function finish(win,why){
  S.over=true;clearInterval(tmr);var sec=Math.floor((Date.now()-S.t0)/1000);
  if(ADV){
    if(win){var lim=moveLimit()||S.total*3,st=1+(S.moves<=lim*.7?1:0)+(sec<=S.total*5?1:0);var old=advP[ADV.i]||0;if(st>old)advP[ADV.i]=st;stats.p++;stats.w++;saveS();
      var nx=ADV.i+1<NL;modal('Level '+(ADV.i+1)+' complete! 🎉','Moves '+S.moves+' · Time '+fmt(sec),[nx?{l:'Next level →',p:1,f:function(){newGame({adv:{i:ADV.i+1}})}}:{l:'Replay',p:1,f:function(){newGame({adv:{i:ADV.i}})}},{l:'Retry level',f:function(){newGame({adv:{i:ADV.i}})}},{l:'Menu',f:openMenu}],'★'.repeat(st)+'☆'.repeat(3-st))}
    else{stats.p++;saveS();modal('Out of moves','You used all '+moveLimit()+' moves.',[{l:'Retry',p:1,f:function(){newGame({adv:{i:ADV.i}})}},{l:'New deal',f:function(){newGame({adv:{i:ADV.i,re:(ADV.re||0)+1}})}},{l:'Menu',f:openMenu}])}
    return}
  if(win){stats.p++;stats.w++;if(!stats.bm||S.moves<stats.bm)stats.bm=S.moves;if(!stats.bt||sec<stats.bt)stats.bt=sec;saveS();
    modal('You win! 🎉','Moves '+S.moves+' · Time '+fmt(sec),[{l:'Play again',p:1,f:function(){newGame()}},{l:'Change board',f:openPicker},{l:'Menu',f:openMenu}],'♠ ♥ ♦ ♣')}
}
function undo(){if(!S||!S.hist.length||S.over)return;restore(S.hist.pop());S.undos++;sel=null;render()}
function tapStock(pid){
  if(!GM.stock)return false;S.hist.push(snap());var r=GM.stock(S,pid,cfg);
  if(!r){S.hist.pop();if(typeof r==='string')toast(r);return false}
  S.moves++;try{window.__sfx&&window.__sfx.flick&&window.__sfx.flick()}catch(e){}if(typeof r==='string')toast(r);after();return true}
function legal(src,i,dst){return src!==dst&&S.p[src].length>i&&GM.pick(S,src,i)&&GM.drop(S,src,i,dst)}
function destScore(src,i,dst){var k=KM[dst],e=S.p[dst].length===0,sc=0;if(k==='f')sc=100;else if(k==='tab'||k==='r'){sc=e?(i===0&&KM[src]==='tab'?-50:5):20;if(i>0&&!S.p[src][i-1].up)sc+=30;if(i>0&&S.p[src][i-1].up&&GM.same&&GM.same(S.p[src][i-1],S.p[src][i]))sc-=15}else if(k==='c')sc=1;else sc=2;return sc}
function allMoves(){var out=[];L.piles.forEach(function(p){if(p.k==='s'||p.k==='f'&&!GM.fromF)return;var arr=S.p[p.id];for(var i=0;i<arr.length;i++){if(!arr[i].up)continue;if(!GM.pick(S,p.id,i))continue;L.piles.forEach(function(q){if(q.id===p.id||q.k==='s')return;if(GM.drop(S,p.id,i,q.id))out.push({s:p.id,i:i,d:q.id,sc:destScore(p.id,i,q.id)})})}});return out}
function bestMove(src,i){var best=null;L.piles.forEach(function(q){if(q.id===src||q.k==='s')return;if(!GM.drop(S,src,i,q.id))return;var sc=destScore(src,i,q.id);if(!best||sc>best.sc)best={d:q.id,sc:sc}});return best}
function hint(){
  if(!S||S.over)return;var ms=allMoves().filter(function(m){return m.sc>-40}).sort(function(a,b){return b.sc-a.sc}),m=ms[0];
  clearHint();
  if(!m){if(GM.stock&&GM.canStock&&GM.canStock(S)){var sp=L.piles.filter(function(p){return p.k==='s'})[0];var e=$('s_'+sp.id);e&&e.classList.add('hint');toast('Try the stock');return}toast('No moves left — undo or start a new deal');return}
  S.p[m.s].slice(m.i).forEach(function(c){els[c.id]&&els[c.id].classList.add('hint')});var se=$('s_'+m.d);se&&se.classList.add('hint');
  setTimeout(clearHint,2600)}
function clearHint(){$('table').querySelectorAll('.hint').forEach(function(e){e.classList.remove('hint')})}
function autoPlay(){
  if(!S||S.over||busy)return;busy=true;var n=0;
  (function step(){
    if(!S||S.over||n++>260){busy=false;return}
    var mv=null;L.piles.forEach(function(p){if(mv||p.k==='s'||p.k==='f')return;var a=S.p[p.id];if(!a.length)return;var i=a.length-1;L.piles.forEach(function(q){if(!mv&&q.k==='f'&&GM.pick(S,p.id,i)&&GM.drop(S,p.id,i,q.id))mv=[p.id,i,q.id]})});
    if(mv){doMove(mv[0],mv[1],mv[2]);setTimeout(step,110)}else{busy=false;if(n<=1)toast('Nothing to send up')}})();
}
/* ---------- input ---------- */
function tp(e){var r=$('table').getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top}}
function pileRect(p){var x=G.px(p),y=G.py(p),a=S.p[p.id],h=G.h;if((p.k==='tab'||p.k==='r')&&a.length){var lc=els[a[a.length-1].id];if(lc){var m=/translate\(([-\d.]+)px,\s*([-\d.]+)px\)/.exec(lc.style.transform);if(m)h=(+m[2])-y+G.h}}return {x:x,y:y,w:G.w,h:Math.max(G.h,h)}}
$('table').addEventListener('pointerdown',function(e){
  if(menuOpen||modalOpen||S&&S.over||busy||!S)return;if(e.target.closest('.badge'))return;
  var cEl=e.target.closest('.card'),sl=e.target.closest('.slot');clearHint();
  if(cEl){var lo=loc[cEl.dataset.id];if(!lo)return;
    drag={id:cEl.dataset.id,p:lo.p,i:lo.i,x:e.clientX,y:e.clientY,go:false,pid:e.pointerId,can:S.p[lo.p][lo.i].up&&KM[lo.p]!=='s'&&GM.pick(S,lo.p,lo.i)};
    try{$('table').setPointerCapture(e.pointerId)}catch(x){}
  }else if(sl){drag={slot:sl.dataset.slot,x:e.clientX,y:e.clientY,go:false,pid:e.pointerId,can:false}}
});
$('table').addEventListener('pointermove',function(e){
  if(!drag||!drag.can||drag.pid!==e.pointerId)return;
  var dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(!drag.go){if(Math.hypot(dx,dy)<8)return;drag.go=true;drag.cs=S.p[drag.p].slice(drag.i);drag.pos=drag.cs.map(function(c){var el=els[c.id],m=/translate\(([-\d.]+)px,\s*([-\d.]+)px\)/.exec(el.style.transform);el.classList.add('drag');el.style.zIndex=3000+drag.cs.indexOf(c);el.style.transitionDelay='';return [+m[1],+m[2]]})}
  drag.cs.forEach(function(c,k){els[c.id].style.transform='translate('+Math.round(drag.pos[k][0]+dx)+'px,'+Math.round(drag.pos[k][1]+dy)+'px)'});drag.dx=dx;drag.dy=dy;
});
function endDrag(e,cancel){
  var d=drag;drag=null;if(!d||d.pid!==e.pointerId)return;try{$('table').releasePointerCapture(e.pointerId)}catch(x){}
  if(d.go){
    d.cs.forEach(function(c){els[c.id].classList.remove('drag')});
    if(cancel){render();return}
    var fx=d.pos[0][0]+(d.dx||0),fy=d.pos[0][1]+(d.dy||0),best=null,ba=0;
    L.piles.forEach(function(p){if(p.id===d.p||p.k==='s')return;var r=pileRect(p),ox=Math.max(0,Math.min(fx+G.w,r.x+r.w)-Math.max(fx,r.x)),oy=Math.max(0,Math.min(fy+G.h,r.y+r.h)-Math.max(fy,r.y)),a=ox*oy;if(a>ba&&a>G.w*G.h*.18&&GM.drop(S,d.p,d.i,p.id)){ba=a;best=p.id}});
    if(best)doMove(d.p,d.i,best);else{var el=els[d.cs[0].id];el&&el.firstChild&&el.firstChild.classList.add('shake');render();setTimeout(function(){document.querySelectorAll('.face.shake').forEach(function(f){f.classList.remove('shake')})},350)}
    return}
  if(cancel)return;
  /* tap */
  if(d.slot){var sid=d.slot;if(KM[sid]==='s'){tapStock(sid);return}if(sel&&legal(sel.p,sel.i,sid)){doMove(sel.p,sel.i,sid);return}sel=null;render();return}
  var lo={p:d.p,i:d.i};
  if(KM[lo.p]==='s'){tapStock(lo.p);return}
  if(sel&&sel.p!==lo.p&&legal(sel.p,sel.i,lo.p)){doMove(sel.p,sel.i,lo.p);return}
  if(!d.can){sel=null;render();return}
  if(ST.smart){var bm=bestMove(lo.p,lo.i);if(bm&&bm.sc>-40){doMove(lo.p,lo.i,bm.d);return}toast(nomove());var el2=els[S.p[lo.p][lo.i].id];el2&&el2.firstChild&&el2.firstChild.classList.add('shake');setTimeout(function(){document.querySelectorAll('.face.shake').forEach(function(f){f.classList.remove('shake')})},350);return}
  if(sel&&sel.p===lo.p&&sel.i===lo.i)sel=null;else sel={p:lo.p,i:lo.i};render();
}
function nomove(){return 'No move for that card'}
$('table').addEventListener('pointerup',function(e){endDrag(e,false)});
$('table').addEventListener('pointercancel',function(e){endDrag(e,true)});
$('bUndo').onclick=undo;$('bHint').onclick=hint;$('bAuto').onclick=autoPlay;$('bMenu').onclick=openMenu;
$('bNew').onclick=function(){if(ADV)newGame({adv:{i:ADV.i,re:(ADV.re||0)+1}});else newGame()};
/* ---------- menu ---------- */
function lvOpen(i){return i===0||advP[i-1]>0||advP[i]>0}
function openMenu(){
  menuOpen=true;var h='<div class="mscroll"><div class="mwrap"><h1>'+GM.emoji+' '+GM.name+'</h1><p class="tag">'+GM.tag+'</p>';
  h+='<div class="row cur"><div class="seg" id="curseg">'+(S&&!S.over&&!fresh?'<button id="mResume">▶ Resume</button>':'')+'<button id="mQuick">🎲 New deal</button><button id="mAdv">🗺️ Adventure</button></div></div>';
  h+=acc('Settings',GM.opts.map(function(o){return rowH(o.k,o.l,o.h,o.v)}).join('')+rowH('smart','Tap to move','Tap a card to send it to the best place',[[true,'On'],[false,'Off']]),true);
  h+=acc('Boards · '+NB,'<div class="bgrid" id="mgrid">'+boardGrid()+'</div>',false);
  h+=acc('Adventure · '+NL+' levels','<div id="advbody">'+advHtml()+'</div>',false);
  h+='<h2>Record</h2><div class="stats"><div class="stat"><small>Played</small><b>'+stats.p+'</b></div><div class="stat"><small>Wins</small><b>'+stats.w+'</b></div><div class="stat"><small>Best moves</small><b>'+(stats.bm||'—')+'</b></div></div>';
  h+='<details><summary>How to play</summary>'+GM.how+'</details><div style="height:10px"></div></div></div>';
  h+='<div class="startbar"><button class="pri" id="mStart">'+(S&&!S.over&&!fresh?'New game':'Play')+'</button></div>';
  $('menu').innerHTML=h;$('menu').classList.add('on')}
function acc(t,body,open){return '<div class="acc'+(open?' open':'')+'"><button class="acc-h">'+t+'<i>▶</i></button><div class="acc-b">'+body+'</div></div>'}
function rowH(k,l,hn,v){return '<div class="row"><div class="lab"><b>'+l+'</b><small>'+(hn||'')+'</small></div><div class="seg" data-k="'+k+'">'+v.map(function(o){return '<button data-v="'+o[0]+'"'+(String(ST[k])===String(o[0])?' class="sel"':'')+'>'+o[1]+'</button>'}).join('')+'</div></div>'}
function boardGrid(){return GM.boards.map(function(b,i){return '<button class="bd2'+(ST.board===i?' sel':'')+'" data-board="'+i+'"><b>'+b.n+'</b><small>'+(b.lv||'')+'</small></button>'}).join('')}
function advHtml(){var h='',tot=0;for(var w=0;w<5;w++){h+='<div class="advw"><b>'+WORLDS[w][0]+' '+WORLDS[w][1]+'</b><div class="advg">';for(var j=0;j<6;j++){var i=w*6+j,st=advP[i]||0,ok=lvOpen(i);tot+=st;h+='<button class="lvb'+(ok?'':' lock')+'" data-lv="'+i+'"'+(ok?'':' disabled')+'><span>'+(ok?(i+1):'🔒')+'</span><em>'+(st?'★'.repeat(st):'')+'</em></button>'}h+='</div></div>'}return '<p class="tag">Each level sets a board and a goal. Clear the goal to unlock the next. Stars so far: '+tot+'/90</p>'+h}
function closeMenu(){menuOpen=false;$('menu').classList.remove('on')}
$('menu').addEventListener('click',function(e){
  var t=e.target.closest('button');if(!t)return;
  if(t.id==='mStart'){newGame();return}if(t.id==='mResume'){closeMenu();return}if(t.id==='mQuick'){newGame();return}
  if(t.id==='mAdv'){var a=$('menu').querySelectorAll('.acc')[2];a.classList.add('open');a.scrollIntoView({behavior:'smooth',block:'start'});return}
  if(t.classList.contains('acc-h')){t.parentNode.classList.toggle('open');return}
  if(t.dataset.lv!==undefined){newGame({adv:{i:+t.dataset.lv}});return}
  if(t.dataset.board!==undefined){ST.board=+t.dataset.board;save();newGame();return}
  var sg=t.closest('.seg');if(sg&&sg.dataset.k){var v=t.dataset.v;ST[sg.dataset.k]=(v==='true'?true:v==='false'?false:(isNaN(+v)||v===''?v:+v));save();[].forEach.call(sg.children,function(b){b.classList.toggle('sel',b===t)})}
});
function openPicker(){
  if(ADV){openMenu();return}pickerOpen=true;modalOpen=true;
  $('picker').innerHTML='<div class="mscroll"><div class="mwrap"><h1>Choose a board</h1><p class="tag">'+NB+' boards, easiest first. Picking one starts a new deal.</p><div class="bgrid" id="pgrid">'+boardGrid()+'</div></div></div><div class="startbar"><button id="pClose">Close</button></div>';$('picker').classList.add('on')}
$('picker').addEventListener('click',function(e){var t=e.target.closest('button');if(!t)return;if(t.id==='pClose'){$('picker').classList.remove('on');pickerOpen=false;modalOpen=false;return}if(t.dataset.board!==undefined){ST.board=+t.dataset.board;save();$('picker').classList.remove('on');pickerOpen=false;modalOpen=false;newGame()}});
$('bbPick').onclick=function(){if(ADV)openMenu();else openPicker()};
$('bbRand').onclick=function(){var k;do{k=Math.floor(Math.random()*NB)}while(NB>1&&k===ST.board);ST.board=k;save();newGame()};
window.addEventListener('resize',function(){layout();render()});
if(window.ResizeObserver)new ResizeObserver(function(){if(S){layout();render()}}).observe($('table'));
window.__dbg={GM:GM,S:function(){return S},L:function(){return L},newGame:newGame,doMove:doMove,legal:legal,allMoves:allMoves,progress:progress,undo:undo,hint:hint,autoPlay:autoPlay,tapStock:tapStock,ST:ST,advP:advP,cfg:function(){return cfg},finish:finish};
openMenu();
})();
