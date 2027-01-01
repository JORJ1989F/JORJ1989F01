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

var S={},gid=0,SY=['🍒','🍋','⭐','💎','🔔','🍀'],PZ={'🍒':2,'🍋':3,'🍀':5,'🔔':10,'⭐':25,'💎':100};
var G={id:'scratch',name:'Scratch Cards',emoji:'🎟️',tag:'Scratch six boxes. Match three to win.',best:'Peak chips',opts:[BANKOPT,{k:'cost',l:'Card price',h:'Prizes scale with price',v:[[5,'5'],[10,'10'],[50,'50']],def:10}],
how:'<p>Buy a ticket, then rub the silver off the six boxes with your finger or the mouse (or press <b>Scratch it all</b>). Three of the same symbol win: cherries pay 2 times the price, lemons 3, clovers 5, bells 10, stars 25 and diamonds 100.</p>',start:start,act:act};
function swipeInit(){var tb=$('table');if(!tb||tb.__sw)return;tb.__sw=1;tb.style.touchAction='none';var down=false;
  function hit(e){if(menuOpen||modalOpen||K.over||!S.cells)return;var el=document.elementFromPoint(e.clientX,e.clientY),t=el&&el.closest&&el.closest('[data-a="s"]');if(t&&S.open.indexOf(+t.dataset.i)<0)G.act({a:'s',i:t.dataset.i},t)}
  tb.addEventListener('pointerdown',function(e){if(!e.target.closest('[data-a="s"]'))return;down=true;try{e.target.releasePointerCapture(e.pointerId)}catch(x){}hit(e)});
  tb.addEventListener('pointermove',function(e){if(down)hit(e)});
  window.addEventListener('pointerup',function(){down=false});window.addEventListener('pointercancel',function(){down=false})}
function start(){swipeInit();gid++;S={id:gid,bank:B_init(S,ST.cost),cells:null,open:[],keep:1,msg:'Buy a ticket'};render()}
function gen(){var r=Math.random(),c;if(r<.22){var s=r<.1?'🍒':r<.16?'🍋':r<.19?'🍀':r<.21?'🔔':'⭐';if(Math.random()<.01)s='💎';c=[s,s,s];var pool=SY.filter(function(x){return x!==s});c.push(pool[0],pool[1],pool[2])}
  else{do{c=[];for(var i=0;i<6;i++)c.push(SY[Math.floor(Math.random()*6)]);var n={};c.forEach(function(x){n[x]=(n[x]||0)+1})}while(Object.keys(n).some(function(k){return n[k]>=3}))}return shuf(c)}
function render(){var h='<div id="kmsg">'+S.msg+'</div>';if(S.cells){h+='<div class="grid" style="grid-template-columns:repeat(3,92px);gap:8px;margin-top:20px">';S.cells.forEach(function(c,i){var o=S.open.indexOf(i)>=0;h+='<div data-a="s" data-i="'+i+'" style="width:92px;height:92px;border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:48px;cursor:pointer;background:'+(o?'#fff8e0':'repeating-linear-gradient(45deg,#8a8f98 0 6px,#aab0b8 6px 12px)')+';box-shadow:0 3px 6px rgba(0,0,0,.5)">'+(o?c:'')+'</div>'});h+='</div>'}else h+='<div class="mid" style="font-size:70px;margin-top:40px">🎟️</div>';
  K_set(h);K_hud([['Chips',S.bank],['Price',ST.cost],['Peak',K.stats.best||S.bank]]);K_ctl([['buy','🎟️','Buy',S.cells&&S.open.length<6,1],['all','👆','Reveal all',!S.cells||S.open.length>=6]])}
function act(d){if(d.a==='buy'){if(S.bank<ST.cost){B_broke(S,ST.cost);return}S.bank-=ST.cost;S.cells=gen();S.open=[];S.msg='Scratch the boxes!';render()}
  else if(d.a==='s'&&S.cells){var i=+d.i;if(S.open.indexOf(i)<0){S.open.push(i);fin()}}else if(d.a==='all'&&S.cells){for(var i2=0;i2<6;i2++)if(S.open.indexOf(i2)<0)S.open.push(i2);fin()}}
