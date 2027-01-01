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
var G={id:'baccarat',name:'Baccarat',emoji:'💎',tag:'Bet Player, Banker or Tie. Closest to 9 wins.',best:'Peak chips',
opts:[{k:'bank',l:'Starting chips',h:'',v:[[500,'500'],[1000,'1000'],[5000,'5000']],def:1000}],
how:'<p>Pick <b>Player</b>, <b>Banker</b> or <b>Tie</b>, choose a chip size and tap <b>Deal</b>.</p><p>Card values: A=1, 2-9 face value, 10/J/Q/K=0. A hand is the total <b>modulo 10</b>; closest to 9 wins. Third cards are drawn automatically by the standard rules.</p><p>Player pays 1:1, Banker pays 0.95:1 (5% commission), Tie pays 8:1 (Player/Banker bets push on a tie).</p>',start:start,act:act};
function v(c){return c.r>=10?0:c.r}function tot(h){return h.reduce(function(a,c){return a+v(c)},0)%10}
function start(){gid++;var bank=S.bank!=null&&S.bank>=10&&S.keep?S.bank:ST.bank;S={id:gid,bank:bank,side:'P',chip:50,p:[],b:[],msg:'Place your bet',res:'',keep:1};render()}
function row(h,n){return '<div class="row" style="min-height:80px">'+(h.length?h.map(function(c){return cardH(c,{st:'--w:50px'})}).join(''):'')+'</div><div class="chip" style="align-self:center">'+n+(h.length?' · '+tot(h):'')+'</div>'}
function render(){var h='<div id="kmsg">'+S.msg+'</div><div class="who">BANKER</div><div style="display:flex;flex-direction:column;gap:4px">'+row(S.b,'Banker')+'</div><div class="who" style="margin-top:8px">PLAYER</div><div style="display:flex;flex-direction:column;gap:4px">'+row(S.p,'Player')+'</div><div class="mid" style="margin-top:8px">';
  [['P','Player 1:1'],['B','Banker 0.95:1'],['T','Tie 8:1']].forEach(function(x){h+='<button class="bigb'+(S.side===x[0]?'':' off')+'" style="'+(S.side===x[0]?'':'opacity:.55;')+'font-size:14px;padding:10px 12px" data-a="side" data-s="'+x[0]+'">'+x[1]+'</button>'});
  h+='</div><div class="mid">'+[10,50,100,500].map(function(c){return '<span class="chip" style="cursor:pointer;'+(S.chip===c?'background:#e0a000;color:#000':'')+'" data-a="chip" data-c="'+c+'">'+c+'</span>'}).join('')+'</div>';
  K_set(h);K_hud([['Chips',S.bank],['Bet',S.chip],['Side',{P:'Player',B:'Banker',T:'Tie'}[S.side]]]);K_ctl([['deal','🃏','Deal',S.busy,1]])}
function act(d){if(S.busy)return;if(d.a==='side'){S.side=d.s;render()}else if(d.a==='chip'){S.chip=+d.c;render()}else if(d.a==='deal')deal()}
async function deal(){if(S.bank<S.chip){if(S.bank<10){modal('Out of chips','Start fresh?',[{l:'Restart',p:1,f:function(){S.keep=0;K_start()}}])}else toast('Bet is more than your chips');return}
  var my=S.id;S.busy=true;S.bank-=S.chip;var dk=shuf(newDeck());S.p=[];S.b=[];S.msg='Dealing...';render();
  async function d(a){a.push(dk.pop());render();await sleep(500)}
  await d(S.p);await d(S.b);await d(S.p);await d(S.b);if(my!==S.id)return;var pt=tot(S.p),bt=tot(S.b);
  if(pt<8&&bt<8){var p3=null;if(pt<=5){await d(S.p);p3=v(S.p[2])}
    var draw=false;if(p3===null)draw=bt<=5;else if(bt<=2)draw=true;else if(bt===3)draw=p3!==8;else if(bt===4)draw=p3>=2&&p3<=7;else if(bt===5)draw=p3>=4&&p3<=7;else if(bt===6)draw=p3===6||p3===7;
    if(draw)await d(S.b)}
  pt=tot(S.p);bt=tot(S.b);var w=pt>bt?'P':bt>pt?'B':'T',pay=0,m;
  if(S.side===w){pay=w==='P'?S.chip*2:w==='B'?S.chip*1.95:S.chip*9;m='You win '+(pay-S.chip).toFixed(w==='B'?1:0)}else if(w==='T'&&S.side!=='T'){pay=S.chip;m='Tie - bet returned'}else m='You lose '+S.chip;
  S.bank=Math.round(S.bank+pay);S.msg=({P:'Player',B:'Banker',T:'Tie'}[w])+' wins ('+pt+' v '+bt+') · '+m;S.busy=false;
  K.stats.p++;if(pay>S.chip)K.stats.w++;if(S.bank>(K.stats.best||0))K.stats.best=S.bank;K_save();render();if(S.bank<10)setTimeout(function(){modal('Out of chips','The house wins this time',[{l:'Restart',p:1,f:function(){S.keep=0;K_start()}}])},700)}
