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

var S={},gid=0,PAY={1:{1:3},2:{2:12},3:{2:1,3:42},4:{2:1,3:3,4:120},5:{3:2,4:15,5:450},6:{3:1,4:4,5:50,6:1500},7:{3:1,4:2,5:12,6:100,7:2000},8:{4:2,5:12,6:50,7:300,8:5000}};
var G={id:'keno',name:'Keno',emoji:'🔢',tag:'Pick up to 8 numbers. 20 balls are drawn.',best:'Peak chips',opts:[BANKOPT,{k:'bet',l:'Bet',h:'',v:[[5,'5'],[10,'10'],[25,'25']],def:10}],
how:'<p>Tap up to <b>8 numbers</b> from 1-80, then tap <b>Draw</b>. 20 numbers are drawn; the more of yours that hit, the bigger the multiplier on your bet. Tap <b>Quick pick</b> for random numbers.</p>',start:start,act:act};
function start(){gid++;S={id:gid,bank:B_init(S,ST.bet),pk:[],dr:[],keep:1,msg:'Pick 1 to 8 numbers'};render()}
function render(){var h='<div id="kmsg">'+S.msg+'</div><div class="grid" style="grid-template-columns:repeat(10,1fr);gap:2px;width:min(100%,380px);margin-top:4px">';
  for(var n=1;n<=80;n++){var p=S.pk.indexOf(n)>=0,d=S.dr.indexOf(n)>=0;h+='<div data-a="n" data-n="'+n+'" style="text-align:center;padding:8px 0;font-weight:800;font-size:12px;background:'+(p&&d?'#2f9e4f':d?'#c0262d':p?'#e0a000':'rgba(0,0,0,.35)')+';color:'+(p&&!d?'#000':'#fff')+';border-radius:4px;cursor:pointer">'+n+'</div>'}
  var pt=PAY[S.pk.length];h+='</div><div class="mid" style="font-size:11px">'+(pt?Object.keys(pt).map(function(k){return '<span class="chip">'+k+' hit → '+pt[k]+'×</span>'}).join(''):'')+'</div>';
  K_set(h);K_hud([['Chips',S.bank],['Picked',S.pk.length+'/8'],['Bet',ST.bet]]);K_ctl([['draw','🎱','Draw',S.busy||!S.pk.length,1],['qp','🎲','Quick',S.busy],['clr','🧹','Clear',S.busy]])}
function act(d){if(S.busy)return;if(d.a==='n'){S.dr=[];var n=+d.n,i=S.pk.indexOf(n);if(i>=0)S.pk.splice(i,1);else if(S.pk.length<8)S.pk.push(n);else toast('Max 8 numbers');render()}
  else if(d.a==='clr'){S.pk=[];S.dr=[];render()}else if(d.a==='qp'){S.dr=[];var k=S.pk.length||5;S.pk=shuf(Array.from({length:80},function(_,i){return i+1})).slice(0,k);render()}else if(d.a==='draw')draw()}
async function draw(){if(S.bank<ST.bet){B_broke(S,ST.bet+1);return}var my=S.id;S.busy=true;var all=shuf(Array.from({length:80},function(_,i){return i+1})).slice(0,20);S.dr=[];
  for(var i=0;i<20;i++){S.dr.push(all[i]);S.msg='Drawing... '+(i+1)+'/20';render();await sleep(110);if(my!==S.id)return}
  var hit=S.pk.filter(function(n){return S.dr.indexOf(n)>=0}).length,m=(PAY[S.pk.length]||{})[hit]||0,win=m*ST.bet;B_pay(S,win-ST.bet);S.msg=hit+' hit'+(m?' · won '+win:' · no win');S.busy=false;render();B_broke(S,ST.bet)}
/* ---- on the 3D table: numbered balls roll onto a board printed on the felt ---- */
var CALM=matchMedia('(prefers-reduced-motion:reduce)').matches;
function render(){var h='<div id="kmsg">'+S.msg+'</div><div class="casino kn"><div class="kgrid">',n,pt=PAY[S.pk.length],hit=S.pk.filter(function(n){return S.dr.indexOf(n)>=0}).length,done=S.dr.length===20&&!S.busy;
  for(n=1;n<=80;n++){var p=S.pk.indexOf(n)>=0,d=S.dr.indexOf(n)>=0;h+='<div data-a="n" data-n="'+n+'" data-ink="'+(p?'#e7b93c':'rgba(6,14,10,.5)')+'" data-t="'+n+'" data-f="19" data-col="'+(p?'#17130a':'#fffaf0')+'">'+(d?'<i class="ballat" data-prop="ball" data-k="k'+n+'" data-t="'+n+'" data-c="'+Math.floor((n-1)/10)+'"'+(p?' data-on="1"':'')+'></i>':'')+'</div>'}
  h+='</div><div class="side"><table class="ptab"><tr><th>Hits</th><th>Pays</th></tr>'+(pt?Object.keys(pt).reverse().map(function(k){return '<tr'+(done&&+k===hit?' class="hit"':'')+'><td>'+k+'</td><td>'+(pt[k]*ST.bet).toLocaleString('en-US')+'</td></tr>'}).join(''):'<tr><td colspan="2">Pick a number</td></tr>')+'</table></div></div>';
  K_set(h);K_hud([['Chips',S.bank],['Picked',S.pk.length+'/8'],['Hits',S.dr.length?hit:'-'],['Bet',ST.bet]]);K_ctl([['draw','','Draw 20 balls',S.busy||!S.pk.length,1],['qp','','Quick pick',S.busy],['clr','','Clear',S.busy||!S.pk.length]])}
function act(d){if(S.busy)return;var n,i,k;if(d.a==='n'){S.dr=[];n=+d.n;i=S.pk.indexOf(n);if(i>=0)S.pk.splice(i,1);else if(S.pk.length<8)S.pk.push(n);else toast('You can pick 8 numbers');S.msg=S.pk.length?'Press Draw when you are ready':'Pick 1 to 8 numbers';render()}
  else if(d.a==='clr'){S.pk=[];S.dr=[];S.msg='Pick 1 to 8 numbers';render()}else if(d.a==='qp'){S.dr=[];k=S.pk.length||5;S.pk=shuf(Array.from({length:80},function(_,i){return i+1})).slice(0,k);S.msg='Press Draw when you are ready';render()}else if(d.a==='draw'&&S.pk.length)draw()}
async function draw(){if(S.bank<ST.bet){B_broke(S,ST.bet+1);return}var my=S.id,all=shuf(Array.from({length:80},function(_,i){return i+1})).slice(0,20),i;S.busy=true;S.dr=[];S.msg='Here they come';render();await sleep(S.was?520:60);S.was=1;
  for(i=0;i<20;i++){if(my!==S.id)return;S.dr.push(all[i]);S.msg='Ball '+(i+1)+' of 20';render();await sleep(CALM?30:190)}await sleep(CALM?0:560);if(my!==S.id)return;
  var hit=S.pk.filter(function(n){return S.dr.indexOf(n)>=0}).length,m=(PAY[S.pk.length]||{})[hit]||0,win=m*ST.bet;B_pay(S,win-ST.bet);S.msg=hit+(hit===1?' hit':' hits')+(m?', you won '+win:', no win this time');S.busy=false;render();B_broke(S,ST.bet)}

K_run(G);
