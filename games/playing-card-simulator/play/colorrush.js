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

/* shared card-game kit */
function fanH(n,w,d){var h='<div class="fan">';for(var i=0;i<n;i++)h+=cardH(0,{back:1,st:'--w:'+w+'px',d:d||''});return h+'</div>'}
var K={G:null,stats:{p:0,w:0,best:0}};
function cardH(c,o){o=o||{};var red=c&&(c.s===1||c.s===2);return '<div class="cd'+(red?' red':'')+(o.back?' back':'')+(o.sel?' sel':'')+(o.dim?' dim':'')+(o.cls?' '+o.cls:'')+'" '+(o.n>1?'data-n="'+o.n+'" ':'')+(o.d||'')+(o.st?' style="'+o.st+'"':'')+'>'+(o.back||!c?'':'<b>'+RK[c.r]+'</b><i>'+SU[c.s]+'</i>')+'</div>'}
function newDeck(jok){var d=[];for(var s=0;s<4;s++)for(var r=1;r<=13;r++)d.push({r:r,s:s,id:s*13+r});return d}
function K_hud(a){var h=a.map(function(x){return '<div class="cell"><small>'+x[0]+'</small><b>'+x[1]+'</b></div>'}).join(''),e=$('hud');if(e.__h===h&&e.firstChild)return;var l=a.map(function(x){return x[0]}).join('|'),q=e.querySelectorAll('.cell>b'),i,t,k=e.__l===l&&q.length===a.length;e.__h=h;e.__l=l;for(i=0;k&&i<a.length;i++){t=q[i].firstChild;if(!t||t.nodeType!==3||t.nextSibling||/[<&]/.test(a[i][1]))k=false}if(!k){e.innerHTML=h;return}for(i=0;i<a.length;i++){t=q[i].firstChild;if(t.data!==String(a[i][1]))t.data=String(a[i][1])}}
function K_set(h){var t=$('table'),sc=t.scrollTop;t.innerHTML=h;t.scrollTop=sc}
function K_msg(t){var m=$('kmsg');if(m)m.textContent=t}
function K_ctl(list){var h=list.map(function(b){return '<button data-c="'+b[0]+'"'+(b[3]?' disabled':'')+(b[4]?' class="pri"':'')+'><span>'+b[1]+'</span>'+b[2]+'</button>'}).join('');$('ctl').innerHTML=h+'<button id="bNew"><span>🔄</span>New</button><button id="bMenu"><span>☰</span>Menu</button>';$('bNew').onclick=function(){K_start()};$('bMenu').onclick=K_menu}
function K_load(){try{var a=JSON.parse(localStorage.getItem(GKEY+'.stats')||'null');if(a)K.stats=Object.assign(K.stats,a)}catch(e){}}
function K_save(){try{localStorage.setItem(GKEY+'.stats',JSON.stringify(K.stats))}catch(e){}}
function K_end(title,sub,win){K.over=true;K.stats.p++;if(win)K.stats.w++;K_save();setTimeout(function(){modal(title,sub,[{l:'Play again',p:1,f:K_start},{l:'Menu',f:K_menu}])},500)}
function K_start(){K.over=false;menuOpen=false;$('menu').classList.remove('on');closeModal();K.busy=false;var tb=$('table');tb.classList.add('cdeal');clearTimeout(K.dt);K.dt=setTimeout(function(){tb.classList.remove('cdeal')},900);K.G.start();}
function K_menu(){var G=K.G;menuOpen=true;var h='<div class="mscroll"><h1>'+G.emoji+' '+G.name+'</h1><p class="tag">'+G.tag+'</p>';
  if(K.started&&!K.over)h+='<div class="seg" style="margin-bottom:8px"><button id="mResume" class="sel" style="flex:1">▶ Resume</button></div>';
  G.opts.forEach(function(o){h+=seg(o.k,o.l,o.h||'',o.v)});
  h+='<div class="stats"><b>🏆 Record</b><span>Played '+K.stats.p+'</span><span>Wins '+K.stats.w+'</span>'+(G.best?'<span>'+G.best+' '+(K.stats.best||0)+'</span>':'')+'</div>';
  h+='<div class="how">'+G.how+'</div><div style="height:12px"></div></div><div class="startbar"><button id="mStart">'+(K.started&&!K.over?'New game':'Play')+'</button></div>';
  $('menu').innerHTML=h;$('menu').classList.add('on')}
