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

var S={},gid=0;
var G={id:'tcpoker',name:'Three Card Poker',emoji:'🂡',tag:'Beat the dealer with three cards.',best:'Peak chips',
opts:[{k:'bank',l:'Starting chips',h:'',v:[[500,'500'],[1000,'1000'],[5000,'5000']],def:1000},{k:'ante',l:'Ante',h:'Play bet matches the ante',v:[[10,'10'],[25,'25'],[100,'100']],def:25}],
how:'<p>Place an <b>Ante</b> (and an optional <b>Pair Plus</b>). See your 3 cards, then <b>Play</b> (bet equal to the ante) or <b>Fold</b>.</p><p>Dealer needs Queen-high or better to qualify; if not, the ante pays 1:1 and the Play bet pushes. Hands: straight flush, three of a kind, straight, flush, pair, high card.</p><p>Ante bonus: straight 1:1, three of a kind 4:1, straight flush 5:1. Pair Plus: pair 1:1, flush 4:1, straight 6:1, trips 30:1, straight flush 40:1.</p>',start:start,act:act};
var HN=['High card','Pair','Flush','Straight','Three of a kind','Straight flush'];
function rv(c){return c.r===1?14:c.r}
function ev(h){var r=h.map(rv).sort(function(a,b){return b-a}),fl=h[0].s===h[1].s&&h[1].s===h[2].s,st=(r[0]-r[2]===2&&r[0]!==r[1]&&r[1]!==r[2]),a2=(r.join()==='14,3,2');if(a2){st=true;r=[3,2,1]}
  if(st&&fl)return[5].concat(r);if(r[0]===r[2])return[4].concat(r);if(st)return[3].concat(r);if(fl)return[2].concat(r);if(r[0]===r[1])return[1,r[0],r[2]];if(r[1]===r[2])return[1,r[1],r[0]];return[0].concat(r)}
function cmp(a,b){for(var i=0;i<Math.max(a.length,b.length);i++){if((a[i]||0)!==(b[i]||0))return(a[i]||0)>(b[i]||0)?1:-1}return 0}
function start(){gid++;var bank=S.bank!=null&&S.bank>=ST.ante&&S.keep?S.bank:ST.bank;S={id:gid,bank:bank,pp:false,ph:0,p:[],d:[],keep:1,msg:'Place your bet'};render()}
function render(){var h='<div id="kmsg">'+S.msg+'</div><div class="who">DEALER</div><div class="row" style="min-height:92px">'+(S.d.length?S.d.map(function(c){return cardH(c,{back:S.ph===1,st:'--w:62px'})}).join(''):'')+'</div><div class="who" style="margin-top:10px">YOU'+(S.p.length&&S.ph>=1?' · '+HN[ev(S.p)[0]]:'')+'</div><div class="row" style="min-height:92px">'+S.p.map(function(c){return cardH(c,{st:'--w:62px'})}).join('')+'</div>';
  if(S.ph===0)h+='<div class="mid"><button class="bigb'+(S.pp?'':' off')+'" style="font-size:14px;'+(S.pp?'':'opacity:.55;')+'" data-a="pp">Pair Plus '+(S.pp?'✔ '+ST.ante:'off')+'</button></div>';
  K_set(h);K_hud([['Chips',S.bank],['Ante',ST.ante],['Peak',K.stats.best||S.bank]]);K_ctl(S.ph===1?[['play','✅','Play '+ST.ante,false,1],['fold','🏳️','Fold']]:[['deal','🃏','Deal',S.ph===2,1]])}
function act(d){if(S.busy)return;if(d.a==='pp'&&S.ph===0){S.pp=!S.pp;render()}
  else if(d.a==='deal'&&S.ph===0){var need=ST.ante*2+(S.pp?ST.ante:0);if(S.bank<ST.ante*2){if(S.bank<ST.ante){modal('Out of chips','Start fresh?',[{l:'Restart',p:1,f:function(){S.keep=0;K_start()}}])}else toast('Need ante + play chips');return}
    if(S.pp&&S.bank<need)S.pp=false;S.bank-=ST.ante+(S.pp?ST.ante:0);var dk=shuf(newDeck());S.p=dk.splice(0,3);S.d=dk.splice(0,3);S.ph=1;S.msg='Play or fold?';render()}
  else if(d.a==='play'&&S.ph===1)show(true);else if(d.a==='fold'&&S.ph===1)show(false)}