function fin(){if(S.open.length<6){render();return}var n={};S.cells.forEach(function(x){n[x]=(n[x]||0)+1});var w=Object.keys(n).filter(function(k){return n[k]>=3})[0],prize=w?PZ[w]*ST.cost:0;S.bank+=prize;if(prize){K.stats.w++}K.stats.p++;
  if(S.bank>(K.stats.best||0)){K.stats.best=S.bank}K_save();S.msg=prize?'🎉 Three '+w+' — won '+prize+'!':'No match this time';render();B_broke(S,ST.cost)}
/* ---- on the 3D table: a printed ticket with silver you really scratch off ---- */
var NMS={'🍒':'cherries','🍋':'lemons','🍀':'clovers','🔔':'bells','⭐':'stars','💎':'diamonds'},ART={
 '🍒':'<path d="M50 20C38 30 30 44 30 58M50 20C60 32 68 42 70 56" fill="none" stroke="#3c6b26" stroke-width="5" stroke-linecap="round"/><path d="M50 20C60 6 80 8 88 18C76 28 60 28 50 20Z" fill="#57a03a" stroke="#2c5a1c" stroke-width="2"/><circle cx="29" cy="70" r="19" fill="url(#gr)" stroke="#6d0712" stroke-width="2"/><circle cx="70" cy="68" r="19" fill="url(#gr)" stroke="#6d0712" stroke-width="2"/><path d="M19 64Q22 56 29 56M60 62Q63 54 70 54" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8"/>',
 '🍋':'<path d="M14 52C16 28 38 14 60 20C72 22 78 30 88 32C92 34 92 40 88 44C90 66 72 86 46 82C34 80 26 74 16 72C10 68 12 60 14 52Z" fill="url(#gy)" stroke="#8a6508" stroke-width="2.5"/><path d="M28 44Q36 30 54 30" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".85"/><path d="M74 20C82 6 94 8 96 12C92 24 84 26 74 20Z" fill="#57a03a" stroke="#2c5a1c" stroke-width="2"/>',
 '🍀':'<g fill="url(#gg)" stroke="#124f22" stroke-width="2"><path id="lf" d="M50 48C30 44 24 20 38 14C46 11 50 20 50 24C50 20 54 11 62 14C76 20 70 44 50 48Z"/><path d="M50 48C30 44 24 20 38 14C46 11 50 20 50 24C50 20 54 11 62 14C76 20 70 44 50 48Z" transform="rotate(90 50 48)"/><path d="M50 48C30 44 24 20 38 14C46 11 50 20 50 24C50 20 54 11 62 14C76 20 70 44 50 48Z" transform="rotate(180 50 48)"/><path d="M50 48C30 44 24 20 38 14C46 11 50 20 50 24C50 20 54 11 62 14C76 20 70 44 50 48Z" transform="rotate(270 50 48)"/></g><path d="M52 52Q58 78 74 90" fill="none" stroke="#1d6b31" stroke-width="5" stroke-linecap="round"/>',
 '🔔':'<path d="M50 12C34 14 28 28 28 46C28 62 22 68 16 74H84C78 68 72 62 72 46C72 28 66 14 50 12Z" fill="url(#gy)" stroke="#7a5406" stroke-width="2.5"/><circle cx="50" cy="11" r="6" fill="#e0a61c" stroke="#7a5406" stroke-width="2"/><path d="M38 76A12 12 0 0 0 62 76Z" fill="#b57a10" stroke="#7a5406" stroke-width="2"/><path d="M38 30Q36 44 36 54" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/>',
 '⭐':'<path d="M50 8L62 37L93 39L69 59L77 90L50 73L23 90L31 59L7 39L38 37Z" fill="url(#gy)" stroke="#8a5a08" stroke-width="3" stroke-linejoin="round"/><path d="M50 8V50L62 37ZM93 39L50 50L69 59ZM77 90L50 50V73ZM23 90L50 50L31 59ZM7 39L50 50L38 37Z" fill="#fff" opacity=".28"/>',
 '💎':'<path d="M28 18H72L94 42L50 90L6 42Z" fill="url(#gb)" stroke="#0b4a78" stroke-width="2.5" stroke-linejoin="round"/><path d="M6 42H94M28 18L34 42L50 90L66 42L72 18M34 42L50 18L66 42" fill="none" stroke="#fff" stroke-width="2" opacity=".85"/><path d="M28 18L34 42H6Z" fill="#fff" opacity=".4"/>'},
 DEFS='<svg width="0" height="0" style="position:absolute"><defs><radialGradient id="gr" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#ff8a80"/><stop offset=".45" stop-color="#d8141f"/><stop offset="1" stop-color="#7c0610"/></radialGradient><radialGradient id="gy" cx=".35" cy=".28" r="1"><stop offset="0" stop-color="#fff6b0"/><stop offset=".5" stop-color="#f5c321"/><stop offset="1" stop-color="#b87808"/></radialGradient><radialGradient id="gg" cx=".4" cy=".3" r="1"><stop offset="0" stop-color="#9be07c"/><stop offset=".55" stop-color="#2f9a45"/><stop offset="1" stop-color="#125a26"/></radialGradient><linearGradient id="gb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e8fbff"/><stop offset=".45" stop-color="#63c8f2"/><stop offset="1" stop-color="#1670b0"/></linearGradient></defs></svg>';
