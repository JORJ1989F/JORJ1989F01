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

GKEY='bg';
/* ===== shared board-game controller: PvP on one device, MCTS computer, undo, hints, tally ===== */
var B={s:null,hist:[],ui:{},over:null,busy:false,hs:0,gn:0,t:0,lastT:0,tally:{w:[0,0],d:0,n:0,mv:0,st:0,bs:0},redo:[],pend:null,wp:null,parts:[],movesN:0,hintM:null,lastM:null,thinkT:0,state:'menu'};
var U={
 rr:function(c,x,y,w,h,r){c.beginPath();if(c.roundRect)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h)},
 disc:function(c,x,y,r,col,dark){var g=c.createRadialGradient(x-r*.35,y-r*.4,r*.1,x,y,r);g.addColorStop(0,'rgba(255,255,255,.85)');g.addColorStop(.25,col);g.addColorStop(1,dark||'rgba(0,0,0,.55)');c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,7);c.fill();c.fillStyle=g;c.globalAlpha=.9;c.beginPath();c.arc(x,y,r,0,7);c.fill();c.globalAlpha=1;c.strokeStyle='rgba(0,0,0,.35)';c.lineWidth=1;c.beginPath();c.arc(x,y,r,0,7);c.stroke()},
 ring:function(c,x,y,r,col,w){c.strokeStyle=col;c.lineWidth=w||3;c.beginPath();c.arc(x,y,r,0,7);c.stroke();c.lineWidth=1},
 wood:function(c,W,H,a,b){var g=c.createLinearGradient(0,0,W,H);g.addColorStop(0,a||'#c58b4a');g.addColorStop(1,b||'#8a5a2b');c.fillStyle=g;c.fillRect(0,0,W,H);c.fillStyle='rgba(0,0,0,.05)';for(var i=0;i<H;i+=6)c.fillRect(0,i,W,1)},
 felt:function(c,W,H,a,b){var g=c.createRadialGradient(W/2,H/2,20,W/2,H/2,Math.max(W,H)*.75);g.addColorStop(0,a||'#1f7a4d');g.addColorStop(1,b||'#0d3a26');c.fillStyle=g;c.fillRect(0,0,W,H)},
 txt:function(c,t,x,y,sz,col,al){c.font='bold '+sz+'px sans-serif';c.fillStyle=col||'#fff';c.textAlign=al||'center';c.fillText(t,x,y)}
};
(function(){
var cv,cx,SCALE=1,DPR=1,thinkTO=0,sx=0;
function snd(n){}
B.snd=snd;
function pvp(){return ST.opp==='pvp'}
function net(){return ST.opp==='net'}
function cpuTurn(){return !pvp()&&!net()&&B.s&&B.s.turn!==B.hs}
function opt(k){return ST['o_'+k]}
B.opt=opt;
function names(){return TD.names()}
function hud(){TD.hud()}
function fit(){TD.fit()}
function loadTally(){try{var a=JSON.parse(localStorage.getItem('bg.'+GKEY)||'null');if(a)B.tally=a}catch(e){}}
function saveTally(){try{localStorage.setItem('bg.'+GKEY,JSON.stringify(B.tally))}catch(e){}}
function sv(){if(net())return;try{if(B.over||!B.s){localStorage.removeItem('bgs.'+GKEY);return}var o={};(GAME.opts||[]).forEach(function(d){o[d.k]=ST['o_'+d.k]});localStorage.setItem('bgs.'+GKEY,JSON.stringify({s:B.s,hs:B.hs,mv:B.movesN,gn:B.gn,hist:B.hist.slice(-30),lm:B.lastM,o:o,opp:ST.opp}))}catch(e){}}
function ld(){try{var a=JSON.parse(localStorage.getItem('bgs.'+GKEY)||'null');if(!a||!a.s||GAME.over(a.s))return false;for(var k in a.o)ST['o_'+k]=a.o[k];ST.opp=a.opp;B.s=a.s;B.hs=a.hs;B.movesN=a.mv;B.gn=a.gn;B.hist=a.hist||[];B.lastM=a.lm;B.state='play';return true}catch(e){return false}}
function theme(){}
function opts(){var o={};(GAME.opts||[]).forEach(function(d){o[d.k]=ST['o_'+d.k]});return o}
B.newGame=function(){if(window.DUO&&net()){DUO.again();return}B.fresh()};
B.fresh=function(){closeMenu();closeModal();clearTimeout(thinkTO);B.busy=false;B.gn++;
  if(net());else if(!pvp()){B.hs=ST.first==='cpu'?1:ST.first==='alt'?(B.gn%2?0:1):0}else B.hs=0;
  B.s=GAME.init(opts());B.hist=[];B.redo=[];B.pend=null;B.wp=null;B.parts=[];B.ui={};B.over=null;theme();B.movesN=0;B.hintM=null;B.lastM=null;B.state='play';B.lastT=B.t;sv();hud();maybeCpu()};
B.legalDots=function(){return (ST.hints!==false&&GAME.legal&&!B.over&&!B.busy&&(pvp()||B.s.turn===B.hs))?GAME.legal(B.s,B.ui):[]};
function apply(m,sound){B.redo=[];B.pend=null;B.hist.push({s:B.s,ui:B.ui,mv:B.lastM,n:B.movesN});var prev=B.s;B.s=GAME.play(B.s,m);TD.played(prev,m,B.s);B.ui={};B.lastM=m;B.hintM=null;B.movesN++;B.lastT=B.t;if(net()&&window.DUO)DUO.sent(prev,m);snd(sound||(GAME.capture&&GAME.capture(prev,B.s)?'cap':'put'));
  var r=GAME.over(B.s);if(r){B.over=r;B.state='over';sv();hud();endGame(r);return}sv();hud();maybeCpu()}
function endGame(r){if(r.w>=0)B.tally.w[r.w]++;else B.tally.d++;var humanWon=!pvp()&&r.w===B.hs;B.tally.n=(B.tally.n||0)+1;B.tally.mv=(B.tally.mv||0)+B.movesN;if(!pvp()){if(humanWon){B.tally.st=(B.tally.st||0)+1;B.tally.bs=Math.max(B.tally.bs||0,B.tally.st)}else if(r.w>=0)B.tally.st=0}saveTally();
  var title=r.w<0?'🤝 Draw!':(pvp()?'🏆 '+GAME.sides[r.w]+' wins!':(humanWon?'🏆 You win!':net()?'Your friend wins':'😬 Computer wins'));
  setTimeout(function(){modal(title,(r.msg?r.msg.replace(/ \u2014 /g,', ').replace(/(\d+)\s*[\u2013-]\s*(\d+)/,'$1 to $2')+'<br>':'')+names()[0]+' '+B.tally.w[0]+', '+names()[1]+' '+B.tally.w[1]+(B.tally.d?', draws '+B.tally.d:''),[{l:'Rematch ▶',p:1,f:B.newGame},{l:'Look at the board',f:function(){}},{l:'Menu',f:openMenu}])},TD.wait(1500))}
function maybeCpu(){if(B.over||!cpuTurn())return;B.busy=true;hud();var lvl=+ST.lvl||2,ms=[120,550,1400][lvl-1]*(+ST.pace||1);
  thinkTO=setTimeout(function(){B.pickMove(B.s,ms,lvl===1?.45:0,function(m){B.busy=false;if(m!==null&&m!==undefined&&!B.over)apply(m);else hud()})},TD.wait(350))}
B.apply=apply;
B.undo=function(){if(net()){toast('No undo on two devices');return}if(GAME.noUndo){toast('No undo in this game');return}if(B.busy||!B.hist.length||modalOpen)return;do{var h=B.hist.pop();B.redo.push({s:B.s,ui:B.ui,mv:B.lastM,n:B.movesN});B.s=h.s;B.ui=h.ui;B.lastM=h.mv;B.movesN=h.n}while(B.hist.length&&!pvp()&&B.s.turn!==B.hs);B.over=null;B.state='play';B.hintM=null;B.pend=null;sv();hud();snd('pick')};
B.redoM=function(){if(net()||GAME.noUndo||B.busy||!B.redo.length||modalOpen)return;var n=pvp()?1:2,r=null;while(n-->0&&B.redo.length){r=B.redo.pop();B.hist.push({s:B.s,ui:B.ui,mv:B.lastM,n:B.movesN});B.s=r.s;B.lastM=r.mv;B.movesN=r.n}B.ui={};hud();sv();snd('pick');maybeCpu()};
B.giveUp=function(side){B.over={w:1-side,msg:side===B.hs?'You resigned':'Your friend resigned'};B.state='over';hud();endGame(B.over)};
B.resign=function(){if(B.over||B.state!=='play')return;closeMenu();if(net()&&window.DUO){DUO.resign();return}var w=pvp()?1-B.s.turn:1-B.hs;B.over={w:w,msg:'Resigned'};B.state='over';sv();hud();endGame(B.over)};
B.hint=function(){if(GAME.noUndo){toast('No hints in this game');return}if(B.busy||B.over||(!pvp()&&B.s.turn!==B.hs))return;B.busy=true;hud();toast('Thinking of a hint…');B.pickMove(B.s,650,0,function(m){B.busy=false;B.hintM=m;hud()})};
/* ---------- MCTS ---------- */
B.pickMove=function(s0,ms,randP,cb){var G=GAME,mv=G.moves(s0);if(!mv.length){cb(null);return}if(G.simple){cb(G.simple(s0,ST.lvl||2));return}if(mv.length===1){cb(mv[0]);return}
  var me=s0.turn;
  /* tactics: win in one / block in one (small branching) */
  if(mv.length<=140){var wins=[];mv.forEach(function(m){var r=G.over(G.play(s0,m));if(r&&r.w===me)wins.push(m)});if(wins.length){cb(wins[Math.floor(Math.random()*wins.length)]);return}
    if(G.noBlock!==true){var sw=Object.assign({},s0);var blocks=[];var opm=null;try{var s1=Object.assign({},s0,{turn:1-me});var om=G.moves(s1);om.forEach(function(m){var r=G.over(G.play(s1,m));if(r&&r.w===1-me)blocks.push(m)})}catch(e){}
      if(blocks.length&&G.blockable){var bm=blocks.filter(function(m){return mv.some(function(x){return G.sameMove?G.sameMove(x,m):JSON.stringify(x)===JSON.stringify(m)})});if(bm.length&&Math.random()>randP){cb(bm[0]);return}}}}
  if(randP&&Math.random()<randP){cb(mv[Math.floor(Math.random()*mv.length)]);return}
  var root={s:s0,par:null,mv:null,ch:[],un:mv.slice().sort(function(){return Math.random()-.5}),w:0,n:0,pl:1-me},C=1.25,t0=performance.now();
  function iter(){var nd=root;while(!nd.un.length&&nd.ch.length){var bs=-1,bc=null,ln=Math.log(nd.n+1);for(var i=0;i<nd.ch.length;i++){var c=nd.ch[i],sc=c.w/c.n+C*Math.sqrt(ln/c.n);if(sc>bs){bs=sc;bc=c}}nd=bc}
    var r=G.over(nd.s);
    if(!r&&nd.un.length){var m=nd.un.pop(),s2=G.play(nd.s,m),c2={s:s2,par:nd,mv:m,ch:[],un:null,w:0,n:0,pl:nd.s.turn};nd.ch.push(c2);nd=c2;r=G.over(s2);nd.un=r?[]:G.moves(s2).sort(function(){return Math.random()-.5})}
    else if(!r&&!nd.un)nd.un=[];
    var s=nd.s,d=0;while(!r&&d<(G.maxPly||260)){var ms2=G.moves(s);if(!ms2.length){r={w:-1};break}var pick=G.rollMove?G.rollMove(s,ms2):ms2[Math.floor(Math.random()*ms2.length)];s=G.play(s,pick);r=G.over(s);d++}
    if(!r)r={w:-1};
    for(var q=nd;q;q=q.par){q.n++;if(r.w===q.pl)q.w+=1;else if(r.w<0)q.w+=.5}}
  function step(){var te=performance.now()+14;while(performance.now()<te)iter();if(performance.now()-t0<ms&&!B.cancel)thinkTO=setTimeout(step,0);else{var best=null,bn=-1;root.ch.forEach(function(c){if(c.n>bn){bn=c.n;best=c}});if(best&&best.n>5){var v=best.w/best.n;B.wp=me===0?v:1-v}cb(best?best.mv:mv[0])}}
  step()};
/* ---------- input ---------- */
function pt(e){return e.at||TD.pt(e)}
function onTap(e){if(B.state!=='play'||menuOpen||modalOpen||B.busy||B.over)return;if(!pvp()&&B.s.turn!==B.hs)return;var p=pt(e),m=GAME.click(B.s,p[0],p[1],B.ui);if(m===null||m===undefined){snd('pick');return}if(ST.confirm&&!GAME.simple){var k=JSON.stringify(m);if(!B.pend||B.pendK!==k){B.pend=m;B.pendK=k;B.pendT=B.t;snd('pick');toast('Tap again to play it');return}}apply(m)}
/* ---------- menu ---------- */
function openMenu(){menuOpen=true;var g=GAME,h='<div class="mscroll"><h1>'+g.emoji+' '+g.name+'</h1><p class="tag">'+g.tag+'</p>';
  if(B.state==='play')h+='<div class="seg" style="margin-bottom:8px"><button id="mResume" class="sel">▶ Resume game</button><button id="mResign">🏳 Resign</button></div>';
  h+=seg('opp','Opponent','Play the computer, or pass the device to a friend',[['cpu','Computer'],['pvp','2 players here'],['net','Two devices']]);
  if(!pvp()&&!net())h+=seg('lvl','Computer level','Thinks longer on Hard',[[1,'Easy'],[2,'Medium'],[3,'Hard']])+seg('first','Who moves first','Alternate swaps sides every game',[['me','Me'],['cpu','Computer'],['alt','Alternate']]);
  (g.opts||[]).forEach(function(d){h+=seg('o_'+d.k,d.l,d.h||'',d.v)});
  h+=seg('confirm','Confirm moves','Tap twice to play, so a slip does not count',[[false,'Off'],[true,'On']])+(GAME.simple?'':seg('clock','Move timer','Auto-plays when time runs out',[[0,'Off'],[20,'20s'],[45,'45s'],[90,'90s']]))+(pvp()?'':seg('pace','Computer pace','Quick or deep-thinking',[[.5,'Quick'],[1,'Normal'],[2,'Deep']]))+seg('theme','Board tint','Colour mood',[['classic','Classic'],['warm','Warm'],['cool','Cool'],['mono','Mono'],['night','Night']])+(GAME.simple?'':seg('wpbar','Win-chance bar','Shows who is ahead after the computer thinks',[[false,'Off'],[true,'On']]))+seg('hints','Show possible moves','Marks where you can play',[[true,'On'],[false,'Off']]);
  h+='<div class="stats"><b>🏆 Scoreboard</b><span>'+names()[0]+' '+B.tally.w[0]+'</span><span>'+names()[1]+' '+B.tally.w[1]+'</span><span>Draws '+B.tally.d+'</span><span>Games '+(B.tally.n||0)+'</span><span>Streak '+(B.tally.st||0)+' (best '+(B.tally.bs||0)+')</span><span>Avg moves '+(B.tally.n?Math.round(B.tally.mv/B.tally.n):0)+'</span><button id="mReset" style="margin-left:auto">Reset</button></div>';
  h+='<div class="how">'+g.how+'</div><div style="height:12px"></div></div><div class="startbar"><button id="mStart">'+(B.state==='play'?'New game':'Play')+'</button></div>';
  $('menu').innerHTML=h;$('menu').classList.add('on')}
function closeMenu(){$('menu').classList.remove('on');menuOpen=false}
window.openMenu=openMenu;window.closeMenu=closeMenu;window.startGame=function(){B.newGame()};

/* ---------- every frame: has anything changed? and the move timer ---------- */
function loop(now){requestAnimationFrame(loop);B.t=now/1000;if(!B.s)return;TD.tick();
  if(ST.clock&&!GAME.simple&&B.state==='play'&&!B.over&&!B.busy&&!menuOpen&&!modalOpen&&(pvp()||B.s.turn===B.hs)){var left=ST.clock-(B.t-B.lastT);TD.clock(left,ST.clock);if(left<=0){var ms2=GAME.moves(B.s);if(ms2.length){toast('Time is up. A random move was played');apply(ms2[Math.floor(Math.random()*ms2.length)])}}}else TD.clock(null)}
B.init=function(){loadST({opp:'cpu',lvl:2,first:'me',hints:true,sfx:true,confirm:false,clock:0,pace:1,theme:'classic',wpbar:false,idle:true});(GAME.opts||[]).forEach(function(d){var k='o_'+d.k;if(ST[k]===undefined)ST[k]=d.def!==undefined?d.def:d.v[0][0]});loadTally();cv=$('cv');
  /* restore custom opt values saved earlier */try{var a=JSON.parse(localStorage.getItem(GKEY+'.st')||'null');if(a)for(var k in a)ST[k]=a[k]}catch(e){}
  B.tap=onTap;fit();cv.addEventListener('pointerup',function(e){e.preventDefault();onTap(e)});cv.style.touchAction='none';
  $('ctl').innerHTML='<button id="bUndo">Undo</button><button id="bRedo">Redo</button><button id="bHint">Hint</button><button id="bNew">New game</button><button id="bMenu">Menu</button>';
  $('bUndo').onclick=B.undo;$('bRedo').onclick=B.redoM;$('bHint').onclick=B.hint;$('bNew').onclick=function(){B.newGame()};$('bMenu').onclick=openMenu;
  $('menu').addEventListener('click',function(e){var t=e.target.closest('button');if(!t)return;if(t.id==='mStart'){B.newGame();return}if(t.id==='mResume'){closeMenu();return}if(t.id==='mResign'){B.resign();return}if(t.id==='mReset'){}if(t.id==='mReset'){B.tally={w:[0,0],d:0,n:0,mv:0,st:0,bs:0};saveTally();openMenu();return}
    var sg=t.closest('.seg');if(sg&&sg.dataset.k){var v=t.dataset.v;ST[sg.dataset.k]=(v==='true'?true:v==='false'?false:(isNaN(+v)||v===''?v:+v));saveST();var k=sg.dataset.k;if(k==='opp'||k.indexOf('o_')===0){if(B.state==='play')B.state='menu';openMenu()}else{[].forEach.call(sg.children,function(b){b.classList.toggle('sel',b===t)});if(k==='theme')theme()}}});
  window.addEventListener('resize',fit);if(window.ResizeObserver)new ResizeObserver(fit).observe($('table'));
  if(!ld())B.s=GAME.init(opts());theme();hud();openMenu();requestAnimationFrame(loop)};
})();