/* ---- on the 3D table: the layout is printed on the felt and the bet is real chips ---- */
function onT(){return (S.on?S.chip:0)+(S.won||0)}
function start(){gid++;var bank=S.bank!=null&&S.bank>=10&&S.keep?S.bank:ST.bank;S={id:gid,bank:bank,side:'P',chip:Math.min(50,bank),p:[],b:[],msg:'Place your bet',res:'',keep:1,on:1,road:S.road||[]};render()}
function hand(h,n,w){return '<div class="hcol"><div class="who'+(S.win===w?' act':'')+'">'+n+(h.length?': '+tot(h):'')+'</div><div class="row">'+[0,1,2].map(function(i){return h[i]?cardH(h[i],{st:'--w:84px'}):cardH(0,{cls:'empty',st:'--w:84px'})}).join('')+'</div></div>'}
function box(k,t,sub,ink){var me=S.side===k;return '<div class="spot" data-a="side" data-s="'+k+'" role="button" title="'+t+'" data-ink="'+ink+'" data-t="'+t+'" data-f="26" data-sub="'+sub+'"'+(S.win===k?' data-hi="1"':'')+'>'+(me&&S.on?'<i class="stake" data-prop="chip" data-k="bet" data-v="'+S.chip+'"></i>':'')+(me&&S.won?'<i class="stake pay" data-prop="chip" data-from="bank" data-k="betw" data-v="'+S.won+'"></i>':'')+(me&&onT()?'<b class="amt">'+onT()+'</b>':'')+'</div>'}
function render(){K_set('<div id="kmsg">'+S.msg+'</div><i data-prop="hint" data-v="'+(S.to||'me')+'"></i><div class="casino bac"><div class="pair2">'+hand(S.p,'Player','P')+hand(S.b,'Banker','B')+'</div><div class="bacgrid">'+box('P','Player','1 to 1','#123f86')+box('T','Tie','8 to 1','#0d5a30')+box('B','Banker','0.95 to 1','#8f0f1c')+'</div><div class="hist road">'+(S.road.length?S.road.slice(-16).map(function(k){return '<span class="'+k+'" title="'+({P:'Player',B:'Banker',T:'Tie'}[k])+'">'+k+'</span>'}).join(''):'<em>The last winners show here</em>')+'</div>'+chipsH(S,[10,50,100,500])+'</div>');
  K_hud([['Chips',S.bank-onT()],['On table',onT()],['Peak',K.stats.best||S.bank]]);K_ctl([['deal','','Deal',S.busy,1]])}
function calm(){S.sn=(S.sn||0)+1;S.won=0;S.to='me';S.win='';S.on=S.bank>=S.chip?1:0}
function act(d){if(S.busy)return;if(d.a==='side'){calm();S.side=d.s;render()}else if(d.a==='chip'){if(+d.c>S.bank){toast('Not enough chips');return}S.chip=+d.c;calm();render()}else if(d.a==='deal')deal()}
async function deal(){if(S.bank<S.chip){if(S.bank<10)B_broke(S,10);else toast('The bet is more than your chips');return}
  var my=S.id,n;calm();S.busy=true;var dk=shuf(newDeck());S.p=[];S.b=[];S.msg='No more bets';render();
  async function d(a){a.push(dk.pop());render();await sleep(560)}
  for(n=0;n<4;n++){await d(n%2?S.b:S.p);if(my!==S.id)return}var pt=tot(S.p),bt=tot(S.b);
  if(pt<8&&bt<8){var p3=null;if(pt<=5){await d(S.p);if(my!==S.id)return;p3=v(S.p[2])}
    var draw=false;if(p3===null)draw=bt<=5;else if(bt<=2)draw=true;else if(bt===3)draw=p3!==8;else if(bt===4)draw=p3>=2&&p3<=7;else if(bt===5)draw=p3>=4&&p3<=7;else if(bt===6)draw=p3===6||p3===7;
    if(draw){await d(S.b);if(my!==S.id)return}}
  await sleep(420);if(my!==S.id)return;pt=tot(S.p);bt=tot(S.b);var w=pt>bt?'P':bt>pt?'B':'T',net=-S.chip,m;
  if(S.side===w){net=Math.round(S.bank+S.chip*(w==='P'?1:w==='B'?.95:8))-S.bank;m='you win '+net}else if(w==='T'){net=0;m='your bet comes back'}else m='you lose '+S.chip;
  S.bank+=net;S.win=w;S.road.push(w);S.won=Math.max(0,net);S.on=net<0?0:1;S.to='bank';S.msg=({P:'Player',B:'Banker',T:'Tie'}[w])+(w==='T'?', ':' wins, ')+pt+' to '+bt+': '+m;S.busy=false;
  K.stats.p++;if(net>0)K.stats.w++;if(S.bank>(K.stats.best||0))K.stats.best=S.bank;K_save();render();n=S.sn=(S.sn||0)+1;setTimeout(function(){if(S.id===my&&S.sn===n){var x=S.win;calm();S.win=x;render()}},2300);B_broke(S,10)}

K_run(G);