function show(play){var A=ST.ante,pe=ev(S.p),de=ev(S.d),net=0,m=[],pay=0;S.ph=2;
  if(S.pp){var pt={1:1,2:4,3:6,4:30,5:40}[pe[0]];if(pt){pay+=A+A*pt;m.push('Pair Plus +'+A*pt)}else m.push('Pair Plus lost')}
  if(!play){m.push('Folded - ante lost')}else{S.bank-=A;var q=de[0]>0||de[1]>=12;var ab={3:1,4:4,5:5}[pe[0]]||0;if(ab){pay+=A*ab;m.push('Ante bonus +'+A*ab)}
    if(!q){pay+=A*2+A;m.push('Dealer does not qualify - ante pays')}else{var c=cmp(pe,de);if(c>0){pay+=A*2*2;m.push('You beat the dealer ('+HN[de[0]]+')')}else if(c<0)m.push('Dealer wins with '+HN[de[0]]);else{pay+=A*2;m.push('Push')}}}
  S.bank+=pay;S.msg=m.join(' · ');S.busy=false;K.stats.p++;if(play&&pay>A*2)K.stats.w++;if(S.bank>(K.stats.best||0))K.stats.best=S.bank;K_save();render();
  setTimeout(function(){S.ph=0;S.p=[];S.d=[];S.msg=S.bank<ST.ante?'Out of chips':'Place your bet';render();if(S.bank<ST.ante)modal('Out of chips','Start fresh?',[{l:'Restart',p:1,f:function(){S.keep=0;K_start()}}])},2600)}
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
function first(){return S.bank>=ST.ante*2?(S.pp&&S.bank>=ST.ante*3?{pp:ST.ante,ante:ST.ante}:{ante:ST.ante}):{}}
function start(){gid++;var bank=S.bank!=null&&S.bank>=ST.ante&&S.keep?S.bank:ST.bank,pp=S.pp;S={id:gid,bank:bank,pp:!!pp,ph:0,p:[],d:[],keep:1,msg:'Press Deal, or add a Pair Plus bet'};lay()}
function render(){var w=100,three=function(h,b){return '<div class="row">'+[0,1,2].map(function(i){return h[i]?cardH(h[i],{back:b,st:'--w:'+w+'px'}):slot(w)}).join('')+'</div>'};
  house(S.msg,'<div class="hcol"><div class="who">Dealer'+(S.d.length&&S.ph===2?': '+HN[ev(S.d)[0]]:'')+'</div>'+three(S.d,S.ph===1)+'<div class="who act">You'+(S.p.length?': '+HN[ev(S.p)[0]]:'')+'</div>'+three(S.p)+'</div>',ring('pp','Pair Plus',{a:'pp',t:'Side|bet',n:'Pair Plus side bet'})+ring('ante','Ante')+ring('play','Play'),'three');
  K_ctl(S.ph===1?[['play','','Play '+ST.ante,S.busy,1],['fold','','Fold',S.busy]]:[['deal','','Deal',S.busy,1],['pp','',S.pp?'No Pair Plus':'Add Pair Plus',S.busy]])}
async function act(d){if(S.busy)return;var my=S.id,A=ST.ante;if(d.a==='chip')return pick(d,S.ph===1);
  if(d.a==='pp'&&S.ph!==1){S.pp=!S.pp;if(S.pp&&S.bank<A*3){S.pp=false;toast('Not enough chips');return}if(S.ph===2){S.ph=0;S.p=[];S.d=[]}S.msg=S.pp?'Pair Plus pays from a pair up':'Press Deal';lay()}
  else if(d.a==='deal'&&S.ph!==1){if(S.bank<A*2){if(S.bank<A)B_broke(S,A);else toast('You need the ante and the play bet');return}if(S.pp&&S.bank<A*3)S.pp=false;var dk=shuf(newDeck());lay(1);S.p=dk.splice(0,3);S.d=dk.splice(0,3);S.ph=1;S.msg='Play or fold?';render()}
  else if(d.a==='play'&&S.ph===1){S.st.play=A;S.ph=2;S.msg='';S.busy=true;render();await sleep(1150);if(my!==S.id)return;S.busy=false;show(true)}else if(d.a==='fold'&&S.ph===1){S.ph=2;show(false)}}
function show(play){var A=ST.ante,pe=ev(S.p),de=ev(S.d),m=[],pay=0,won={},cut={},spent=A+(S.st.pp?A:0)+(play?A:0);
  if(S.st.pp){var pt={1:1,2:4,3:6,4:30,5:40}[pe[0]];if(pt){pay+=A+A*pt;won.pp=A*pt;m.push('Pair Plus +'+A*pt)}else m.push('Pair Plus lost')}
  if(!play)m.unshift('Folded, the ante is lost');else{var q=de[0]>0||de[1]>=12,ab=({3:1,4:4,5:5}[pe[0]]||0)*A;if(ab){pay+=ab;m.push('Ante bonus +'+ab)}
    if(!q){pay+=A*3;won.ante=A+ab;won.play=0;m.unshift('The dealer does not qualify, the ante pays')}else{var c=cmp(pe,de);if(c>0){pay+=A*4;won.ante=A+ab;won.play=A;m.unshift('You beat '+HN[de[0]].toLowerCase())}else if(c<0){if(ab){won.ante=ab;cut.ante=1}m.unshift('The dealer wins with '+HN[de[0]].toLowerCase())}else{pay+=A*2;won.ante=ab;won.play=0;m.unshift('Even hands, bets returned')}}}
  S.bank+=pay-spent;S.net=pay-spent;S.msg=m.join('. ');K.stats.p++;if(play&&pay>A*2)K.stats.w++;if(S.bank>(K.stats.best||0))K.stats.best=S.bank;K_save();settle(won,cut);B_broke(S,A)}

K_run(G);