function art(s){return '<svg viewBox="0 0 100 100" aria-hidden="true">'+ART[s]+'</svg>'}
/* the silver: a brushed foil with a printed pattern */
function foil(i){var c=document.createElement('canvas'),x,g,k,R=(function(s){return function(){return (s=s*16807%2147483647)/2147483647}})(77+i*131+S.id*17);c.width=c.height=232;c.className='foil';x=c.getContext('2d',{willReadFrequently:true});g=x.createLinearGradient(0,0,232,232);[['#8d929b',0],['#e9ecf0',.22],['#a9aeb6',.42],['#f6f7f9',.56],['#9a9fa8',.78],['#d9dce1',1]].forEach(function(s){g.addColorStop(s[1],s[0])});x.fillStyle=g;x.fillRect(0,0,232,232);
  for(k=0;k<520;k++){x.strokeStyle='rgba('+(R()>.5?'255,255,255':'60,64,72')+','+R()*.13+')';x.beginPath();var y=R()*232;x.moveTo(R()*120-20,y);x.lineTo(110+R()*140,y+R()*4-2);x.stroke()}x.fillStyle='rgba(70,76,88,.34)';for(var a=0;a<5;a++)for(var b=0;b<5;b++){x.save();x.translate(a*52+(b%2?26:0),b*52+14);x.rotate(.78);x.fillRect(-8,-8,16,16);x.restore()}x.fillStyle='rgba(40,44,54,.75)';x.font='700 34px Rokkitt,Georgia,serif';x.textAlign='center';x.textBaseline='middle';x.fillText('Scratch',116,118);return c}
function rub(i,x0,y0,x1,y1){var c=S.cv[i],x=c.getContext('2d'),d=Math.hypot(x1-x0,y1-y0),n=Math.max(1,Math.ceil(d/7)),j;x.globalCompositeOperation='destination-out';for(j=0;j<=n;j++){var px=x0+(x1-x0)*j/n,py=y0+(y1-y0)*j/n,q;for(q=0;q<5;q++){x.globalAlpha=.55+Math.random()*.45;x.beginPath();x.ellipse(px+Math.random()*16-8,py+Math.random()*16-8,11+Math.random()*9,7+Math.random()*8,Math.random()*3,0,7);x.fill()}}x.globalAlpha=1;
  if(Math.random()<.35)crumb(c,x1,y1);S.rb[i]=(S.rb[i]||0)+d;if(S.rb[i]>150){S.rb[i]=90;var w=x.getImageData(0,0,232,232).data,z=0;for(j=3;j<w.length;j+=4*29)if(w[j]<90)z++;if(z/(w.length/116)>.56&&S.open.indexOf(i)<0){S.open.push(i);c.style.transition='opacity .35s';c.style.opacity=0;setTimeout(fin,S.open.length<6?30:380)}}}
