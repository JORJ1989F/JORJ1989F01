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

var S={},gid=0,tm=null;
var G={id:'bingo',name:'Bingo Rush',emoji:'🅱️',tag:'Dab the called numbers and shout BINGO before the balls run out.',best:'Peak chips',opts:[BANKOPT,{k:'spd',l:'Call speed',h:'',v:[[2200,'Easy'],[1500,'Normal'],[900,'Rush']],def:1500},{k:'auto',l:'Dabbing',h:'',v:[[0,'Manual'],[1,'Auto']],def:0}],
how:'<p>Buy a card (10 chips). Balls are called one by one; tap the matching number on your card to dab it (or use Auto). Complete any <b>row, column or diagonal</b> and tap <b>BINGO!</b> The faster you do it, the bigger the prize (up to 20×). Free centre space.</p>',start:start,act:act};
var LET='BINGO';
function start(){gid++;clearTimeout(tm);var card=[];for(var c=0;c<5;c++){var pool=[];for(var n=c*15+1;n<=c*15+15;n++)pool.push(n);card.push(shuf(pool).slice(0,5))}card[2][2]=0;
  if(S.bank!=null&&S.keep&&S.bank<10){S.bank=null}var bank=B_init(S,10);if(bank<10)bank=ST.bank;S={id:gid,bank:bank-10,card:card,dab:{},called:[],balls:shuf(Array.from({length:75},function(_,i){return i+1})),keep:1,msg:'Get ready...',over:0,calls:0};S.dab['2,2']=1;render();tm=setTimeout(call,900)}
function won(){var d=function(c,r){return S.dab[c+','+r]};for(var i=0;i<5;i++){var a=1,b=1;for(var j=0;j<5;j++){if(!d(i,j))a=0;if(!d(j,i))b=0}if(a||b)return 1}var x=1,y=1;for(var k=0;k<5;k++){if(!d(k,k))x=0;if(!d(k,4-k))y=0}return x||y}
function render(){var last=S.called[S.called.length-1],h='<div id="kmsg">'+S.msg+'</div><div class="mid"><div style="width:74px;height:74px;border-radius:50%;background:#fff;color:#111;display:flex;flex-direction:column;align-items:center;justify-content:center;font:900 28px Roboto,sans-serif;border:5px solid #d6372f">'+(last?'<small style="font-size:12px">'+LET[Math.floor((last-1)/15)]+'</small>'+last:'—')+'</div><div style="max-width:210px;font-size:11px">'+S.called.slice(-12,-1).reverse().map(function(n){return '<span class="chip" style="margin:1px">'+n+'</span>'}).join('')+'</div></div><div class="grid" style="grid-template-columns:repeat(5,58px);gap:4px;margin-top:6px">'+LET.split('').map(function(l){return '<div style="text-align:center;font-weight:900;font-size:20px;color:#ffd75e">'+l+'</div>'}).join('');
  for(var r=0;r<5;r++)for(var c=0;c<5;c++){var n=S.card[c][r],dab=S.dab[c+','+r];h+='<div data-a="d" data-c="'+c+'" data-r="'+r+'" style="height:50px;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:20px;border-radius:8px;cursor:pointer;background:'+(dab?'#d6372f':'#fff')+';color:'+(dab?'#fff':'#111')+'">'+(n||'★')+'</div>'}
  K_set(h+'</div>');K_hud([['Chips',S.bank],['Calls',S.calls+'/75'],['Peak',K.stats.best||S.bank]]);K_ctl([['bingo','📣','BINGO!',S.over,1]])}
function call(){if(S.id!==gid||S.over)return;if(menuOpen||modalOpen){tm=setTimeout(call,300);return}if(!S.balls.length){S.over=1;K_end('No bingo','The balls ran out',false);return}var n=S.balls.pop();S.called.push(n);S.calls++;S.msg='Ball '+LET[Math.floor((n-1)/15)]+n;
  if(ST.auto)for(var c=0;c<5;c++)for(var r=0;r<5;r++)if(S.card[c][r]===n)S.dab[c+','+r]=1;render();tm=setTimeout(call,ST.spd)}
function act(d){if(S.over)return;if(d.a==='d'){var n=S.card[+d.c][+d.r],k=d.c+','+d.r;if(!n||S.dab[k])return;if(S.called.indexOf(n)<0){toast('Not called yet');return}S.dab[k]=1;render()}
  else if(d.a==='bingo'){if(won()){S.over=1;var m=S.calls<=15?20:S.calls<=25?10:S.calls<=40?5:S.calls<=55?3:2,prize=10*m;S.bank+=prize;K.stats.p++;K.stats.w++;if(S.bank>(K.stats.best||0))K.stats.best=S.bank;K_save();render();K_end('BINGO! 🎉','Won '+prize+' chips in '+S.calls+' calls',true)}else{S.msg='Not yet - keep dabbing';render()}}}
/* ---- on the 3D table: the balls are real, the card is paper and the dabs are ink ---- */
function colOf(n){return Math.floor((n-1)/15)}
function render(){var last=S.called[S.called.length-1],show=S.called.slice(-9).reverse(),h='<div id="kmsg">'+S.msg+'</div><div class="casino bg"><div class="bcard"><div class="brow bhead">'+LET.split('').map(function(l,i){return '<b class="c'+i+'">'+l+'</b>'}).join('')+'</div>',r,c;
  for(r=0;r<5;r++){h+='<div class="brow">';for(c=0;c<5;c++){var n=S.card[c][r],dab=S.dab[c+','+r],call=!dab&&n&&S.called.indexOf(n)>=0;h+='<div data-a="d" data-c="'+c+'" data-r="'+r+'" class="bn'+(dab?' dab'+(S.seen&&!S.seen[c+','+r]?' nd':''):'')+(n?'':' free')+(call&&ST.spd>1600?' call':'')+'" style="--t:'+((c*7+r*13)%9-4)+'deg">'+(n||'Free')+'</div>'}h+='</div>'}
  h+='<small>Card '+String(1000+S.id*37%9000)+'</small></div><div class="side"><div class="bnow">'+(last?'<i data-prop="ball" data-k="n'+last+'" data-t="'+LET[colOf(last)]+' '+last+'" data-c="'+colOf(last)+'" data-slow="560"></i>':'')+'</div><div class="bwas">'+show.slice(1).map(function(n){return '<i data-prop="ball" data-k="n'+n+'" data-t="'+LET[colOf(n)]+' '+n+'" data-c="'+colOf(n)+'"></i>'}).join('')+'</div></div></div>';
  K_set(h);S.seen=Object.assign({},S.dab);K_hud([['Chips',S.bank],['Balls',S.calls+'/75'],['Peak',K.stats.best||S.bank]]);K_ctl([['bingo','','Bingo!',S.over,1]])}
function call(){if(S.id!==gid||S.over)return;if(menuOpen||modalOpen){tm=setTimeout(call,300);return}if(!S.balls.length){S.over=1;K_end('No bingo','The balls ran out',false);return}var n=S.balls.pop();S.called.push(n);S.calls++;S.msg=LET[colOf(n)]+' '+n;
  render();if(ST.auto)setTimeout(function(){if(S.id!==gid||S.over)return;var hit=0;for(var c=0;c<5;c++)for(var r=0;r<5;r++)if(S.card[c][r]===n){S.dab[c+','+r]=1;hit=1}if(hit)render()},520);tm=setTimeout(call,ST.spd)}

K_run(G);
