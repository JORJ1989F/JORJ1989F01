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

var S={},gid=0,RED=[1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36];
var G={id:'roulette',name:'Roulette',emoji:'🎡',tag:'European single-zero roulette. Bet on numbers or outside.',best:'Peak chips',opts:[BANKOPT],
how:'<p>Pick a chip size and tap the table to place bets: single numbers pay 35:1, dozens and columns 2:1, and Red/Black, Odd/Even, Low/High pay 1:1. Tap <b>Spin</b> when ready. Zero beats all outside bets.</p>',start:start,act:act};
function col(n){return n===0?'#2f9e4f':RED.indexOf(n)>=0?'#d6372f':'#222'}
function start(){gid++;S={id:gid,bank:B_init(S,5),chip:10,bets:{},hist:S.hist||[],msg:'Place your bets',keep:1,res:null};render()}
function tot(){var t=0;for(var k in S.bets)t+=S.bets[k];return t}
function cell(k,l,bg,w){var b=S.bets[k];return '<div data-a="bet" data-k="'+k+'" style="'+(w?'flex:'+w+';':'')+'background:'+bg+';border:1px solid #fff8;text-align:center;font-weight:800;font-size:12px;padding:6px 0;position:relative;cursor:pointer;min-width:0">'+l+(b?'<span style="position:absolute;right:0;top:-6px;background:#ffd75e;color:#000;border-radius:8px;font-size:9px;padding:0 4px">'+b+'</span>':'')+'</div>'}
function render(){var h='<div id="kmsg">'+S.msg+'</div><div class="mid" style="min-height:70px"><div style="width:64px;height:64px;border-radius:50%;background:'+(S.res!=null?col(S.res):'#444')+';border:4px solid #ffd75e;display:flex;align-items:center;justify-content:center;font:900 26px Roboto,sans-serif">'+(S.res!=null?S.res:'—')+'</div><div style="font-size:12px;max-width:200px">'+S.hist.slice(-10).reverse().map(function(n){return '<span style="display:inline-block;width:22px;text-align:center;margin:1px;background:'+col(n)+'">'+n+'</span>'}).join('')+'</div></div>';
  h+='<div style="display:flex;gap:1px;margin:4px 2px"><div style="display:flex;flex-direction:column;width:26px">'+cell(0,'0',col(0)).replace('padding:6px 0','padding:30px 0')+'</div><div style="flex:1;display:grid;grid-template-columns:repeat(12,1fr);gap:1px">';
  [3,2,1].forEach(function(r){for(var c=0;c<12;c++){var n=c*3+r;h+=cell(n,n,col(n))}});h+='</div></div>';
  h+='<div style="display:flex;gap:1px;margin:2px">'+cell('d1','1st 12','#1d5a37',1)+cell('d2','2nd 12','#1d5a37',1)+cell('d3','3rd 12','#1d5a37',1)+'</div><div style="display:flex;gap:1px;margin:2px">'+cell('low','1-18','#1d5a37',1)+cell('even','Even','#1d5a37',1)+cell('red','Red','#d6372f',1)+cell('black','Black','#222',1)+cell('odd','Odd','#1d5a37',1)+cell('high','19-36','#1d5a37',1)+'</div>'+chipsH(S,[1,5,10,50,100]);
  K_set(h);K_hud([['Chips',S.bank],['On table',tot()],['Peak',K.stats.best||S.bank]]);K_ctl([['spin','🎡','Spin',S.busy||!tot(),1],['clear','🧹','Clear',S.busy||!tot()]])}
function act(d){if(S.busy)return;if(d.a==='chip'){S.chip=+d.c;render()}else if(d.a==='bet'){if(S.bank-tot()<S.chip){toast('Not enough chips');return}S.bets[d.k]=(S.bets[d.k]||0)+S.chip;render()}else if(d.a==='clear'){S.bets={};render()}else if(d.a==='spin')spin()}
async function spin(){var my=S.id;S.busy=true;S.msg='No more bets...';render();var n=Math.floor(Math.random()*37);for(var i=0;i<14;i++){S.res=Math.floor(Math.random()*37);render();await sleep(60+i*18);if(my!==S.id)return}S.res=n;S.hist.push(n);
  var win=0,t=tot();for(var k in S.bets){var b=S.bets[k],w=false,m=1;if(/^\d+$/.test(k)){w=(+k===n);m=35}else if(n>0){if(k==='red')w=RED.indexOf(n)>=0;else if(k==='black')w=RED.indexOf(n)<0;else if(k==='odd')w=n%2===1;else if(k==='even')w=n%2===0;else if(k==='low')w=n<=18;else if(k==='high')w=n>=19;else{w=Math.ceil(n/12)===+k[1];m=2}}if(w)win+=b*(m+1)}
  B_pay(S,win-t);S.msg='Ball landed on '+n+(win?' · won '+(win-t>=0?'+':'')+(win-t):' · lost '+t);S.bets={};S.busy=false;render();B_broke(S,1)}