function K_run(G){K.G=G;GKEY='cg_'+G.id;var def={};G.opts.forEach(function(o){def[o.k]=o.def});loadST(def);K_load();
  $('menu').addEventListener('click',function(e){var t=e.target.closest('button');if(!t)return;if(t.id==='mStart'){K.started=true;K_start();return}if(t.id==='mResume'){menuOpen=false;$('menu').classList.remove('on');return}
    var sg=t.closest('.seg');if(sg&&sg.dataset.k){var v=t.dataset.v;ST[sg.dataset.k]=(v==='true'?true:v==='false'?false:(isNaN(+v)||v===''?v:+v));saveST();[].forEach.call(sg.children,function(b){b.classList.toggle('sel',b===t)})}});
  $('table').addEventListener('click',function(e){if(menuOpen||modalOpen||K.over)return;var t=e.target.closest('[data-a]');if(!t)return;G.act(t.dataset,t)});
  $('ctl').addEventListener('click',function(e){if(menuOpen||modalOpen)return;var t=e.target.closest('button[data-c]');if(!t||t.disabled)return;G.act({a:t.dataset.c},t)});
  K_ctl([]);K_menu();
  if(location.hash==='#test')window.__K=K}
var BANKOPT={k:'bank',l:'Starting chips',h:'',v:[[500,'500'],[1000,'1000'],[5000,'5000']],def:1000};
function B_init(S0,min){return(S0.bank!=null&&S0.keep&&S0.bank>=min)?S0.bank:ST.bank}
function B_pay(S,net){S.bank+=net;K.stats.p++;if(net>0)K.stats.w++;if(S.bank>(K.stats.best||0))K.stats.best=S.bank;K_save()}
function B_broke(S,min){if(S.bank<min){setTimeout(function(){modal('Out of chips','Start fresh?',[{l:'Restart',p:1,f:function(){S.keep=0;K_start()}}])},900);return true}return false}
function chipsH(S,list){return '<div class="tray">'+list.map(function(c){return '<span class="pchip" role="button" title="Chips of '+c+'" data-a="chip" data-c="'+c+'" data-prop="chip" data-face="1" data-k="sel'+c+'" data-v="'+c+'"'+(S.chip===c?' data-on="1"':'')+'></span>'}).join('')+'</div>'}
var DIE=['','⚀','⚁','⚂','⚃','⚄','⚅'];
function ev5(h){var r=h.map(function(c){return c.r===1?14:c.r}).sort(function(a,b){return b-a}),fl=h.every(function(c){return c.s===h[0].s}),cnt={};r.forEach(function(x){cnt[x]=(cnt[x]||0)+1});
  var g=Object.keys(cnt).map(function(k){return[cnt[k],+k]}).sort(function(a,b){return b[0]-a[0]||b[1]-a[1]}),tb=[];g.forEach(function(x){tb.push(x[1])});
  var st=g.length===5&&(r[0]-r[4]===4||r.join()==='14,5,4,3,2');if(st&&r.join()==='14,5,4,3,2')tb=[5,4,3,2,1];
  var cat=st&&fl?(r[0]===14&&r[4]===10?9:8):g[0][0]===4?7:(g[0][0]===3&&g[1][0]===2)?6:fl?5:st?4:g[0][0]===3?3:(g[0][0]===2&&g[1][0]===2)?2:g[0][0]===2?1:0;return[cat].concat(tb)}
function cmpL(a,b){for(var i=0;i<Math.max(a.length,b.length);i++){if((a[i]||0)!==(b[i]||0))return(a[i]||0)>(b[i]||0)?1:-1}return 0}
var H5=['High card','Pair','Two pair','Three of a kind','Straight','Flush','Full house','Four of a kind','Straight flush','Royal flush'];

