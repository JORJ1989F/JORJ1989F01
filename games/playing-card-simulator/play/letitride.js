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

var S={},gid=0,PT=[0,0,2,3,5,8,11,50,200,1000];
var G={id:'letitride',name:'Let It Ride',emoji:'🏇',tag:'Three bets, pull two back, and let the rest ride.',best:'Peak chips',opts:[BANKOPT,{k:'bet',l:'Bet size',h:'You place three equal bets',v:[[5,'5'],[10,'10'],[25,'25']],def:10}],
how:'<p>Place three equal bets. You get 3 cards. <b>Pull back</b> the first bet or <b>Let it ride</b>. A community card is revealed - pull back the second bet or let it ride. The last card is revealed and the remaining bets pay if you hold a <b>pair of 10s or better</b>: pair 1:1, two pair 2:1, trips 3:1, straight 5:1, flush 8:1, full house 11:1, quads 50:1, straight flush 200:1, royal 1000:1.</p>',start:start,act:act};
function start(){gid++;S={id:gid,bank:B_init(S,ST.bet*3),ph:0,hand:[],c:[],bets:3,keep:1,msg:'Tap Deal'};render()}
function win(h){var e=ev5(h);if(e[0]>=2)return PT[e[0]];if(e[0]===1&&e[1]>=10)return 1;return 0}
function render(){var show=S.ph>=1?S.hand.concat(S.c.slice(0,S.ph>=3?2:S.ph>=2?1:0)):[],h='<div id="kmsg">'+S.msg+'</div><div class="who" style="margin-top:6px">COMMUNITY</div><div class="row" style="min-height:76px">'+[0,1].map(function(i){return S.ph>=1&&((i===0&&S.ph>=2)||(i===1&&S.ph>=3))?cardH(S.c[i],{st:'--w:56px'}):cardH(0,{back:S.ph>=1,cls:S.ph>=1?'':'empty',st:'--w:56px'})}).join('')+'</div><div class="who" style="margin-top:10px">YOUR HAND'+(S.ph>=3?' · '+H5[ev5(S.hand.concat(S.c))[0]]:'')+'</div><div class="row" style="min-height:76px">'+S.hand.map(function(c){return cardH(c,{st:'--w:56px'})}).join('')+'</div><div class="mid"><span class="chip">Bets in play: '+S.bets+' × '+ST.bet+'</span></div>';
  K_set(h);K_hud([['Chips',S.bank],['In play',S.bets*ST.bet],['Peak',K.stats.best||S.bank]]);K_ctl(S.ph===1||S.ph===2?[['ride','🏇','Let it ride',false,1],['pull','↩️','Pull back']]:[['deal','🃏','Deal',S.busy,1]])}
function act(d){if(S.busy)return;if(d.a==='deal'&&S.ph!==1&&S.ph!==2){if(S.bank<ST.bet*3){B_broke(S,ST.bet*3);toast('Need three bets');return}var dk=shuf(newDeck());S.hand=dk.splice(0,3);S.c=dk.splice(0,2);S.bets=3;S.ph=1;S.msg='Pull back bet 1, or let it ride?';render()}
  else if((d.a==='ride'||d.a==='pull')&&(S.ph===1||S.ph===2)){if(d.a==='pull')S.bets--;S.ph++;if(S.ph===2)S.msg='Community card 1 revealed. Pull back bet 2?';else{var all=S.hand.concat(S.c),m=win(all),net=m?S.bets*ST.bet*m:0,spent=S.bets*ST.bet;net=m?net:-spent;S.msg=(m?H5[ev5(all)[0]]+' pays '+m+':1':'No qualifying hand')+' · '+(net>=0?'+':'')+net;B_pay(S,net);S.ph=3;render();B_broke(S,ST.bet*3);return}render()}}