function crumb(c,x,y){var b=c.parentNode;if(!b||b.querySelectorAll('.crumb').length>26)return;var e=document.createElement('i');e.className='crumb';e.style.cssText='left:'+(x/232*100+Math.random()*16-8)+'%;top:'+(y/232*100+Math.random()*16-8)+'%;transform:rotate('+Math.random()*180+'deg) scale('+(.5+Math.random())+')';b.appendChild(e)}
function swipeInit(){var tb=$('table');if(!tb||tb.__sw)return;tb.__sw=1;tb.style.touchAction='none';var was=null;
  function at(e){if(menuOpen||modalOpen||K.over||!S.cells)return null;var el=document.elementFromPoint(e.clientX,e.clientY),t=el&&el.closest&&el.closest('[data-i]');if(!t)return null;var i=+t.dataset.i;if(S.open.indexOf(i)>=0)return null;var r=t.getBoundingClientRect();return [i,(e.clientX-r.left)/r.width*232,(e.clientY-r.top)/r.height*232]}
  tb.addEventListener('pointerdown',function(e){try{e.target.releasePointerCapture(e.pointerId)}catch(x){}was=at(e)||[-1];if(was[0]>=0)rub(was[0],was[1],was[2],was[1]+2,was[2]+2)});
  tb.addEventListener('pointermove',function(e){if(!was)return;var p=at(e);if(!p){was=[-1];return}if(p[0]===was[0])rub(p[0],was[1],was[2],p[1],p[2]);was=p});
  window.addEventListener('pointerup',function(){was=null});window.addEventListener('pointercancel',function(){was=null})}
function render(){var b=S.cells,n={},w='';if(b&&S.open.length===6){b.forEach(function(x){n[x]=(n[x]||0)+1});w=Object.keys(n).filter(function(k){return n[k]>=3})[0]||''}
  var h='<div id="kmsg">'+S.msg+'</div>'+DEFS+'<div class="casino sc"><div class="ticket'+(b?'':' blank')+(S.fresh?' fresh':'')+'"><div class="tk1"><b>Triple Luck</b><span>Match three of a kind and win</span><div class="boxes">'+(b||['','','','','','']).map(function(c,i){var o=S.open.indexOf(i)>=0;return '<div data-i="'+i+'" class="box'+(w&&c===w?' win':'')+'">'+(b?art(c):'')+'</div>'}).join('')+'</div><small>Ticket No. '+String(100000+S.id*7919%900000)+'</small></div><div class="tk2"><b>Prizes</b>'+['💎','⭐','🔔','🍀','🍋','🍒'].map(function(k){return '<p'+(w===k?' class="win"':'')+'>'+art(k)+'<span>'+(PZ[k]*ST.cost).toLocaleString('en-US')+'</span></p>'}).join('')+'<small>Price '+ST.cost+'</small></div></div></div>';
  K_set(h);S.fresh=0;if(b)[].forEach.call(document.querySelectorAll('.box'),function(e,i){if(S.open.indexOf(i)<0)e.appendChild(S.cv[i])});
  K_hud([['Chips',S.bank],['Price',ST.cost],['Peak',K.stats.best||S.bank]]);K_ctl([['buy','','Buy a ticket',b&&S.open.length<6,1],['all','','Scratch it all',!b||S.open.length>=6]])}
function act(d){if(d.a==='buy'){if(S.bank<ST.cost){B_broke(S,ST.cost);return}S.bank-=ST.cost;S.cells=gen();S.open=[];S.rb=[];S.id=++gid;S.cv=S.cells.map(function(_,i){return foil(i)});S.fresh=1;S.msg='Rub the silver off with your finger or the mouse';render()}
  else if(d.a==='all'&&S.cells){for(var i=0;i<6;i++)if(S.open.indexOf(i)<0){S.open.push(i);S.cv[i].style.transition='opacity .4s '+i*.07+'s';S.cv[i].style.opacity=0}setTimeout(fin,820)}}
function fin(){if(S.open.length<6){return}if(S.paid===S.id)return;S.paid=S.id;var n={};S.cells.forEach(function(x){n[x]=(n[x]||0)+1});var w=Object.keys(n).filter(function(k){return n[k]>=3})[0],prize=w?PZ[w]*ST.cost:0;S.bank+=prize;if(prize)K.stats.w++;K.stats.p++;if(S.bank>(K.stats.best||0))K.stats.best=S.bank;K_save();S.msg=prize?'Three '+NMS[w]+', you won '+prize:'No match this time';render();B_broke(S,ST.cost)}

K_run(G);