var S={},gid=0,NM=['You','Robo','Pixel','Turbo'],CN={R:'Red',Y:'Yellow',G:'Green',B:'Blue'};
var G={id:'colorrush',name:'Color Rush',emoji:'🌈',tag:'Be the first to empty your hand. Match colour or number!',
opts:[{k:'opp',l:'Opponents',h:'Computer players',v:[[1,'1'],[2,'2'],[3,'3']],def:2},{k:'cards',l:'Starting cards',h:'Cards dealt to each player',v:[[5,'5'],[7,'7']],def:7}],
how:'<p><b>Goal:</b> get rid of all your cards first.</p><p>Play a card that matches the top card by <b>colour, number or symbol</b>. ⊘ skips the next player, ⇄ reverses direction, +2 makes the next player draw two and miss a turn. ★ Wild lets you pick the colour; +4 does the same and the next player draws four.</p><p>No match? Tap <b>Draw</b>. If the drawn card fits you may play it, otherwise tap Pass. Watch for <b>Last card!</b> when a player has one card left.</p>',start:start,act:act};
function mk(){var d=[];['R','Y','G','B'].forEach(function(c){d.push({col:c,k:'n',v:0});for(var v=1;v<=9;v++)d.push({col:c,k:'n',v:v},{col:c,k:'n',v:v});['s','r','d'].forEach(function(k){d.push({col:c,k:k},{col:c,k:k})})});for(var i=0;i<4;i++)d.push({col:null,k:'w'},{col:null,k:'f'});return shuf(d)}
function tp(){return S.di[S.di.length-1]}
function nx(p,s){return(((p+S.dir*s)%S.n)+S.n*4)%S.n}
function ok(c){var t=tp();return c.k==='w'||c.k==='f'||c.col===S.col||(c.k===t.k&&(c.k!=='n'||c.v===t.v))}
function dr(p,n){for(var i=0;i<n;i++){if(!S.dr.length){var t=S.di.pop();S.dr=shuf(S.di);S.di=[t];if(!S.dr.length)return}S.h[p].push(S.dr.pop())}}
var CO={R:0,Y:1,G:2,B:3,n:4};function sortH(){S.h[0].sort(function(a,b){return (CO[a.col||'n']-CO[b.col||'n'])||((a.v||0)-(b.v||0))||(a.k<b.k?-1:1)})}
function sym(c){return c.k==='n'?c.v:c.k==='s'?'⊘':c.k==='r'?'⇄':c.k==='d'?'+2':c.k==='w'?'★':'+4'}
function ucH(c,o){o=o||{};return '<div class="uc '+(c.col||'W')+(o.dim?' dim':'')+(o.ok?' ok':'')+(o.sm?' sm':'')+'" '+(o.n>1?'data-n="'+o.n+'" ':'')+(o.d||'')+'>'+sym(c)+'</div>'}
function start(){gid++;var n=ST.opp+1;S={id:gid,n:n,h:[],dir:1,turn:0,drew:false,dr:mk(),di:[],msg:'Your turn'};for(var i=0;i<n;i++){S.h.push([]);dr(i,ST.cards)}
  var c;do{c=S.dr.pop();if(c.k!=='n')S.dr.unshift(c)}while(c.k!=='n');S.di.push(c);S.col=c.col;sortH();render()}
