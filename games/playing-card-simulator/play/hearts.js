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

var S={},gid=0,NM=['You','Robo','Pixel','Turbo'];
var G={id:'hearts',name:'Hearts',emoji:'♥️',tag:'Dodge hearts and the Queen of Spades.',best:'Best score',
opts:[{k:'lim',l:'Play to',h:'Game ends when someone reaches this',v:[[50,'50'],[100,'100']],def:50}],
how:'<p>4 players, 13 tricks per hand. Follow suit if you can. <b>Hearts are 1 point</b> each and the <b>Q♠ is 13</b>. Lowest score wins.</p><p>The 2♣ leads. You cannot lead hearts until one has been played, and no points on the first trick. Take all 26 points and you <b>shoot the moon</b>: everyone else gets 26.</p>',start:start,act:act};
function start(){gid++;S={id:gid,sc:[0,0,0,0],hand:0};deal()}
function deal(){var d=shuf(newDeck()),h=[[],[],[],[]];d.forEach(function(c,i){h[i%4].push(c)});h.forEach(function(x){x.sort(function(a,b){return a.s-b.s||(a.r===1?14:a.r)-(b.r===1?14:b.r)})});
  S.h=h;S.tr=[];S.lead=0;h.forEach(function(x,i){if(x.some(function(c){return c.s===3&&c.r===2}))S.lead=i});S.turn=S.lead;S.broken=false;S.first=true;S.pts=[0,0,0,0];S.n=0;S.busy=false;S.msg='';render();if(S.turn!==0)cpu()}
function rk(c){return c.r===1?14:c.r}
function legal(p){var h=S.h[p],led=S.tr.length?S.tr[0].c.s:-1,L;
  if(S.first&&!S.tr.length)return h.filter(function(c){return c.s===3&&c.r===2});
  if(led>=0){L=h.filter(function(c){return c.s===led});if(L.length)return L;if(S.first){var nb=h.filter(function(c){return c.s!==1&&!(c.s===0&&c.r===12)});if(nb.length)return nb}return h}
  if(!S.broken){L=h.filter(function(c){return c.s!==1});if(L.length)return L}return h}
function render(){var h='<div id="kmsg">'+S.msg+'</div><div class="mid">';
  for(var i=1;i<4;i++)h+='<div style="text-align:center"><div class="who'+(S.turn===i?' act':'')+'">'+NM[i]+' · '+S.sc[i]+'</div>'+fanH(S.h[i].length,30)+'<div class="chip">'+S.h[i].length+' cards</div></div>';
  h+='</div><div class="mid" style="min-height:96px;gap:6px">'+S.tr.map(function(t){return '<div style="text-align:center">'+cardH(t.c,{st:'--w:48px'})+'<div style="font-size:10px">'+NM[t.p]+'</div></div>'}).join('')+'</div>';
  var lg=S.turn===0&&!S.busy?legal(0):[];h+='<div class="who'+(S.turn===0?' act':'')+'">YOU · '+S.sc[0]+'</div><div class="hand" style="gap:2px">'+S.h[0].map(function(c,i){var ok=lg.indexOf(c)>=0;return cardH(c,{st:'--w:'+(S.h[0].length>10?27:32)+'px',d:'data-a="p" data-i="'+i+'"',dim:S.turn===0&&!S.busy&&!ok,cls:ok?'ok':''})}).join('')+'</div>';
  K_set(h);K_hud([['You',S.sc[0]],['Others',S.sc.slice(1).join('/')],['Trick',S.n+1]]);K_ctl([])}
function pts(c){return c.s===1?1:(c.s===0&&c.r===12?13:0)}
function act(d){if(d.a!=='p'||S.turn!==0||S.busy)return;var c=S.h[0][+d.i];if(legal(0).indexOf(c)<0){toast(S.first?'Follow rules: no points on trick 1':'Follow the led suit');return}playC(0,c)}
function playC(p,c){S.h[p].splice(S.h[p].indexOf(c),1);S.tr.push({p:p,c:c});if(c.s===1)S.broken=true;S.turn=(p+1)%4;
  if(S.tr.length<4){render();if(S.turn!==0)cpu();return}render();S.busy=true;var st=S;setTimeout(function(){if(st===S)endTrick()},900)}
function endTrick(){var my=S.id;if(my!==gid||S.tr.length<4)return;var led=S.tr[0].c.s,w=S.tr[0];S.tr.forEach(function(t){if(t.c.s===led&&rk(t.c)>rk(w.c))w=t});var pt=S.tr.reduce(function(a,t){return a+pts(t.c)},0);S.pts[w.p]+=pt;S.tr=[];S.n++;S.first=false;S.lead=S.turn=w.p;S.busy=false;S.msg=NM[w.p]+' took the trick'+(pt?' (+'+pt+')':'');
  if(S.n===13){handEnd();return}render();if(S.turn!==0)cpu()}
function handEnd(){var m=S.pts.indexOf(26);if(m>=0)for(var i=0;i<4;i++)S.sc[i]+=i===m?0:26;else for(var j=0;j<4;j++)S.sc[j]+=S.pts[j];S.msg='';render();
  var lim=ST.lim,mx=Math.max.apply(0,S.sc),sub=NM.map(function(n,i){return n+' '+S.sc[i]}).join(' · ');
  if(mx>=lim){var lo=Math.min.apply(0,S.sc),w=S.sc[0]===lo;if(w&&(!K.stats.best||S.sc[0]<K.stats.best)){K.stats.best=S.sc[0]}K_end(w?'You win! 🎉':'Game over',sub,w)}
  else modal(m>=0?NM[m]+' shot the moon!':'Hand over',sub,[{l:'Next hand',p:1,f:deal}])}
async function cpu(){var my=S.id;S.busy=true;await sleep(750);if(my!==S.id)return;S.busy=false;var p=S.turn,l=legal(p),led=S.tr.length?S.tr[0].c.s:-1,c;
  if(led>=0&&l[0].s===led){var win=S.tr.filter(function(t){return t.c.s===led}).reduce(function(a,t){return Math.max(a,rk(t.c))},0),lower=l.filter(function(x){return rk(x)<win}).sort(function(a,b){return rk(b)-rk(a)});
    if(lower.length)c=lower[0];else{var s=l.slice().sort(function(a,b){return rk(a)-rk(b)});c=S.tr.length===3&&pts({s:0,r:0})===0&&!S.tr.some(function(t){return pts(t.c)})?s[s.length-1]:s[0];if(s.length>1&&S.tr.length<3)c=s[Math.floor(s.length/2)]===undefined?s[0]:s[s.length-1]}}
  else if(led>=0){var q=l.filter(function(x){return x.s===0&&x.r===12})[0];c=q||l.slice().sort(function(a,b){return(b.s===1?100:0)+rk(b)-((a.s===1?100:0)+rk(a))})[0]}
  else{var n=l.filter(function(x){return x.s!==1&&!(x.s===0&&x.r===12)});if(!n.length)n=l;c=n.slice().sort(function(a,b){return rk(a)-rk(b)})[0]}
  playC(p,c)}
K_run(G);