/* ===== on the 3D table: the rules and the computer player above are unchanged. This part says what
   lies where (in widths of the board), and the table in the parent window moves real pieces. ===== */
var TDG={},TD=(function(){
var KS=new WeakMap(),P=[0,0,1,1],R=1,K1=1,turned=false,Z=[[0,0,1,1],[0,0,1,1]],A=null,num=0,until=0,was={},fwd=null,ver=0,seenS=null,seenG='',bx=0,by=0,built=false,tray=[],ckS='';
function pvp(){return ST.opp==='pvp'}
function rd(v){return Math.round(v*1e4)/1e4}
function low(){return pvp()?(A.low===undefined?1:A.low):B.hs}
function own(v){return A.own?A.own(v):v}
function X(x){x=(x-P[0])/P[2];return turned?1-x:x}
function Y(y){y=(y-P[1])/P[2];return turned?R-y:y}
function L(r){return r/P[2]}
function grid(x,y,q){return [rd((x-P[0])/P[2]),rd((y-P[1])/P[2]),rd(q/P[2])]}
function slope(){try{return 1/Math.tan(window.parent.stage.geo.p)}catch(e){return 0}}
function calm(){try{return !!window.parent.stage.calm}catch(e){return false}}

/* ---- every piece has a name and keeps it: in the tray (h), on its place (c), or taken by a player (o) ---- */
function copy(k){return{c:Object.assign({},k.c),h:[k.h[0].slice(),k.h[1].slice()],o:[k.o[0].slice(),k.o[1].slice()],a:k.a&&k.a.slice()}}
function fromTray(k,p){return k.h[p].length?k.h[p].pop():k.h[1-p].length&&A.share?k.h[1-p].pop():p+'n'+(++num)}
function fresh(s){if(A.fresh)return A.fresh(s);var k={c:{},h:[[],[]],o:[[],[]]},n=A.men?A.men(s):null,out=A.out?A.out(s):[0,0],u=[0,0],i,p,j;
  for(i=0;i<s.b.length;i++)if(s.b[i]>=0&&!(A.skip&&A.skip(s.b[i]))){p=own(s.b[i]);k.c[i]=p+'_'+u[p]++}
  for(p=0;p<2;p++){for(i=0;i<out[p];i++)k.o[1-p].push([p+'_'+u[p]++,p]);if(n)for(j=n[p]-u[p];j>0;j--)k.h[p].push(p+'_'+u[p]++)}return k}
function keys(s){var k=KS.get(s);if(!k)KS.set(s,k=fresh(s));return k}
/* follow one move on a board of places: f and to are the places a man leaves and reaches */
function follow(k0,a,b,f,to){var k=copy(k0),x=null,i,p;if(f>=0){x=k.c[f];delete k.c[f]}
  for(i=0;i<a.length;i++)if(a[i]>=0&&i!==f&&(b[i]<0||i===to&&f>=0)){p=own(a[i]);k.o[1-p].push([k.c[i],p]);delete k.c[i]}
  for(i=0;i<b.length;i++)if(b[i]>=0&&k.c[i]===undefined)k.c[i]=i===to&&x!==null?x:fromTray(k,own(b[i]));return k}
function played(prev,m,next){var k=A.follow?A.follow(keys(prev),prev,m,next):follow(keys(prev),prev.b,next.b,A.mover&&m.f>=0?m.f:-1,A.mover?m.to:m);KS.set(next,k);fwd={m:m,s:next,p:prev};until=performance.now()+(calm()?0:A.time?A.time(k,prev,m,next):560)}
function wait(ms){return Math.max(ms,until-performance.now()+140)}

/* ---- what lies where ---- */
function put(G,key,sh,c,x,y,r,e){var o={k:key},q;e=e||{};for(q in e)if(e[q]!==undefined&&(e[q]!==0||q==='q'))o[q]=Array.isArray(e[q])?e[q].map(function(v){return Array.isArray(v)?v.map(rd):rd(v)}):rd(e[q]);G.i.push([sh,c,rd(x),rd(y),rd(r),o])}
/* a tray beside the board: waiting men from one end, taken men from the other, in layers when there are many */
function shelf(G,p,wait,taken,r,most){var z=Z[p],mine=p===low(),sp=r*2.16,m=r*.5+.006,C=Math.max(1,Math.floor((z[2]-2*m+.002)/sp)),N=Math.max(1,Math.floor((z[3]-2*m+.002)/sp));if(!most)return;C=Math.min(C,most);var n=Math.min(N,Math.ceil(most/C)),w=C*sp+2*m,h=n*sp+2*m,x=z[2]>z[3]&&!G.wide?z[0]:z[0]+(z[2]-w)/2,y=G.wide?(mine?z[1]+z[3]-h:z[1]):z[1]+(z[3]-h)/2,cap=C*n;G.y.push([rd(x),rd(y),rd(w),rd(h)]);
  function at(i,back){var l=Math.floor(i/cap),j=i%cap;if(back)j=cap-1-j;return [x+m+(j%C+.5)*sp,y+m+(Math.floor(j/C)+.5)*sp,l]}
  wait.forEach(function(q,i){var a=at(i);G.lie(q,p,a[0],a[1],a[2])});taken.forEach(function(q,i){var a=at(i+(wait.length>cap?wait.length:0),1);G.lie(q[0],q[1],a[0],a[1],a[2])})}
function men(G){var s=G.s,k=G.k,i,p,m,q,e,key,n=A.men?A.men(s):[0,0];
  for(i in k.c){i=+i;key=k.c[i];p=own(G.b[i]);m=A.man(s,p,i);q=A.at(s,i);e=Object.assign({},m[3]);if(was[key]!==undefined&&was[key]!==i&&A.way){var w=A.way(G,key,was[key],i);if(w)e.w=w}if(G.fwd&&A.late){var d=A.late(G,key,i);if(d)e.d=d}if(A.born)e.b=A.born(p);put(G,key,m[0],m[1],X(q[0]),Y(q[1]),L(m[2]),e);G.now[key]=i}
  if(A.tray===false)return;var lie=function(key,p,x,y,l){var m=A.man(s,p,-1),e=Object.assign({},m[3],{z:l}),c=was[key];if(c>=0&&G.fwd)e.d=A.gone?A.gone(G,key,c):200;if(c>=0&&A.way){var w=A.way(G,key,c,-1);if(w)e.w=w}put(G,key,m[0],m[1],x,y,L(m[2]),e);G.now[key]=-1};G.lie=lie;
  if(A.shelves)A.shelves(G,lie);else for(p=0;p<2;p++)shelf(G,p,k.h[p],k.o[p],L(A.man(s,p,-1)[2]),A.most?A.most(s,p):Math.max(n[p],1))}
/* small signs on the board */
function signs(G){var s=G.s,M=G.m,on=B.state==='play'&&!B.over,sel=B.ui.sel>=0,ms,seen={};
  function add(k,q,r,h){(M[k]=M[k]||[]).push([rd(X(q[0])),rd(Y(q[1])),rd(L(r)),0,0,rd(h||0)])}G.add=add;
  var rm=function(p,i){return A.man(s,p,i)[2]};
  if(on&&A.mover){ms=ST.hints!==false&&!B.busy&&(pvp()||s.turn===B.hs)?GAME.moves(s):[];if(B.ui.rmFor)B.ui.rmFor.forEach(function(i){add('t',A.at(s,i),rm(1-s.turn,i)*1.2)});else ms.forEach(function(m){if(m.stop)return;if(!sel&&m.f>=0){if(!seen[m.f]){seen[m.f]=1;add('o',A.at(s,m.f),rm(s.turn,m.f)*1.2)}}else if((m.f===B.ui.sel||m.f<0)&&!seen['t'+m.to]){seen['t'+m.to]=1;if(s.b[m.to]>=0)add('t',A.at(s,m.to),rm(1-s.turn,m.to)*1.2);else add('d',A.at(s,m.to),rm(s.turn,m.to)*.32)}});if(sel&&!B.ui.rmFor)add('s',A.at(s,B.ui.sel),rm(s.turn,B.ui.sel)*1.24)}
  else if(on&&A.dots!==false)B.legalDots().forEach(function(d){add('d',d,Math.max(d[2],(A.man?A.man(s,s.turn,-1)[2]:0)*.24))});
  if(A.signs)A.signs(G,add);
  if(B.lastM!=null&&B.state!=='menu'&&!A.signs2){var c=GAME.cells(s,B.lastM,false)||[];if(A.top!==undefined){if(c[0])add('k',c[0],(A.man(s,0,-1)[2])*.2,A.top*L(A.man(s,0,-1)[2])+(A.lift||0))}else c.forEach(function(q,i){add('l',q,i?q[2]:A.man(s,0,-1)[2]*(A.mover?1.18:1.27))})}
  [['h',B.hintM],['p',B.pend]].forEach(function(q){if(q[1]==null)return;(A.hintAt?A.hintAt(s,q[1]):GAME.cells(s,q[1],true)).forEach(function(c){add(q[0],c,c[2],c[3]||0)})});
  var l=A.line&&A.line(s);if(l)M.w=l.map(function(q){return [rd(X(q[0])),rd(Y(q[1])),rd(X(q[2])),rd(Y(q[3])),rd(q[4]||.03)]})}
/* the longest line of k or more equal pieces */
function lineOf(b,C,N,k,p,at){var D=[[1,0],[0,1],[1,1],[1,-1]],r,c,d,n,x,y;for(r=0;r<N;r++)for(c=0;c<C;c++)if(b[r*C+c]===p)for(d=0;d<4;d++){n=1;x=c+D[d][0];y=r+D[d][1];while(x>=0&&y>=0&&x<C&&y<N&&b[y*C+x]===p){n++;x+=D[d][0];y+=D[d][1]}if(n>=k){var a=at(r*C+c),z=at((y-D[d][1])*C+x-D[d][0]);return [a[0],a[1],z[0],z[1]]}}return null}

/* ---- the place of the board and of the two players on this page ---- */
function build(){if(built)return;built=true;document.body.classList.add('duel');var t=$('table'),d=document.createElement('div');d.id='dw';d.className='pls';d.innerHTML='<div class="pl" id="pl0"><b></b><em></em><i class="ck"></i></div><div class="pl" id="pl1"><b></b><em></em><i class="ck"></i></div><div id="wpb" hidden><i></i><span></span><span></span></div>';var b=document.createElement('div');b.id='bd';b.dataset.prop='board';b.dataset.k='duel';var m=document.createElement('div');m.id='kmsg';t.appendChild(b);t.appendChild(d);t.appendChild(m);if(A.extra)A.extra(t)}
function box(e,x,y,w,h){e.style.left=Math.round(x)+'px';e.style.top=Math.round(y)+'px';e.style.width=Math.round(w)+'px';e.style.height=Math.round(h)+'px'}
function fit(){A=TDG[GAME.id];var t=$('table'),W=t.clientWidth,H=t.clientHeight;if(!W||!H||!B.s)return;build();P=A.plate(B.s);R=P[3]/P[2];turned=A.home!==undefined&&low()!==A.home;
  var o=A.room||0,qw=P[2]+2*o,qh=P[3]+2*o,g=10,tr=A.tray!==false,sm=Math.min(200,Math.max(128,W*.185)),bar=tr?62:46,k1=Math.min((H-2*g)/qh,(W-2*sm-4*g)/qw),k2=Math.min((W-2*g)/qw,(H-2*bar-4*g)/qh),wide=k1>=k2*.96;K1=Math.max(.15,wide?k1:k2);
  var bw=P[2]*K1,bh=P[3]*K1,me=low(),p,e,z,q,bb=W<560&&!wide?44:50;bx=Math.round((W-bw)/2);by=Math.round((H-bh)/2);fit.wide=wide;box($('bd'),bx,by,bw,bh);
  for(p=0;p<2;p++){e=$('pl'+p);q=p===me;if(wide){var f=(W-qw*K1)/2,w=Math.min(236,f-2*g),x=q?W-f+(f-w)/2:(f-w)/2,y0=Math.max(g,by-o*K1),h0=Math.min(H-2*g,bh+2*o*K1);box(e,x,q?y0+h0-bb:y0,w,bb);z=[x,q?y0:y0+bb+g,w,h0-bb-g]}
    else{var f2=(H-qh*K1)/2,h2=Math.min(f2-2*g,tr?150:bb),y=tr?q?H-f2+(f2-h2)/2:(f2-h2)/2:q?by+bh+o*K1+Math.min(16,(f2-h2)/2):by-o*K1-h2-Math.min(16,(f2-h2)/2),w2=tr?Math.min(176,W*.42):Math.min(300,W-2*g),x2=tr?Math.max(g,(W-Math.max(bw,360))/2):(W-w2)/2;box(e,x2,y+(h2-bb)/2,w2,bb);z=[x2+w2+g,y,Math.min(W-x2,x2+Math.max(bw,360))-x2-w2-g,h2]}
    Z[p]=[(z[0]-bx)/bw,(z[1]-by)/bw,z[2]/bw,z[3]/bw]}
  var wb=$('wpb');if(wide)box(wb,bx,by+bh+2,bw,6);else box(wb,bx,by+bh+2,bw,6);if(A.place)A.place(bx,by,K1);ver++;push()}
/* a place on this page as a place in the game's own measure */
function pt(e){var x=(e.clientX-bx)/(P[2]*K1),y=(e.clientY-by)/(P[2]*K1);if(turned){x=1-x;y=R-y}x=P[0]+x*P[2];y=P[1]+y*P[2];return A.tap?A.tap(B.s,x,y):[x,y]}
function px(x,y){return [bx+X(x)*P[2]*K1,by+Y(y)*P[2]*K1]}

/* ---- words ---- */
function names(){var s=GAME.sides,c=ST.opp==='net'?'Friend':'Computer';return pvp()?[s[0],s[1]]:B.hs===0?['You',c]:[c,'You']}
function set(e,h){if(e.__h!==h){e.__h=h;e.innerHTML=h}}
function hud(){if(!B.s||!built)return;var s=B.s,n=names(),on=B.state==='play'&&!B.over,f=pvp()?0:B.hs,c=function(p){return '<div class="cell"><small>'+(on&&s.turn===p?'\u25b8 ':'')+n[p]+'</small><b>'+B.tally.w[p]+(B.tally.w[p]===1?' win':' wins')+'</b></div>'};
  set($('hud'),c(f)+'<div class="cell"><small>Move</small><b>'+(B.movesN+(on?1:0))+'</b></div>'+c(1-f));
  var mine=on&&!B.busy&&(pvp()||s.turn===B.hs),b=function(i,off){var e=$(i);if(e&&e.disabled!==off)e.disabled=off};b('bUndo',!B.hist.length||B.busy);b('bRedo',!B.redo.length||B.busy);b('bHint',!mine);if(A.buttons)A.buttons(mine);words()}
function words(){var s=B.s,n=names(),o=B.over,t,p,x=A.score?A.score(s):null,pc;
  if(B.state==='menu')t='';else if(o)t=(o.w<0?'A draw':pvp()?GAME.sides[o.w]+' wins':o.w===B.hs?'You win':ST.opp==='net'?'Your friend wins':'The computer wins')+(o.msg?'. '+o.msg.replace(/ \u2014 /g,', ').replace(/(\d+)\s*[\u2013-]\s*(\d+)/,'$1 to $2').replace(/[!.]$/,''):'');
  else t=(B.busy&&(pvp()||s.turn===B.hs)?'Looking for a good move':pvp()?GAME.sides[s.turn]+', your turn':s.turn===B.hs?'Your turn':ST.opp==='net'?'It is your friend\u2019s turn':'The computer is thinking')+'. '+A.tip(s,B.ui);set($('kmsg'),t);
  for(p=0;p<2;p++){var e=$('pl'+p),side=GAME.sides[p],cl='pl'+(B.state==='play'&&!o&&s.turn===p?' now':'')+(o&&o.w===p?' won':'');if(e.className!==cl)e.className=cl;if(e.__c!==p){e.__c=p;e.style.setProperty('--c',A.col[p])}var w1=[pvp()?(B.tally.w[p]===1?'1 win':B.tally.w[p]+' wins'):/^Player/.test(side)?'':side,A.note?A.note(s,p):''].filter(Boolean).join(', ');set(e.children[0],n[p]+(w1?'<span>'+w1+'</span>':''));set(e.children[1],x?String(x[p]):'')}
  var w=$('wpb'),h=!(ST.wpbar&&B.wp!==null&&!GAME.simple&&B.state!=='menu');if(w.hidden!==h)w.hidden=h;if(!h){var me=low(),a=me?1-B.wp:B.wp;pc=Math.round(a*100);set(w.children[1],n[me]+' '+pc+'%');set(w.children[2],n[1-me]+' '+(100-pc)+'%');w.style.setProperty('--a',A.col[me]);w.style.setProperty('--b',A.col[1-me]);w.children[0].style.width=pc+'%'}}

/* ---- tell the table ---- */
function push(){if(!A||!built)return;var s=B.s,G={s:s,k:keys(s),b:s.b,i:[],m:{},y:[],now:{},wide:fit.wide,fwd:fwd&&fwd.s===s?fwd:null,X:X,Y:Y,L:L,Z:Z},e=$('bd'),d;if(A.preview)A.preview(G);
  if(A.items)A.items(G);else men(G);signs(G);was=G.now;d={i:G.i};if(Object.keys(G.m).length)d.m=G.m;if(G.y.length)d.y=G.y;if(A.bowl)d.b=A.bowl(G);if(G.k.a){d.q=G.k.a;d.t=G.spin}if(B.over&&B.over.w>=0&&B.state==='over'){d.e=A.cheer?A.cheer(s,B.over.w):[A.man(s,B.over.w,-1)[1]];d.f=Math.max(0,Math.round(until-performance.now()))}
  d=JSON.stringify(d);var sp=JSON.stringify(Object.assign({r:rd(R),tint:ST.theme||'classic'},A.spec(s),turned?{turned:1}:{}));if(e.dataset.spec!==sp){e.dataset.spec=sp;ver++}if(e.dataset.state!==d){e.dataset.state=d;if(window.insideAsk)window.insideAsk()}}
function tick(){if(!B.s)return;if(!built){fit();if(!built)return}var g=[ver,B.busy?1:0,B.over?1:0,B.state,ST.hints,ST.theme,ST.wpbar,ST.opp,B.hs,B.wp,slope().toFixed(2)].join()+JSON.stringify([B.ui,B.hintM,B.pend]);if(B.s===seenS&&g===seenG)return;var n=B.s!==seenS;seenS=B.s;seenG=g;if(n){var q=A.plate(B.s).join();if(q!==P.join()||turned!==(A.home!==undefined&&low()!==A.home)||fit.me!==low()){fit.me=low();fwd=null;was={};fit()}}hud();push()}
/* the move timer: a line in the box of the player who has to move */
function clock(left,all){var v=left===null?'':B.s.turn+'|'+Math.ceil(left*4)/4;if(v===ckS)return;ckS=v;for(var p=0;p<2;p++){var c=$('pl'+p).children[2];c.style.width=v&&B.s.turn===p?Math.max(0,left/all*100)+'%':'0';c.className='ck'+(left!==null&&left<5?' soon':'')}}
return {fit:fit,pt:pt,px:px,hud:hud,names:names,played:played,wait:wait,tick:tick,clock:clock,push:push,follow:follow,keys:keys,copy:copy,fromTray:fromTray,put:put,shelf:shelf,men:men,grid:grid,lineOf:lineOf,rd:rd,own:own,low:low,pvp:pvp,X:X,Y:Y,L:L,Z:function(){return Z},K:function(){return K1},slope:slope,wide:function(){return fit.wide},get was(){return was},get P(){return P},get turned(){return turned},get built(){return built}}})();