/* ---- on the 3D table: the wheel, the ball and the chips are real pieces, the layout is printed on the felt ---- */
var CALM=matchMedia('(prefers-reduced-motion:reduce)').matches,SPIN=CALM?300:7200;
function isRed(n){return RED.indexOf(n)>=0}
function pays(k,n){if(/^\d+$/.test(k))return +k===n?35:0;if(!n)return 0;var c=k.charAt(0),i=+k.charAt(1),ok=k==='red'?isRed(n):k==='black'?!isRed(n):k==='odd'?n%2===1:k==='even'?n%2===0:k==='low'?n<=18:k==='high'?n>=19:c==='d'?Math.ceil(n/12)===i:n%3===i%3;return ok?(c==='d'||c==='c'?2:1):0}
function cell(k,t,at,o){o=o||{};var b=S.bets[k];return '<div data-a="bet" data-k="'+k+'" data-ink="'+(o.ink||'-')+'" data-t="'+t+'" data-f="'+(o.f||19)+'"'+(o.shape?' data-shape="'+o.shape+'"':'')+(S.hit!=null&&String(S.hit)===k?' data-hi="1"':'')+' title="'+(o.n||t)+'" style="grid-area:'+at+'">'+(b?'<i class="stake" data-prop="chip" data-k="b'+k+'" data-v="'+b+'"'+(S.paid?' data-from="bank"':'')+'></i><b class="amt">'+b+'</b>':'')+'</div>'}
function render(){var h='<div id="kmsg">'+S.msg+'</div><i data-prop="hint" data-v="'+(S.to||'me')+'"></i><div class="casino rl"><div class="wheel" data-prop="roulette" data-n="'+(S.res==null?'':S.res)+'" data-go="'+(S.go||0)+'" data-ms="'+SPIN+'"></div><div class="side"><div class="hist">'+(S.hist.length?S.hist.slice(-14).reverse().map(function(n){return '<span style="--c:'+(n?isRed(n)?'#b3121f':'#17151a':'#0f6b35')+'">'+n+'</span>'}).join(''):'<em>The last numbers show here</em>')+'</div><div class="rgrid">'+cell('0','0','1/1/4/2',{ink:'#0f6b35',f:24}),n;
  for(n=1;n<=36;n++){var c=Math.floor((n-1)/3),r=(n-1)%3;h+=cell(String(n),n,(3-r)+'/'+(c+2),{ink:isRed(n)?'#a80f1d':'#151317',f:21})}
  [3,2,1].forEach(function(c,i){h+=cell('c'+c,'2 to 1',(i+1)+'/14',{f:13,n:'Column '+c+', pays 2 to 1'})});
  [1,2,3].forEach(function(d){h+=cell('d'+d,['1st 12','2nd 12','3rd 12'][d-1],'4/'+(d*4-2)+'/5/'+(d*4+2),{f:18})});
  [['low','1 to 18'],['even','Even'],['red','',{shape:'#a80f1d',n:'Red'}],['black','',{shape:'#151317',n:'Black'}],['odd','Odd'],['high','19 to 36']].forEach(function(x,i){h+=cell(x[0],x[1],'5/'+(i*2+2)+'/6/'+(i*2+4),x[2]||{f:17})});
  K_set(h+'</div>'+chipsH(S,[1,5,10,50,100])+'</div></div>');K_hud([['Chips',S.bank-(S.busy?S.held:tot())],['On table',tot()],['Peak',K.stats.best||S.bank]]);
  K_ctl([['spin','','Spin',S.busy||!tot(),1],['again','','Repeat bet',S.busy||!S.last||tot()>0],['clear','','Clear',S.busy||!tot()]])}
function act(d){if(S.busy)return;S.to='me';if(d.a==='chip'){S.chip=+d.c;render()}else if(d.a==='bet'){if(S.bank-tot()<S.chip){toast('Not enough chips');return}S.hit=null;S.bets[d.k]=(S.bets[d.k]||0)+S.chip;S.msg='Place your bets';render()}
  else if(d.a==='clear'){S.bets={};render()}else if(d.a==='again'&&S.last){var t=0;for(var k in S.last)t+=S.last[k];if(t>S.bank){toast('Not enough chips');return}S.hit=null;S.bets=Object.assign({},S.last);render()}else if(d.a==='spin'&&tot())spin()}
async function spin(){var my=S.id,n=Math.floor(Math.random()*37),t=tot(),win=0,stay={},k;S.busy=true;S.held=t;S.hit=null;S.last=Object.assign({},S.bets);S.res=n;S.go=(S.go||0)+1;S.msg='No more bets';render();await sleep(SPIN+900);if(my!==S.id)return;
  S.hist.push(n);S.hit=n;for(k in S.bets){var m=pays(k,n);if(m){stay[k]=S.bets[k]*(m+1);win+=stay[k]}}
  S.to='bank';S.bets=stay;S.paid=1;S.msg='The ball landed on '+n+(n?isRed(n)?' red':' black':'')+(win?', '+(win-t>0?'you won '+(win-t):win===t?'you broke even':'you lost '+(t-win)):', you lost '+t);render();await sleep(win?CALM?300:1900:700);if(my!==S.id)return;
  B_pay(S,win-t);S.to='me';S.bets={};S.paid=0;S.busy=false;render();B_broke(S,1)}

K_run(G);