function render(){var h='<div id="kmsg">'+S.msg+'</div><div class="mid">';
  for(var i=1;i<S.n;i++)h+='<div style="text-align:center"><div class="who'+(S.turn===i?' act':'')+'">'+NM[i]+(S.h[i].length===1?' · Last card!':'')+'</div><div class="fan">'+Array(S.h[i].length+1).join('<div class="uc back sm"></div>')+'</div><div class="chip">'+S.h[i].length+'</div></div>';
  h+='</div><div class="mid"><div style="text-align:center"><div class="uc back" data-n="'+S.dr.length+'" data-a="draw"></div><div class="chip">'+S.dr.length+' left</div></div><div style="text-align:center">'+ucH({col:S.col,k:tp().k,v:tp().v},{n:S.di.length})+'<div class="chip">'+CN[S.col]+' '+(S.dir>0?'↻':'↺')+'</div></div></div>';
  h+='<div class="who'+(S.turn===0?' act':'')+'">YOUR HAND'+(S.h[0].length===1?' · Last card!':'')+'</div><div class="hand">'+S.h[0].map(function(c,i){return ucH(c,{d:'data-a="p" data-i="'+i+'"',ok:S.turn===0&&ok(c),dim:S.turn===0&&!ok(c)})}).join('')+'</div>';
  K_set(h);K_hud([['Cards',S.h[0].length],['Opp',S.h.slice(1).map(function(x){return x.length}).join('/')],['Turn',NM[S.turn]]]);
  K_ctl([['draw','🂠','Draw',S.turn!==0||S.drew,1],['pass','⏭','Pass',!(S.turn===0&&S.drew)]])}
function colour(cb){modal('Pick a colour','Your wild card',[['R','🔴 Red'],['Y','🟡 Yellow'],['G','🟢 Green'],['B','🔵 Blue']].map(function(x){return{l:x[1],f:function(){cb(x[0])}}}))}
function act(d){if(S.turn!==0||S.busy)return;
  if(d.a==='p'){var i=+d.i,c=S.h[0][i];if(!c||!ok(c)){toast('That card does not match');return}if(c.col)go(i,c.col);else colour(function(col){go(i,col)})}
  else if(d.a==='draw'){if(S.drew)return;dr(0,1);var c2=S.h[0][S.h[0].length-1];sortH();if(ok(c2)){S.drew=true;S.msg='Play it or pass';render()}else{S.msg='No match - passing';next(1)}}
  else if(d.a==='pass'){if(S.drew)next(1)}}
function go(i,col){var r=play(0,i,col);if(r<0)return;S.drew=false;next(r)}
function play(p,i,col){var c=S.h[p].splice(i,1)[0];S.di.push(c);S.col=c.col||col;var st=1;
  if(c.k==='s')st=2;else if(c.k==='r'){if(S.n===2)st=2;else S.dir*=-1}else if(c.k==='d'){dr(nx(p,1),2);st=2}else if(c.k==='f'){dr(nx(p,1),4);st=2}
  if(!S.h[p].length){S.h[p].length=0;sortH();render();K_end(p===0?'You win! 🎉':NM[p]+' wins','Round over',p===0);return -1}
  S.msg=NM[p]+' played '+(c.col?CN[c.col]+' ':'')+sym(c)+(S.h[p].length===1?' - Last card!':'');if(p===0)sortH();return st}
function next(st){S.turn=nx(S.turn,st);S.drew=false;render();if(S.turn!==0)cpu()}
async function cpu(){var my=S.id;S.busy=true;
  while(S.turn!==0&&!K.over){await sleep(800);if(my!==S.id)return;var p=S.turn,h=S.h[p],idx=-1,best=-9;
    for(var i=0;i<h.length;i++)if(ok(h[i])){var c=h[i],sc=c.k==='n'?1:c.k==='w'?0:c.k==='f'?-1:2;if(c.col===S.col)sc+=.5;if(h.length<=3&&c.k!=='n')sc+=2;if(sc>best){best=sc;idx=i}}
    if(idx<0){dr(p,1);var l=h[h.length-1];if(l&&ok(l))idx=h.length-1;else{S.msg=NM[p]+' drew a card';S.turn=nx(p,1);render();continue}}
    var c3=h[idx],col=c3.col;if(!col){var cnt={R:0,Y:0,G:0,B:0};h.forEach(function(x){if(x.col)cnt[x.col]++});col=Object.keys(cnt).sort(function(a,b){return cnt[b]-cnt[a]})[0]}
    var st=play(p,idx,col);if(st<0){S.busy=false;return}S.turn=nx(p,st);render()}
  if(my===S.id)S.busy=false}
K_run(G);