/* ===== the fourteen boards ===== */
(function(){
var T=TD,g=T.grid;
function wins(s){return null}
function square(n,x,y,q){return function(s,i){return [x+(i%n+.5)*q,y+(Math.floor(i/n)+.5)*q]}}
function seg(l,h){return l?[[l[0],l[1],l[2],l[3],h]]:null}

TDG.ttt={col:['#c0121f','#1b55c4'],plate:function(){return [-6,24,372,372]},spec:function(s){return{t:'ttt',n:s.n,g:g(20,50,320/s.n)}},men:function(s){var n=s.n*s.n;return [Math.ceil(n/2),n>>1]},at:function(s,i){return square(s.n,20,50,320/s.n)(s,i)},man:function(s,p){return [p?'o':'x',p?4:2,320/s.n*.35]},
 line:function(s){var q=this;return s.win?seg(q.at(s,s.win[0]).concat(q.at(s,s.win[s.win.length-1])),.05):null},tip:function(s){return s.mis?'Do not make '+s.k+' in a row':s.k+' in a row wins'}};

TDG.uttt={col:TDG.ttt.col,plate:function(){return [3,33,354,354]},spec:function(){return{t:'uttt',g:g(15,45,110)}},men:function(){return [41,40]},at:function(s,i){var b=Math.floor(i/9),c=i%9;return [15+(b%3)*110+(c%3+.5)*110/3,45+Math.floor(b/3)*110+(Math.floor(c/3)+.5)*110/3]},man:function(s,p){return [p?'o':'x',p?4:2,12.4]},
 mid:function(b){return [15+(b%3+.5)*110,45+(Math.floor(b/3)+.5)*110]},
 items:function(G){T.men(G);var q=this;G.s.big.forEach(function(v,b){if(v!==0&&v!==1)return;var c=TDG.uttt.mid(b);T.put(G,'B'+b+v,v?'o':'x',v?4:2,T.X(c[0]),T.Y(c[1]),T.L(44),{l:.0265,d:G.fwd?430:0})})},
 signs:function(G){var s=G.s;if(B.over||B.state!=='play')return;G.m.b=[];for(var b=0;b<9;b++)if(s.big[b]===-1&&(s.free||s.next<0||s.next===b)){var c=this.mid(b);G.m.b.push([T.rd(T.X(c[0])),T.rd(T.Y(c[1])),T.rd(T.L(105)),T.rd(T.L(105))])}},
 line:function(s){var l=T.lineOf(s.big,3,3,3,0,this.mid)||T.lineOf(s.big,3,3,3,1,this.mid);return seg(l,.075)},tip:function(s){return s.free?'Play in any open board':s.next>=0?'Play in the marked board':'Play in any marked board'}};

TDG.c4={col:['#c0121f','#f0b41c'],geo:function(s){var q=Math.min(330/s.C,370/s.R);return{q:q,x:(360-q*s.C)/2,y:60+(370-q*s.R)/2}},plate:function(s){var a=this.geo(s),m=a.q*.42;return [a.x-m,a.y-m,a.q*s.C+2*m,a.q*s.R+m+(s.pop?a.q:m)]},spec:function(s){var a=this.geo(s);return{t:'c4',n:s.C,m:s.R,pop:s.pop?1:0,g:g(a.x,a.y,a.q)}},
 men:function(s){var n=s.C*s.R;return [Math.ceil(n/2),Math.ceil(n/2)]},at:function(s,i){var a=this.geo(s);return [a.x+(i%s.C+.5)*a.q,a.y+(Math.floor(i/s.C)+.5)*a.q]},man:function(s,p){return ['disc',p?3:2,this.geo(s).q*.455]},
 follow:function(k0,s,m){var k=T.copy(k0),C=s.C,r,c,v;if(m<100){for(r=s.R-1;r>0;r--)if(s.b[r*C+m]<0)break;k.c[r*C+m]=T.fromTray(k,s.turn)}else{c=m-100;v=k.c[(s.R-1)*C+c];delete k.c[(s.R-1)*C+c];for(r=s.R-1;r>0;r--)if(k.c[(r-1)*C+c]!==undefined){k.c[r*C+c]=k.c[(r-1)*C+c];delete k.c[(r-1)*C+c]}k.h[s.turn].push(v)}return k},
 /* a disc goes in at the top edge and falls; taken back, it comes out the same way */
 way:function(G,key,a,b){var s=G.s,t=this.geo(s),C=s.C,c=(b>=0?b:a)%C,x=T.X(t.x+(c+.5)*t.q),y0=T.Y(t.y-t.q*.75),y1=T.Y(t.y+(s.R+.55)*t.q),r;if(a<0){r=Math.floor(b/C);return [[x,y0,0,330],[x,0,2,Math.round(130+125*Math.sqrt(r+1))]]}if(b<0)return G.fwd&&G.fwd.m>=100?[[x,y1,1,260],[0,0,0,380]]:[[x,y0,1,300],[0,0,0,380]];return [[x,0,2,230,G.fwd?200:0]]},
 time:function(){return 900},signs:function(G,add){var s=G.s,a=this.geo(s);if(s.pop&&B.state==='play'&&!B.over&&!B.busy&&ST.hints!==false&&(T.pvp()||s.turn===B.hs))GAME.moves(s).forEach(function(m){if(m>=100)add('o',[a.x+(m-99.5)*a.q,a.y+(s.R+.55)*a.q],a.q*.2)})},
 hi:function(s){return T.L(this.geo(s).q)*.15+.017},hintAt:function(s,m){var C=s.C,r,a=this.geo(s),c=m>=100?m-100:m;if(m>=100)r=s.R-1;else for(r=s.R-1;r>0;r--)if(s.b[r*C+c]<0)break;return [[a.x+(c+.5)*a.q,a.y+(r+.5)*a.q,a.q*.45,this.hi(s)]]},
 signs2:true,items:function(G){T.men(G);var s=G.s,m=B.lastM,C=s.C,r;if(m==null||B.state==='menu'||m>=100)return;for(r=0;r<s.R;r++)if(s.b[r*C+m]>=0){var q=this.at(s,r*C+m);G.m.l=[[T.rd(T.X(q[0])),T.rd(T.Y(q[1])),T.rd(T.L(this.geo(s).q*.44)),0,0,T.rd(this.hi(s))]];return}},
 line:function(s){var q=this,at=function(i){return q.at(s,i)};return seg(T.lineOf(s.b,s.C,s.R,s.k,0,at)||T.lineOf(s.b,s.C,s.R,s.k,1,at),this.hi(s)+.004)},tip:function(s){return s.k+' in a row wins'+(s.pop?'. Ring: take that disc out':'')}};

TDG.reversi={col:['#1b1b1e','#efe9da'],share:true,plate:function(){return [-5,25,370,370]},spec:function(s){return{t:'reversi',n:s.n,g:g(15,45,330/s.n)}},men:function(s){var n=s.n*s.n/2;return [n,n]},at:function(s,i){return square(s.n,15,45,330/s.n)(s,i)},man:function(s,p){return ['flip',p,330/s.n*.42,p?{f:1}:{}]},
 late:function(G,key,i){var w=T.was[key],n=G.s.n,m=G.fwd.m;if(w===undefined||w<0)return 0;if(G.fwd.p.b[i]===G.s.b[i])return 0;return 330+70*Math.max(Math.abs(i%n-m%n),Math.abs(Math.floor(i/n)-Math.floor(m/n)))},time:function(){return 1050},
 /* the waiting discs stand in a row on their edges, as in the box */
 shelves:function(G){var s=G.s,r=T.L(this.man(s,0)[2]),th=r*.36,p,i;for(p=0;p<2;p++){var z=G.Z[p],mine=p===T.low(),l=G.k.h[p],m=.012,most=s.n*s.n/2,per=Math.max(4,Math.floor((z[3]-2*m-r*.5)/th)),C=Math.max(1,Math.min(Math.ceil(most/per),Math.floor((z[2]-2*m)/(2.15*r)))),n=Math.min(per,Math.ceil(most/C)),w=C*2.15*r+2*m,h=n*th+2*m+r*.5,x=G.wide?z[0]+(z[2]-w)/2:z[0],y=G.wide?(mine?z[1]+z[3]-h:z[1]):z[1]+(z[3]-h)/2;G.y.push([T.rd(x),T.rd(y),T.rd(w),T.rd(h)]);
   l.forEach(function(k,i){var c=i%C,q=Math.floor(i/C);T.put(G,k,'flip',p,x+m+(c+.5)*2.15*r,y+m+r*.25+(q+.5)*th,r,{f:p,t:1.3,l:.006+r*.84});G.now[k]=-1})}},
 top:.35,score:function(s){return GAME.score(s)},tip:function(s){return (s.pass?GAME.sides[1-s.turn]+' has no move and passes. ':'')+(s.anti?'The fewest discs win':'The most discs win')}};

TDG.gomoku={col:TDG.reversi.col,cs:function(s){return 320/(s.n-1)},plate:function(s){var m=Math.max(17,this.cs(s)*.8);return [20-m,50-m,320+2*m,320+2*m]},spec:function(s){return{t:'gomoku',n:s.n,g:g(20,50,this.cs(s))}},at:function(s,i){var q=this.cs(s);return [20+(i%s.n)*q,50+Math.floor(i/s.n)*q]},man:function(s,p){return ['stone',p?1:0,this.cs(s)*.47]},
 out:function(s){return s.rule==='pente'?[s.cap[1]*2,s.cap[0]*2]:[0,0]},spotOf:function(p){var z=T.Z()[p],mine=p===T.low(),q=Math.min(z[2],z[3])/2,r=Math.min(q*.92,.115);return T.wide()?[z[0]+z[2]/2,mine?z[1]+z[3]-r-.01:z[1]+r+.01,r]:[z[0]+r+.01,z[1]+z[3]/2,r]},
 born:function(p){var b=this.spotOf(p);return [b[0],b[1],b[2]*.5]},bowl:function(){var a=this.born(0),b=this.born(1);return{0:a.map(T.rd),1:b.map(T.rd)}},
 shelves:function(G){var s=G.s,q=this,r=T.L(this.man(s,0)[2]),p;for(p=0;p<2;p++){var b=this.spotOf(p),R=b[2],i,rr=Math.min(r,R*.3);T.put(G,'bowl'+p,'bowl',0,b[0],b[1],R);G.now['bowl'+p]=-1;for(i=0;i<14;i++){var a=i*2.4,d=i<9?R*.56*Math.sqrt((i+.6)/9):R*.3*Math.sqrt((i-8.4)/5);T.put(G,'f'+p+i,'stone',p?1:0,b[0]+Math.cos(a)*d,b[1]+Math.sin(a)*d,rr,{l:R*(i<9?.34:.46)});G.now['f'+p+i]=-1}
   if(s.rule==='pente'){var z=G.Z[p],mine=p===T.low(),o=Z_rest(z,b,T.wide(),mine);G.Z[p]=o;T.shelf(G,p,[],G.k.o[p],r,10);G.Z[p]=z}}},
 cheer:function(s,w){return [w?1:0]},top:.86,line:function(s){var q=this;return s.win>=0?seg(T.lineOf(s.b,s.n,s.n,5,s.win,function(i){return q.at(s,i)}),T.L(this.cs(s)*.47)*.92):null},score:function(s){return s.rule==='pente'?s.cap:null},note:function(s){return s.rule==='pente'?'pairs taken':''},tip:function(s){return s.rule==='pente'?'Five in a row or five pairs win':s.rule==='exact'?'Exactly five in a row wins':'Five or more in a row wins'}};
function Z_rest(z,b,w,mine){var R=b[2]*2+.03;return w?(mine?[z[0],z[1],z[2],z[3]-R]:[z[0],z[1]+R,z[2],z[3]-R]):[z[0]+R,z[1],z[2]-R,z[3]]}

TDG.hex={col:['#c0121f','#1b55c4'],geo:function(n){var q=Math.min(340/(n*1.732+n*.866+1),360/(n*1.5+.5)),w=q*Math.sqrt(3);return{q:q,w:w,x:(380-(n*w+(n-1)*w/2))/2+w/2,y:(420-(n*q*1.5+q*.5))/2+q+6}},plate:function(s){var a=this.geo(s.n),n=s.n,m=a.q*1.25;return [a.x-a.w/2-m,a.y-a.q-m,n*a.w+(n-1)*a.w/2+2*m,(n-1)*1.5*a.q+2*a.q+2*m]},spec:function(s){var a=this.geo(s.n);return{t:'hex',n:s.n,g:g(a.x,a.y,a.q)}},
 men:function(s){var n=s.n*s.n;return [Math.ceil(n/2),n>>1]},at:function(s,i){var a=this.geo(s.n),r=Math.floor(i/s.n),c=i%s.n;return [a.x+c*a.w+r*a.w/2,a.y+r*a.q*1.5]},man:function(s,p){return ['hex',p?4:2,this.geo(s.n).q*.87]},top:.345,
 /* the chain that won, from one edge to the other */
 line:function(s){if(s.w<0)return null;var n=s.n,p=s.w,q=this,from={},l=[],i,j,k,r,c,N=[[0,1],[0,-1],[1,0],[-1,0],[1,-1],[-1,1]];for(i=0;i<n;i++){j=p?i*n:i;if(s.b[j]===p){from[j]=-1;l.push(j)}}while(l.length){i=l.shift();r=Math.floor(i/n);c=i%n;if((p?c:r)===n-1){var o=[];while(from[i]>=0){o.push(q.at(s,i).concat(q.at(s,from[i]),[.018]));i=from[i]}return o}for(k=0;k<6;k++){var a=r+N[k][0],b=c+N[k][1];j=a*n+b;if(a<0||b<0||a>=n||b>=n||s.b[j]!==p||from[j]!==undefined)continue;from[j]=i;l.push(j)}}return null},
 tip:function(s){return T.pvp()?'Join your two edges':'Join the '+(B.hs?'left and right':'top and bottom')+' edges'}};

TDG.break={col:['#efd9ae','#4a2412'],home:1,mover:true,cs:function(s){return 330/s.n},plate:function(){return [-9,26,378,378]},spec:function(s){return{t:'break',n:s.n,g:g(15,50,330/s.n)}},men:function(s){return null},out:function(s){var n=s.n*(Math.min(+ST.o_rows||2,Math.floor((s.n-2)/2))),a=GAME.score(s);return [Math.max(0,n-a[0]),Math.max(0,n-a[1])]},at:function(s,i){return square(s.n,15,50,330/s.n)(s,i)},man:function(s,p){return ['P',p?12:13,330/s.n*.37]},most:function(s){return s.n*Math.min(+ST.o_rows||2,Math.floor((s.n-2)/2))},
 gone:function(){return 130},score:function(s){return GAME.score(s)},tip:function(s){return s.force?'You must capture if you can':'Reach the far row to win'}};

TDG.konane={col:TDG.reversi.col,mover:true,geo:function(s){var q=Math.min(330/s.n,56);return{q:q,x:(360-q*s.n)/2,y:50}},plate:function(s){var a=this.geo(s);return [a.x-20,30,a.q*s.n+40,a.q*s.n+40]},spec:function(s){var a=this.geo(s);return{t:'konane',n:s.n,g:g(a.x,a.y,a.q)}},at:function(s,i){var a=this.geo(s);return square(s.n,a.x,a.y,a.q)(s,i)},man:function(s,p){return ['pebble',p?1:0,this.geo(s).q*.37]},
 men:function(s){return null},out:function(s){var n=s.n*s.n/2,a=GAME.score(s);return [n-a[0],n-a[1]]},most:function(s){return s.n*s.n/2},
 /* one hop for every stone it jumps */
 way:function(G,key,a,b){if(!G.fwd||a<0||b<0)return null;var m=G.fwd.m,n=G.s.n,o=[],j,q=this;for(j=1;j<=m.k;j++){var c=q.at(G.s,a+(b-a)/m.k*j);o.push([T.X(c[0]),T.Y(c[1]),0,300])}return o},gone:function(G,key,c){var m=G.fwd.m,n=G.s.n,f=m.f;return 170+300*Math.floor((Math.max(Math.abs(c%n-f%n),Math.abs(Math.floor(c/n)-Math.floor(f/n)))-1)/2)},time:function(k,s,m){return 300*m.k+250},
 score:function(s){return GAME.score(s)},tip:function(){return 'Jump over a stone into an empty hollow'}};

TDG.morris={col:['#d6a640','#22a08a'],mover:true,geo:function(s){var k=s.sq+'_'+s.diag;if(this[k])return this[k];var P=[],A=[],Q=[[-1,-1],[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0]],z=s.sq===2?[120,60]:[140,95,50],j;z.forEach(function(r,k){Q.forEach(function(q){P.push([180+q[0]*r,230+q[1]*r])});for(j=0;j<8;j++)A.push([k*8+j,k*8+(j+1)%8]);if(k)for(j=s.diag?0:1;j<8;j+=s.diag?1:2)A.push([k*8-8+j,k*8+j])});return this[k]={P:P,A:A,r:z[0]}},
 plate:function(s){var m=34+this.geo(s).r*.1;m=this.geo(s).r+m;return [180-m,230-m,2*m,2*m]},spec:function(s){var a=this.geo(s);return{t:'morris',p:a.P.map(function(p){return g(p[0],p[1],0).slice(0,2)}),a:a.A}},at:function(s,i){return this.geo(s).P[i]},man:function(s,p){return ['man',p?7:8,s.sq===2?17:16.5]},
 fresh:function(s){var k={c:{},h:[[],[]],o:[[],[]]},u=[0,0],p,i;s.b.forEach(function(v,i){if(v>=0)k.c[i]=v+'_'+u[v]++});for(p=0;p<2;p++){for(i=0;i<s.hand[p];i++)k.h[p].push(p+'_'+u[p]++);for(i=0;i<s.out[p];i++)k.o[1-p].push([p+'_'+u[p]++,p])}return k},most:function(s){return s.N*2-3},
 /* a row of three: the man already stands there while you choose which one to take */
 preview:function(G){var u=B.ui,b;if(!u.rmFor||!u.pend)return;b=G.s.b.slice();if(u.pend.f>=0)b[u.pend.f]=-1;b[u.pend.to]=G.s.turn;G.k=T.follow(G.k,G.s.b,b,u.pend.f,u.pend.to);G.b=b},
 gone:function(G){return B.ui.rmFor?0:420},time:function(k,s,m){return m.rm>=0?900:520},score:function(s){return [0,1].map(function(p){return s.hand[p]+s.b.filter(function(v){return v===p}).length})},note:function(s,p){return s.hand[p]?s.hand[p]+' to place':'men left'},
 tip:function(s,u){var n=s.b.filter(function(v){return v===s.turn}).length;return u.rmFor?'Three in a row! Take a marked man':s.hand[s.turn]?'Place a man on a free point':s.fly&&n===3?'Three men left: move to any free point':'Move a man along a line'}};

TDG.fox={col:['#f4efe2','#e8801e'],low:0,mover:true,own:function(v){return v-1},plate:function(){return [6,28,348,348]},at:function(s,i){return [48+(i%7)*44,70+Math.floor(i/7)*44]},man:function(s,p){return p?['fox',1,16,{a:3.14159}]:['goose',0,14]},
 spec:function(s){var p=[],n={},a=[],i,r,c,ok=function(r,c){return r>=0&&c>=0&&r<7&&c<7&&!((r<2||r>4)&&(c<2||c>4))};for(i=0;i<49;i++){r=Math.floor(i/7);c=i%7;if(ok(r,c)){n[i]=p.length;p.push(g(48+c*44,70+r*44,0).slice(0,2))}}for(i=0;i<49;i++){r=Math.floor(i/7);c=i%7;if(!ok(r,c))continue;(s.diag&&(r+c)%2===0?[[0,1],[1,0],[1,1],[1,-1]]:[[0,1],[1,0]]).forEach(function(d){if(ok(r+d[0],c+d[1]))a.push([n[i],n[(r+d[0])*7+c+d[1]]])})}return{t:'fox',p:p,a:a,q:T.rd(44/348)}},
 men:function(){return null},out:function(s){return [s.G-s.g,0]},most:function(s,p){return p?s.G-s.lim:0},shelves:function(G){T.shelf(G,1,[],G.k.o[1],T.L(14),G.s.G-G.s.lim)},gone:function(){return 180},
 extra:function(){var b=document.createElement('button');b.id='bStop';b.textContent='Stop jumping';b.style.display='none';b.onclick=function(){B.tap({at:[180,440]})};$('ctl').insertBefore(b,$('ctl').firstChild)},buttons:function(mine){var e=$('bStop'),v=mine&&B.s.cont>=0?'':'none';if(e&&e.style.display!==v)e.style.display=v},
 cheer:function(s,w){return [w]},score:function(s){return [s.g,s.G-s.g]},note:function(s,p){return p?'geese taken':'geese left'},tip:function(s){return s.turn?s.cont>=0?'Jump again or stop':'Take one step, or jump over a goose':'Move a goose forward or sideways'}};

TDG.nim={col:['#e8609a','#1b55c4'],rh:function(s){return Math.min(70,300/s.h.length)},wide:function(s){return Math.min(356,Math.max.apply(null,s.max.map(function(v){return Math.min(v,12)}))*26+46)},plate:function(s){var w=this.wide(s);return [180-w/2,60,w,s.h.length*(this.rh(s)+4)+16]},spec:function(s){var q=this.rh(s),w=this.wide(s);return{t:'nim',rows:s.h.map(function(v,i){return [T.rd(10/w),T.rd((10+i*(q+4))/w),T.rd(1-20/w),T.rd(q/w)]})}},at:function(s,h,i){var m=Math.min(s.max[h],12),q=this.rh(s);return [180+(i%12-(m-1)/2)*Math.min(26,300/m),70+h*(q+4)+Math.floor(i/12)*22+q/2-6+(s.max[h]>12?-5:6)]},
 fresh:function(s){var k={r:[],h:[[],[]],o:[[],[]]};s.max.forEach(function(m,h){var l=[];for(var i=0;i<m;i++)if(i<s.h[h])l.push(h+'_'+i);else k.o[i%2].push(h+'_'+i);k.r.push(l)});return k},follow:function(k0,s,m){var k={r:k0.r.map(function(l){return l.slice()}),h:k0.h,o:[k0.o[0].slice(),k0.o[1].slice()]};for(var i=0;i<m.n;i++)k.o[s.turn].push(k.r[m.h].pop());return k},
 man:function(s,p){return ['pebble',p?4:5,11.6]},ink:function(k){var q=k.split('_');return [5,7,3,4,10][(+q[0]+ +q[1])%5]},
 items:function(G){var s=G.s,q=this,r=T.L(11.6),p;G.k.r.forEach(function(l,h){l.forEach(function(k,i){var a=q.at(s,h,i);T.put(G,k,'pebble',q.ink(k),T.X(a[0]),T.Y(a[1]),r,{a:i*1.7+h});G.now[k]=h*100+i})});var n=0,all=s.max.reduce(function(a,b){return a+b},0);G.lie=function(k,p,x,y,l){T.put(G,k,'pebble',q.ink(k),x,y,r,{z:l,a:n*1.3,d:G.fwd&&T.was[k]>=0?(n%6)*70:0});n++;G.now[k]=-1};for(p=0;p<2;p++)T.shelf(G,p,G.k.o[p],[],r,Math.ceil(all*.7))},
 hintAt:function(s,m){var o=[],i;for(i=s.h[m.h]-m.n;i<s.h[m.h];i++){var a=this.at(s,m.h,i);o.push([a[0],a[1],13.4])}return o},signs2:true,cheer:function(){return []},score:function(s){var k=T.keys(s);return [k.o[0].length,k.o[1].length]},note:function(){return 'stones taken'},time:function(k,s,m){return 560+60*m.n},
 tip:function(s){return s.set==='single'?'Take 1 to 3. The last stone '+(s.mis?'loses':'wins'):s.mis?'Do not take the last stone':'Take the last stone to win'}};

TDG.dots={col:['#1b55c4','#e8609a'],geo:function(n){var q=Math.min(300/(n-1),60);return{q:q,x:(360-q*(n-1))/2,y:70+(300-q*(n-1))/2}},plate:function(s){var a=this.geo(s.n),m=Math.max(22,a.q*.46),w=a.q*(s.n-1)+2*m;return [a.x-m,a.y-m,w,w]},spec:function(s){var a=this.geo(s.n);return{t:'dots',n:s.n,g:g(a.x,a.y,a.q)}},tray:false,dots:false,fresh:function(){return{h:[[],[]],o:[[],[]],c:{}}},follow:function(k){return k},
 man:function(s,p){return ['bar',p?5:4,this.geo(s.n).q*.94]},born:function(p){var z=T.Z()[p];return [z[0]+z[2]/2,z[1]+z[3]/2,.01]},bowl:function(){return{4:this.born(0).map(T.rd),5:this.born(1).map(T.rd)}},
 items:function(G){var s=G.s,n=s.n,a=this.geo(n),q=this,C=[4,5,6],i;for(i=0;i<s.e.length;i++){var v=s.e[i];if(v<0)continue;var h=i<n*(n-1),r=h?Math.floor(i/(n-1)):Math.floor((i-n*(n-1))/n),c=h?i%(n-1):(i-n*(n-1))%n,x=a.x+(c+(h?.5:0))*a.q,y=a.y+(r+(h?0:.5))*a.q;T.put(G,'e'+i,'bar',C[v],T.X(x),T.Y(y),T.L(a.q*.96),{a:h?0:Math.PI/2,b:v<2?q.born(v):undefined})}
  s.box.forEach(function(v,i){if(v<0||v>1)return;var c=i%(n-1),r=Math.floor(i/(n-1));T.put(G,'q'+i,'tile',C[v],T.X(a.x+(c+.5)*a.q),T.Y(a.y+(r+.5)*a.q),T.L(a.q*.34),{b:q.born(v),d:G.fwd?420:0})})},
 hintAt:function(s,m){return GAME.cells(s,m,true).map(function(c){return [c[0],c[1],c[2]*.62,.012]})},signs2:true,signs:function(G){if(B.lastM==null||B.state==='menu')return;var c=GAME.cells(G.s,B.lastM)[0];G.m.l=[[T.rd(T.X(c[0])),T.rd(T.Y(c[1])),T.rd(T.L(c[2]*.5)),0,0,.012]]},cheer:function(s,w){return [w?5:4]},time:function(){return 700},score:function(s){return s.sc},note:function(){return 'boxes'},tip:function(){return 'Close a box and you go again'}};

TDG.mancala={col:['#c0121f','#1b55c4'],home:0,low:0,tray:false,dots:false,half:function(s){return s.n*(this.r(s)+6)+27},plate:function(s){var h=this.half(s)+32;return [190-h,60,2*h,240]},r:function(s){return Math.min(28,150/s.n)},pit:function(s,i){var n=s.n,w=2*this.r(s)+12,x=function(c){return 190+(c-(n-1)/2)*w},h=this.half(s);return i<n?[x(i),246,0]:i===n?[190+h,180,1]:i<=2*n?[x(2*n-i),114,0]:[190-h,180,1]},tap:function(s,x,y){var c=Math.floor((x-190)/(2*this.r(s)+12)+s.n/2);return [c<0||c>=s.n?-99:40+(c+.5)*300/s.n,y]},spec:function(s){var q=this,o=[],i,r=this.r(s)+2;for(i=0;i<2*s.n+2;i++){var c=this.pit(s,i),x=g(c[0],c[1],0);o.push([x[0],x[1],T.rd(T.L(c[2]?19.5:r)),T.rd(T.L(c[2]?78:r))])}return{t:'mancala',n:s.n,pits:o}},
 fresh:function(s){var n=0;return{p:s.b.map(function(v,i){var l=[];while(v-->0)l.push('s'+n++);return l})}},
 /* sow stone by stone, exactly as the rules above do, and remember when each one lands */
 follow:function(k0,s,m){var n=s.n,k={p:k0.p.map(function(l){return l.slice()}),w:{}},p=s.turn,o=p*(n+1),at=o+m,all=2*n+2,skip=p?n:2*n+1,home=p?2*n+1:n,t=60,hand=k.p[at],i,guard=0;k.p[at]=[];
  function drop(x,pit,t){k.p[pit].push(x);(k.w[x]=k.w[x]||[]).push([pit,k.p[pit].length-1,t])}
  while(hand.length&&guard++<500){at=(at+1)%all;if(at===skip)continue;drop(hand.shift(),at,t);t+=150;if(hand.length)continue;if(at===home)break;if(s.av&&k.p[at].length>1){hand=k.p[at];k.p[at]=[];t+=330;continue}if(k.p[at].length===1&&at>=o&&at<o+n){var z=2*n-at;if(k.p[z].length){t+=380;var l=k.p[z].concat(k.p[at]);k.p[z]=[];k.p[at]=[];l.forEach(function(x,i){drop(x,home,t+i*45)});t+=l.length*45}}}
  var e=[0,0];for(i=0;i<n;i++){e[0]+=k.p[i].length;e[1]+=k.p[n+1+i].length}if(!e[0]||!e[1]){t+=420;for(i=0;i<2*n+1;i++){if(i===n)continue;var h=i<n?n:2*n+1;k.p[i].slice().forEach(function(x){drop(x,h,t);t+=40});k.p[i]=[]}}k.t=t;return k},
 time:function(k){return k.t+360},seat:function(s,pit,j){var c=this.pit(s,pit),r=6.3,x,y;if(c[2]){var q=j%18,l=Math.floor(j/18);x=c[0]+(q%2?6.6:-6.6)+(l%2?2:0);y=c[1]+(Math.floor(q/2)-4)*13.4+(l%2?5:0);if(y>c[1]+62)y-=12;return [x,y,l,.35]}var n=7,l2=Math.floor(j/n),i=j%n,R=this.r(s)*.56,a=i*Math.PI/3+l2*.5+pit;return [c[0]+(i?Math.cos(a)*R:0),c[1]+(i?Math.sin(a)*R:0),l2,i?.62:0]},
 items:function(G){var s=G.s,q=this,r=T.L(6.1),INK2=[5,7,3,4,10];G.k.p.forEach(function(l,pit){l.forEach(function(x,j){var a=q.seat(s,pit,j),low=.052-.044*Math.sqrt(1-a[3]*a[3])+.002,e={l:low,z:a[2],a:j*1.1},w=G.fwd&&G.k.w&&G.k.w[x];if(w)e.w=w.map(function(v){var b=q.seat(s,v[0],v[1]);return [T.X(b[0]),T.Y(b[1]),0,300,v[2]]});T.put(G,x,'seed',INK2[+x.slice(1)%5],T.X(a[0]),T.Y(a[1]),r,e);G.now[x]=pit})})},
 hintAt:function(s,m){var c=this.pit(s,s.turn*(s.n+1)+m);return [[c[0],c[1],this.r(s)+5]]},signs2:true,signs:function(G,add){var s=G.s,q=this;if(B.state==='play'&&!B.over&&!B.busy&&ST.hints!==false&&(T.pvp()||s.turn===B.hs))GAME.moves(s).forEach(function(i){add('o',q.pit(s,s.turn*(s.n+1)+i),q.r(s)+4.4)});if(B.lastM!=null&&s.lp!==undefined&&B.state!=='menu')add('l',q.pit(s,s.lp*(s.n+1)+B.lastM),q.r(s)+4.4)},
 cheer:function(){return []},score:function(s){return GAME.score(s)},note:function(){return 'in the store'},tip:function(s){return 'Tap one of your pits to sow its stones'}};
/* the number of stones in every pit, next to the pit */
TDG.mancala.extra=function(t){var d=document.createElement('div');d.id='pitn';t.appendChild(d)};TDG.mancala.place=function(){var s=B.s,q=this,h='',i;for(i=0;i<2*s.n+2;i++)h+='<b></b>';if($('pitn').children.length!==2*s.n+2)$('pitn').innerHTML=h;q.numbers()};
TDG.mancala.numbers=function(){var s=B.s,i,e=$('pitn');if(!e||e.children.length!==2*s.n+2)return;for(i=0;i<2*s.n+2;i++){var c=this.pit(s,i),up=c[1]<180,y=c[2]?c[1]+(i>s.n?-1:1)*95:c[1]+(up?-1:1)*(this.r(s)+13),a=T.px(c[0],y),b=e.children[i];a[1]-=T.slope()*.052*T.P[2]*T.K();b.style.left=Math.round(a[0])+'px';b.style.top=Math.round(a[1])+'px';if(b.textContent!==String(s.b[i]))b.textContent=s.b[i]}};
TDG.mancala.buttons=function(){clearTimeout(this.tm);var q=this;this.tm=setTimeout(function(){q.numbers()},Math.max(0,T.wait(0)-400))};

TDG.pentago={col:['#c0121f','#1b55c4'],room:30,plate:function(){return [26,60,308,308]},spec:function(){return{t:'pentago',g:g(36,70,48)}},men:function(){return [18,18]},at:function(s,i){return [36+(i%6+.5)*48,70+(Math.floor(i/6)+.5)*48]},man:function(s,p){return ['marble',p?4:2,15.4]},
 fresh:function(s){var k={c:{},h:[[],[]],o:[[],[]],a:[0,0,0,0]},u=[0,0],p;s.b.forEach(function(v,i){if(v>=0)k.c[i]=v+'_'+u[v]++});for(p=0;p<2;p++)while(u[p]<18)k.h[p].push(p+'_'+u[p]++);return k},
 follow:function(k0,s,m){var k=T.copy(k0),c={},i;k.c[m.p]=T.fromTray(k,s.turn);for(i in k.c){var r=Math.floor(i/6),x=i%6,q=(r>2?2:0)+(x>2?1:0),j=+i;if(q===m.q){var a=r%3,b=x%3,nr=m.d===1?b:2-b,nx=m.d===1?2-a:a;j=(r-a+nr)*6+x-b+nx}c[j]=k.c[i]}k.c=c;k.a[m.q]+=m.d;return k},
 preview:function(G){var p=B.ui.p;if(!(p>=0))return;G.k=T.copy(G.k);G.k.c[p]=T.fromTray(G.k,G.s.turn);G.b=G.s.b.slice();G.b[p]=G.s.turn},
 /* places inside a block are given as they were before it was ever turned */
 items:function(G){var s=G.s,k=G.k,i,q=this;for(i in k.c){var r=Math.floor(i/6),x=i%6,b=(r>2?2:0)+(x>2?1:0),dx=x%3-1,dy=r%3-1,t=((k.a[b]%4)+4)%4,h;while(t--){h=dx;dx=dy;dy=-h}var m=[36+((b%2)*3+1.5+dx)*48,70+((b>>1)*3+1.5+dy)*48];T.put(G,k.c[i],'marble',G.b[i]?4:2,T.X(m[0]),T.Y(m[1]),T.L(15.4),{q:b});G.now[k.c[i]]=+i}
  /* the block turns once the marble has landed */
  var n=0,o=0;for(i in G.now)n++;for(i in T.was)if(T.was[i]>=0)o++;G.spin=G.fwd&&o<n?520:40;
  G.lie=function(key,p,x,y,l){T.put(G,key,'marble',p?4:2,x,y,T.L(15.4),{z:l});G.now[key]=-1};for(var p=0;p<2;p++)T.shelf(G,p,k.h[p],[],T.L(15.4),18)},
 hintAt:function(s,m){var p=this.at(s,m.p),q=[36+((m.q%2)*3+1.5)*48,70+((m.q>>1)*3+1.5)*48];return [[p[0],p[1],19,.021],[q[0],q[1],66,.021]]},signs2:true,signs:function(G,add){var p=B.ui.p;if(p>=0)add('s',this.at(G.s,p),19,.021);if(B.state==='play'&&!(p>=0))G.m.d=(G.m.d||[]).map(function(d){d[5]=.021;return d})},time:function(){return 1250},
 line:function(s){var q=this,at=function(i){return q.at(s,i)};return seg(T.lineOf(s.b,6,6,s.k,0,at)||T.lineOf(s.b,6,6,s.k,1,at),.13)},tip:function(s,u){return u.p>=0?'Now turn a block with an arrow':'Place a marble. '+s.k+' in a row wins'},
 spots:function(){var o=[],q;for(q=0;q<4;q++){var cx=36+((q%2)*3+1.5)*48,cy=70+((q>>1)*3+1.5)*48,f=q===0||q===3;o.push([cx+(q%2?1:-1)*91.2,cy+((q>>1)?-1:1)*43.2,f?-1:1,q,'s']);o.push([cx+(q%2?-1:1)*43.2,cy+((q>>1)?1:-1)*91.2,f?1:-1,q,'v'])}return o},
 extra:function(t){var d=document.createElement('div');d.id='turns';d.hidden=true;this.spots().forEach(function(a){var b=document.createElement('button'),q=a[3],v=a[4]==='v',ang=v?(a[2]>0===(q<2)?0:180):(a[2]>0===(q%2===1)?90:270);b.title='Turn the '+['top left','top right','bottom left','bottom right'][q]+' block '+(a[2]>0?'clockwise':'counter-clockwise');b.innerHTML='<svg viewBox="0 0 40 40" style="transform:rotate('+ang+'deg)"><path d="M6 27Q19 9 29 20" fill="none" stroke="currentColor" stroke-width="5"/><path d="M36 27L24 26L33 13Z" fill="currentColor"/></svg>';b.onclick=function(){B.tap({at:[a[0],a[1]]})};d.appendChild(b)});t.appendChild(d)},
 place:function(x,y,k){var q=$('turns'),z=Math.max(30,Math.min(46,34*k));this.spots().forEach(function(a,i){var p=T.px(a[0],a[1]),b=q.children[i];b.style.width=b.style.height=z+'px';b.style.left=Math.round(p[0]-z/2)+'px';b.style.top=Math.round(p[1]-z/2)+'px'})},buttons:function(mine){var h=!(mine&&B.ui.p>=0),m=B.hintM;if($('turns').hidden!==h)$('turns').hidden=h;this.spots().forEach(function(a,i){var c=m&&m.q===a[3]&&m.d===a[2]?'on':'',b=$('turns').children[i];if(b.className!==c)b.className=c})}};
})();
