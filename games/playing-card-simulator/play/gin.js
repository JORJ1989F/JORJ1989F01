var SU=['♠','♥','♦','♣'],RK=['','A','2','3','4','5','6','7','8','9','10','J','Q','K'];
function $(i){return document.getElementById(i)}
function shuf(a){for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
function mkDeck(){var d=[];for(var s=0;s<4;s++)for(var r=1;r<=13;r++)d.push({r:r,s:s,id:'c'+s+'_'+r});return d}
function cardEl(c,down){var e=document.createElement('div');e.className='card'+(down?' down':'');e.innerHTML='<div class="face s'+c.s+'"><b>'+RK[c.r]+'</b><u>'+SU[c.s]+'</u><i>'+SU[c.s]+'</i></div><div class="back"></div>';e.dataset.id=c.id;return e}
function mv(e,x,y,z){e.style.transform='translate('+Math.round(x)+'px,'+Math.round(y)+'px)';if(z!=null)e.style.zIndex=z}
function tdim(){var t=$('table');return {W:t.clientWidth,H:t.clientHeight}}
function sleep(ms){return new Promise(function(r){setTimeout(r,ms)})}
function toast(t){var e=$('toast');e.textContent=t;e.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(function(){e.classList.remove('on')},1700)}
function modal(title,sub,btns){if(window.__ADV&&window.__advWin&&/^You win/.test(String(title)))setTimeout(window.__advWin,300);var m=$('modal');m.innerHTML='<div class="mb"><h2>'+title+'</h2><p>'+sub+'</p><div class="bt"></div></div>';var bt=m.querySelector('.bt');
  btns.forEach(function(b){var x=document.createElement('button');x.textContent=b.l;if(b.p)x.className='pri';x.onclick=function(){closeModal();b.f&&b.f()};bt.appendChild(x)});m.classList.add('on');modalOpen=true}
function closeModal(){$('modal').classList.remove('on');modalOpen=false}
var modalOpen=false,menuOpen=true,ST={},GKEY='x';
function loadST(def){ST=Object.assign({},def);try{var a=JSON.parse(localStorage.getItem(GKEY+'.st')||'null');if(a)for(var k in a)if(k in ST)ST[k]=a[k]}catch(e){}if(window.__ADV&&window.__ADV.g===GKEY){var o=window.__ADV.st;for(var k2 in o)if(k2 in ST)ST[k2]=o[k2]}}
function saveST(){if(window.__ADV&&window.__ADV.g===GKEY)return;try{localStorage.setItem(GKEY+'.st',JSON.stringify(ST))}catch(e){}}
function seg(k,label,hint,opts){return '<div class="row"><div class="lab2">'+label+'</div><small>'+hint+'</small><div class="seg" data-k="'+k+'">'+opts.map(function(o){return '<button data-v="'+o[0]+'"'+(String(ST[k])===String(o[0])?' class="sel"':'')+'>'+o[1]+'</button>'}).join('')+'</div></div>'}
function handPos(n,W,H,cw){var ch=cw*1.4,per=Math.max(1,Math.floor((W-8)/(cw*.9))),rows=Math.max(1,Math.ceil(n/per)),ys=ch*.6,out=[];
  if(rows>1)per=Math.ceil(n/rows);
  for(var i=0;i<n;i++){var r=Math.floor(i/per),inRow=Math.min(per,n-r*per),k=i-r*per,step=inRow>1?Math.min(cw*1.04,(W-cw-8)/(inRow-1)):0,x0=(W-(cw+step*(inRow-1)))/2;out.push({x:x0+k*step,y:H-ch-12-(rows-1-r)*ys})}return out}
function fitRow(n,W,cw,maxStep){if(n<=1)return 0;return Math.min(maxStep,(W-cw-6)/(n-1))}
function modeList(L){return '<h2>Game mode</h2>'+L.map(function(m){return '<button class="opt'+(String(ST.mode)===m[0]?' sel':'')+'" data-mode="'+m[0]+'"><b>'+m[1]+'</b><small>'+m[2]+'</small></button>'}).join('')}
/* two-device play over the live room (needs the page shared with the other player) */
var NET={on:false,side:0,g:null,id:Math.random().toString(36).slice(2),ok:false,cb:null};
async function netJoin(code,side,cb){
  NET.cb=cb;NET.side=side;
  try{
    if(!window.claude||!window.claude.use)throw 0;
    var r=await window.claude.use('room');if(!r)throw 0;
    var g=r.join?await Promise.resolve(r.join('cgm-'+GKEY+'-'+code)):r;if(!g||!g.emit)g=r;
    NET.g=g;g.on('move',function(m){var d=m&&m.data!=null?m.data:m;if(!d||d.id===NET.id)return;NET.cb&&NET.cb(d.mv)});
    g.on('hello',function(m){var d=m&&m.data!=null?m.data:m;if(d&&d.id!==NET.id){NET.peer=true;NET.cb&&NET.cb(null,'peer');if(side===0)g.emit('hello',{id:NET.id})}});
    g.emit('hello',{id:NET.id});NET.on=true;return true;
  }catch(e){NET.on=false;return false}
}
function netSend(mv){try{NET.g&&NET.g.emit('move',{id:NET.id,mv:mv})}catch(e){}}
function menuBind(){
  $('menu').addEventListener('click',function(e){
    var t=e.target.closest('button');if(!t)return;
    if(t.id==='mStart'){startGame();return}
    if(t.dataset.mode!=null){ST.mode=t.dataset.mode;saveST();[].forEach.call($('menu').querySelectorAll('[data-mode]'),function(b){b.classList.toggle('sel',b===t)});return}
    var sg=t.closest('.seg');if(sg&&sg.dataset.k){var v=t.dataset.v;ST[sg.dataset.k]=(v==='true'?true:v==='false'?false:(isNaN(+v)?v:+v));saveST();[].forEach.call(sg.children,function(b){b.classList.toggle('sel',b===t)})}
  });
  $('bMenu').onclick=function(){openMenu()};
}

GKEY='gin';
var G=null,els={},cw=52,busy=false,COL=['#ffd75e','#5ec8ff','#ff8ad8','#9dff7a','#ff9b4a'];
loadST({target:100,ai:'normal'});
function dv(c){return c.r>10?10:c.r}
function melds(h){var m=[],n=h.length,by={},i;
  for(i=0;i<n;i++){(by[h[i].r]=by[h[i].r]||[]).push(i)}
  Object.keys(by).forEach(function(k){var g=by[k];if(g.length>=3){for(var a=0;a<g.length;a++)for(var b=a+1;b<g.length;b++)for(var c=b+1;c<g.length;c++){m.push((1<<g[a])|(1<<g[b])|(1<<g[c]));for(var d=c+1;d<g.length;d++)m.push((1<<g[a])|(1<<g[b])|(1<<g[c])|(1<<g[d]))}}});
  for(var s=0;s<4;s++){var idx={};for(i=0;i<n;i++)if(h[i].s===s)idx[h[i].r]=i;
    for(var r=1;r<=11;r++){if(idx[r]==null||idx[r+1]==null)continue;var mk=(1<<idx[r])|(1<<idx[r+1]);for(var q=r+2;q<=13&&idx[q]!=null;q++){mk|=1<<idx[q];m.push(mk)}}}
  return m}
function best(h){var m=melds(h),vals=h.map(dv),bd=0,bs=[];vals.forEach(function(v){bd+=v});
  function ded(u){var t=0;for(var i=0;i<h.length;i++)if(!((u>>i)&1))t+=vals[i];return t}
  function rec(st,u,ch){var d=ded(u);if(d<bd){bd=d;bs=ch.slice()}for(var k=st;k<m.length;k++)if(!(m[k]&u)){ch.push(m[k]);rec(k+1,u|m[k],ch);ch.pop()}}
  rec(0,0,[]);return{dw:bd,melds:bs}}
function maskCards(h,mk){return h.filter(function(c,i){return (mk>>i)&1})}
function layout(){var d=tdim();cw=Math.min(Math.max(60,d.H*.2),Math.floor((d.W-12)/6.3));$('table').style.setProperty('--cw',cw+'px')}
function hud(){$('hud').innerHTML='<div class="cell"><small>You</small><b>'+G.sc.P+'</b></div><div class="cell"><small>Computer</small><b>'+G.sc.C+'</b></div><div class="cell"><small>Stock</small><b>'+G.stock.length+'</b></div><div class="cell"><small>Goal</small><b>'+ST.target+'</b></div>'}
function say(t){$('msg').textContent=t}
function elOf(c){var e=els[c.id];if(!e){e=cardEl(c,true);$('table').appendChild(e);els[c.id]=e;var d=tdim();e.style.transition='none';mv(e,d.W/2-cw-8,(d.H-cw*1.4)/2,1);void e.offsetWidth;e.style.transition=''}return e}
function render(){
  var d=tdim(),ch=cw*1.4,seen={},hy=d.H-ch-16;
  var ord=[],colOf={};
  if(G.P.length){var b=best(G.P),used=0;b.melds.forEach(function(mk,k){maskCards(G.P,mk).sort(function(a,b){return a.r-b.r}).forEach(function(c){ord.push(c);colOf[c.id]=COL[k%COL.length]});used|=mk});
    G.P.filter(function(c,i){return !((used>>i)&1)}).sort(function(a,b){return a.r-b.r||a.s-b.s}).forEach(function(c){ord.push(c)})}
  var hp=handPos(ord.length,d.W,d.H,cw);
  ord.forEach(function(c,i){var e=elOf(c);e.classList.remove('down');e.classList.toggle('sel',G.sel===c.id);e.dataset.zone='mine';
    var bar=e.querySelector('.bar');if(colOf[c.id]){if(!bar){bar=document.createElement('div');bar.className='bar';e.appendChild(bar)}bar.style.background=colOf[c.id]}else if(bar)bar.remove();
    mv(e,hp[i].x,hp[i].y,10+i);seen[c.id]=1});
  var sc=fitRow(G.C.length,d.W,cw,cw*.4),y0=(d.W-(cw+sc*Math.max(0,G.C.length-1)))/2;
  G.C.slice().sort(function(a,b){return a.r-b.r}).forEach(function(c,i){var e=elOf(c);e.classList.toggle('down',!G.reveal);e.classList.remove('sel');e.dataset.zone='';var bar=e.querySelector('.bar');if(bar)bar.remove();mv(e,y0+i*sc,6,10+i);seen[c.id]=1});
  var my=(d.H-ch)/2-4;
  G.stock.forEach(function(c,i){var e=elOf(c);e.classList.add('down');e.dataset.zone=i===G.stock.length-1?'stock':'';mv(e,d.W/2-cw-8,my,1+(i>G.stock.length-4?i:0));e.style.opacity=i>=G.stock.length-3?1:0;seen[c.id]=1});
  G.disc.forEach(function(c,i){var e=elOf(c);e.classList.remove('down');e.dataset.zone=i===G.disc.length-1?'disc':'';mv(e,d.W/2+8,my,1+i);e.style.opacity=i>=G.disc.length-2?1:0;seen[c.id]=1});
  Object.keys(els).forEach(function(id){if(!seen[id]){els[id].remove();delete els[id]}});
  $('pS').style.cssText='left:'+(d.W/2-cw-8)+'px;top:'+my+'px;width:'+cw+'px;height:'+ch+'px';$('pD').style.cssText='left:'+(d.W/2+8)+'px;top:'+my+'px;width:'+cw+'px;height:'+ch+'px';
  $('msg').style.top=(my+ch+6)+'px';
  var sel=G.sel&&G.P.filter(function(c){return c.id===G.sel})[0],ok=G.turn==='P'&&G.step==='disc'&&sel&&!busy&&!G.over;
  $('bDisc').disabled=!ok;$('bKnock').disabled=true;$('bKnock').innerHTML='<span>✊</span>Knock';
  if(ok){var rest=G.P.filter(function(c){return c!==sel}),dw=best(rest).dw;if(dw<=10){$('bKnock').disabled=false;$('bKnock').innerHTML='<span>'+(dw===0?'🎉':'✊')+'</span>'+(dw===0?'Gin!':'Knock '+dw)}}
  $('bHint').disabled=!(G.turn==='P'&&!busy&&!G.over);
  hud();
}
function dealHand(){
  $('table').querySelectorAll('.card').forEach(function(e){e.remove()});els={};busy=false;modalOpen=false;layout();
  var d=shuf(mkDeck());G.P=[];G.C=[];G.reveal=false;G.sel=null;G.noDisc=null;
  for(var i=0;i<10;i++){G.P.push(d.pop());G.C.push(d.pop())}
  G.disc=[d.pop()];G.stock=d;G.first=G.first==='P'?'C':'P';G.turn=G.first;G.step='draw';render();
  if(G.turn==='C'){say('Computer goes first…');compTurn()}else say('Your turn: draw from the stock or take the top discard.');
}
function newMatch(){G={hands:[],sc:{P:0,C:0},first:'C',over:false,P:[],C:[],stock:[],disc:[]};$('table').querySelectorAll('.pile,.card').forEach(function(e){e.remove()});
  ['pS','pD'].forEach(function(id){var p=document.createElement('div');p.className='pile';p.id=id;$('table').appendChild(p)});dealHand()}
function sfxf(){if(window.__sfx&&window.__sfx.flick)window.__sfx.flick()}
function pdraw(zone){
  if(busy||G.over||G.turn!=='P'||G.step!=='draw')return;
  if(zone==='stock'){if(!G.stock.length)return;G.P.push(G.stock.pop());G.noDisc=null}
  else if(zone==='disc'){var c=G.disc.pop();G.P.push(c);G.noDisc=c.id}else return;
  sfxf();G.step='disc';G.sel=null;say('Now select a card to discard'+(zone==='disc'?' (not the one you took)':'')+', or knock.');render();
}
function afterDiscard(who){
  if(G.stock.length<=2){busy=true;say('');render();modal('Draw hand','The stock ran out. No points.',[{l:'Next hand',p:true,f:dealHand}]);return}
  G.turn=who==='P'?'C':'P';G.step='draw';G.sel=null;render();
  if(G.turn==='C')compTurn();else say('Your turn: draw from the stock or take the top discard.');
}
function pdisc(){
  var sel=G.sel&&G.P.filter(function(c){return c.id===G.sel})[0];if(!sel||busy||G.step!=='disc')return;
  if(sel.id===G.noDisc){toast('You can\'t discard the card you just took');return}
  G.P=G.P.filter(function(c){return c!==sel});G.disc.push(sel);sfxf();G.sel=null;afterDiscard('P');
}
function pknock(){
  var sel=G.sel&&G.P.filter(function(c){return c.id===G.sel})[0];if(!sel||busy||G.step!=='disc')return;
  var rest=G.P.filter(function(c){return c!==sel}),dw=best(rest).dw;if(dw>10)return;
  G.P=rest;G.disc.push(sel);G.sel=null;showdown('P',dw===0);
}
async function compTurn(){
  busy=true;G.turn='C';render();await sleep(900);if(G.over){return}
  var up=G.disc[G.disc.length-1],h2=G.C.concat([up]),b2=best(h2),inM=b2.melds.some(function(m){return (m>>(h2.length-1))&1}),took=false;
  if(inM){G.C.push(G.disc.pop());took=up.id;say('Computer takes the '+RK[up.r]+SU[up.s]+'.')}else{G.C.push(G.stock.pop());say('Computer draws a card.')}
  sfxf();render();await sleep(800);
  var bi=-1,bd=999,bv=-1;
  G.C.forEach(function(c,i){if(c.id===took)return;var rest=G.C.filter(function(x,j){return j!==i}),dw=best(rest).dw;if(dw<bd||(dw===bd&&dv(c)>bv)){bd=dw;bi=i;bv=dv(c)}});
  var card=G.C[bi];G.C.splice(bi,1);G.disc.push(card);
  var thr=ST.ai==='hard'?7:4;if(G.stock.length<12)thr=10;
  if(bd===0||bd<=thr){showdown('C',bd===0);return}
  sfxf();busy=false;afterDiscard('C');
}
function layoff(M,dead){var ch=true;while(ch){ch=false;for(var i=0;i<dead.length;i++){var c=dead[i];for(var k=0;k<M.length;k++){var m=M[k],set=m.every(function(x){return x.r===m[0].r});
  if(set){if(m.length<4&&c.r===m[0].r){m.push(c);dead.splice(i,1);ch=true;break}}
  else if(c.s===m[0].s){var lo=Math.min.apply(null,m.map(function(x){return x.r})),hi=Math.max.apply(null,m.map(function(x){return x.r}));if(c.r===lo-1||c.r===hi+1){m.push(c);dead.splice(i,1);ch=true;break}}}
  if(ch)break}}return dead}
async function showdown(who,gin){
  busy=true;G.reveal=true;G.turn='X';render();var k=who==='P'?G.P:G.C,o=who==='P'?G.C:G.P,kb=best(k),ob=best(o);
  say(who==='P'?'You '+(gin?'go gin!':'knock!'):'Computer '+(gin?'goes gin!':'knocks!'));await sleep(1400);
  var km=kb.melds.map(function(mk){return maskCards(k,mk)}),used=0;ob.melds.forEach(function(m){used|=m});
  var dead=o.filter(function(c,i){return !((used>>i)&1)});if(!gin)dead=layoff(km,dead);
  var odw=dead.reduce(function(a,c){return a+dv(c)},0),kdw=kb.dw,pts,to,txt;
  if(gin){pts=odw+25;to=who;txt=(who==='P'?'Gin! ':'Computer has gin. ')+'Opponent deadwood '+odw+' plus 25 bonus.'}
  else if(kdw<odw){pts=odw-kdw;to=who;txt=(who==='P'?'You':'Computer')+' knocked with '+kdw+' against '+odw+'.'}
  else{pts=kdw-odw+25;to=who==='P'?'C':'P';txt='Undercut! '+(who==='P'?'You':'Computer')+' knocked with '+kdw+' but the other hand has '+odw+'. +25 bonus.'}
  G.sc[to]+=pts;(G.hands=G.hands||[]).push({w:to,pts:pts,t:gin?'Gin':(kdw<odw?'Knock':'Undercut'),k:kdw,o:odw,P:G.sc.P,C:G.sc.C});render();
  var mine=to==='P',end=G.sc[to]>=ST.target;
  var after=function(){dealHand()};
  if(end){G.over=true;modal(mine?'You win! 🎉':'You lose','Final score: you '+G.sc.P+', computer '+G.sc.C+'.',[{l:'New match',p:true,f:function(){newMatch()}},{l:'Menu',f:openMenu}]);return}
  modal(mine?'Hand to you: +'+pts:'Hand to computer: +'+pts,txt+'<br>Score: you '+G.sc.P+', computer '+G.sc.C+' (goal '+ST.target+').',[{l:'Next hand',p:true,f:after}]);
}
$('table').addEventListener('click',function(e){
  if(busy||G.over||menuOpen||modalOpen||G.turn!=='P')return;
  var c=e.target.closest('.card'),z=c&&c.dataset.zone;
  if(!c){var p=e.target.closest('.pile');if(p)pdraw(p.id==='pS'?'stock':'disc');return}
  if(z==='stock'||z==='disc'){pdraw(z);return}
  if(z==='mine'&&G.step==='disc'){G.sel=G.sel===c.dataset.id?null:c.dataset.id;render()}
});
$('bDisc').onclick=pdisc;$('bKnock').onclick=pknock;
$('bHint').onclick=function(){
  if(busy||G.over||G.turn!=='P')return;var tg=null;
  if(G.step==='draw'){var up=G.disc[G.disc.length-1],h2=G.P.concat([up]),b2=best(h2),inM=b2.melds.some(function(m){return (m>>(h2.length-1))&1});
    tg=inM?els[up.id]:els[G.stock[G.stock.length-1].id];toast(inM?'Take the discard — it makes a meld':'Draw from the stock')}
  else{var bi=null,bd=999,bv=-1;G.P.forEach(function(c){if(c.id===G.noDisc)return;var dw=best(G.P.filter(function(x){return x!==c})).dw;if(dw<bd||(dw===bd&&dv(c)>bv)){bd=dw;bi=c;bv=dv(c)}});
    tg=els[bi.id];G.sel=bi.id;render();toast(bd<=10?'You can knock after this discard':'Discard this card')}
  if(tg){tg.classList.add('hint');setTimeout(function(){tg.classList.remove('hint')},2600)}
};
function buildOpts(){$('opts').innerHTML='<h2>Options</h2>'+seg('target','Play to','Match ends when someone reaches this score',[[50,'50'],[100,'100']])+seg('ai','Computer','Hard knocks earlier',[['normal','Normal'],['hard','Hard']])}
function openMenu(){menuOpen=true;buildOpts();$('mStart').textContent=G&&!G.over?'Resume':'Play';$('menu').classList.add('on')}
function startGame(){var res=G&&!G.over&&$('mStart').textContent==='Resume';menuOpen=false;$('menu').classList.remove('on');closeModal();if(!res)newMatch()}
menuBind();window.addEventListener('resize',function(){if(G&&G.P){layout();render()}});
buildOpts();
if(window.__AUTOPLAY){window.__AUTOPLAY=false;window.__rnd&&window.__rnd();startGame()}else openMenu();
if(location.hash==='#test')window.__T={get G(){return G},best:best,newMatch:newMatch,pdraw:pdraw,pdisc:pdisc,pknock:pknock,setSel:function(id){G.sel=id;render()}};


function openPad(){var h=(G&&G.hands)||[],rows='';h.forEach(function(r,i){rows+='<tr><td class="n">'+(i+1)+'.</td><td class="'+(r.w==='P'?'w':'')+'">'+(r.w==='P'?'+'+r.pts+'<small>'+r.t+'</small>':'·')+'</td><td class="'+(r.w==='C'?'w':'')+'">'+(r.w==='C'?'+'+r.pts+'<small>'+r.t+'</small>':'·')+'</td></tr>'});
  for(var k=h.length;k<Math.max(6,h.length+1);k++)rows+='<tr><td class="n">'+(k+1)+'.</td><td></td><td></td></tr>';
  var sc=G?G.sc:{P:0,C:0},lead=sc.P===sc.C?'All square':(sc.P>sc.C?'You lead by '+(sc.P-sc.C):'Computer leads by '+(sc.C-sc.P));
  $('sp').innerHTML='<div class="pad"><h3>Gin Rummy</h3><table><tr><th></th><th>You</th><th>Computer</th></tr>'+rows+'<tr class="tot"><td class="n">Σ</td><td>'+sc.P+'</td><td>'+sc.C+'</td></tr></table><div class="note">Playing to '+ST.target+'. '+lead+'. Hands played: '+h.length+'.<br>Gin = opponent deadwood + 25 · Undercut = difference + 25.</div><button id="spx">Back to game</button></div>';$('sp').classList.add('on')}
$('bScore').onclick=openPad;$('sp').addEventListener('click',function(e){if(e.target.id==='sp'||e.target.id==='spx')$('sp').classList.remove('on')});