/* ---- on the 3D table: betting spots printed on the felt and real chips ---- */
function onT(){var t=0,k;for(k in S.st)t+=S.st[k];for(k in S.pay)t+=S.pay[k];return t}
function betO(){return G.opts.filter(function(o){return o.k==='bet'||o.k==='ante'})[0]}
function stk(k){var v=S.st&&S.st[k]||0,p=S.pay&&S.pay[k]||0;return (v?'<i class="stake" data-prop="chip" data-set="c" data-k="'+k+'" data-v="'+v+'"'+(S.half?' data-to="bank"':'')+'></i>':'')+(p?'<i class="stake pay" data-prop="chip" data-set="c" data-from="bank" data-k="'+k+'w" data-v="'+p+'"></i>':'')}
function amt(k){var v=(S.st&&S.st[k]||0)+(S.pay&&S.pay[k]||0);return v?'<b class="amt">'+v+'</b>':''}
function ring(k,t,o){o=o||{};return '<div class="rs"'+(o.a?' data-a="'+o.a+'" role="button"':'')+' title="'+(o.n||t)+'"><div class="rg" data-ink="-" data-shape="ring" data-t="'+(o.t||'')+'" data-f="'+(o.f||16)+'"'+(S.hit&&S.hit.indexOf(k)>=0?' data-hi="1"':'')+'>'+stk(k)+'</div><div class="cap" data-ink="-" data-shape="word" data-t="'+t+'" data-f="19" data-col="#fff3cf"></div>'+amt(k)+'</div>'}
function house(msg,cards,rings,cls){var o=betO();S.chip=ST[o.k];K_set('<div id="kmsg">'+msg+'</div><i data-prop="hint" data-v="'+(S.to||'me')+'"></i><div class="casino ho '+(cls||'')+'"><div class="hcards">'+cards+'</div><div class="side"><div class="rings">'+rings+'</div>'+chipsH(S,o.v.map(function(x){return x[0]}))+'</div></div>');K_hud([['Chips',S.bank-onT()],['On table',onT()],['Peak',K.stats.best||S.bank]])}
function slot(w){return cardH(0,{cls:'empty',st:'--w:'+w+'px'})}
/* the next round: winnings go home, the bet for it lies there */
function lay(quiet){S.sn=(S.sn||0)+1;S.pay={};S.half=0;S.hit=null;S.to='me';S.st=first();if(!quiet)render()}
/* the end of a round: stakes in won stay and are paid, all others go to the bank */
function settle(won,keep){var id=S.id,n=S.sn=(S.sn||0)+1,st={},pay={},k;for(k in won){if(S.st[k]&&!(keep&&keep[k]))st[k]=S.st[k];if(won[k])pay[k]=won[k]}S.hit=Object.keys(pay);S.st=st;S.pay=pay;S.to='bank';render();setTimeout(function(){if(S.id===id&&S.sn===n)lay()},2100)}
function pick(d,busy){if(busy){toast('Finish this hand first');return}ST[betO().k]=+d.c;saveST();lay()}
function first(){return S.bank>=ST.bet*3?{b1:ST.bet,b2:ST.bet,b3:ST.bet}:{}}
function start(){gid++;S={id:gid,bank:B_init(S,ST.bet*3),ph:0,hand:[],c:[],bets:3,keep:1,msg:'Press Deal'};lay()}
function render(){var w=92,f=function(c,b){return c?cardH(c,{back:b,st:'--w:'+w+'px'}):slot(w)};
  house(S.msg,'<div class="hcol"><div class="who">Shared cards</div><div class="row">'+f(S.c[0],S.ph<2)+f(S.c[1],S.ph<3)+'</div><div class="who act">You'+(S.ph>=3&&S.hand.length?': '+H5[ev5(S.hand.concat(S.c))[0]]:'')+'</div><div class="row">'+f(S.hand[0])+f(S.hand[1])+f(S.hand[2])+'</div></div>',ring('b1','1')+ring('b2','2')+ring('b3','Stays'),'three');
  K_ctl(S.ph===1||S.ph===2?[['ride','','Let it ride',S.busy,1],['pull','','Pull back bet '+S.ph,S.busy]]:[['deal','','Deal',S.busy,1]])}
async function act(d){if(S.busy)return;var my=S.id;if(d.a==='chip')return pick(d,S.ph===1||S.ph===2);
  if(d.a==='deal'&&S.ph!==1&&S.ph!==2){if(S.bank<ST.bet*3){B_broke(S,ST.bet*3);toast('You need three bets');return}var dk=shuf(newDeck());lay(1);S.hand=dk.splice(0,3);S.c=dk.splice(0,2);S.bets=3;S.ph=1;S.msg='Pull back bet 1, or let it ride?';render()}
  else if((d.a==='ride'||d.a==='pull')&&(S.ph===1||S.ph===2)){if(d.a==='pull'){S.bets--;delete S.st['b'+S.ph]}S.ph++;if(S.ph===2){S.msg='The first shared card is open. Pull back bet 2?';render();return}
    S.msg='';S.busy=true;render();await sleep(950);if(my!==S.id)return;S.busy=false;var all=S.hand.concat(S.c),m=win(all),net=m?S.bets*ST.bet*m:-S.bets*ST.bet,won={};if(m)for(var k in S.st)won[k]=ST.bet*m;S.msg=(m?H5[ev5(all)[0]]+' pays '+m+' to 1: you win '+net:'Less than a pair of tens: you lose '+-net);B_pay(S,net);settle(won);B_broke(S,ST.bet*3)}}

K_run(G);
