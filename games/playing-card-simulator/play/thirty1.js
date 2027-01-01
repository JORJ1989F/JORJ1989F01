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
var G={id:'thirty1',name:'Thirty-One',emoji:'3️⃣',tag:'Collect 31 points in one suit. Knock before they do!',
opts:[{k:'opp',l:'Opponents',h:'Computer players',v:[[1,'1'],[2,'2'],[3,'3']],def:2},{k:'lives',l:'Lives',h:'Lose all and you are out',v:[[2,'2'],[3,'3'],[5,'5']],def:3}],
how:'<p>Each player holds 3 cards. Your score is your best <b>single suit</b>: A=11, face cards=10, others face value. 31 is perfect.</p><p>On your turn <b>draw</b> from the deck or discard pile and then discard a card — or <b>Knock</b> instead of drawing; everyone else gets one last turn.</p><p>Lowest score loses a life. Last player with lives wins.</p>',start:start,act:act};
function val(c){return c.r===1?11:c.r>=10?10:c.r}
function sc(h){var t=[0,0,0,0];h.forEach(function(c){t[c.s]+=val(c)});var m=Math.max.apply(0,t);if(h.length===3&&h[0].r===h[1].r&&h[1].r===h[2].r)m=Math.max(m,30.5);return m}
function start(){gid++;var n=ST.opp+1;S={id:gid,n:n,lives:[],out:[],h:[],turn:0,msg:''};for(var i=0;i<n;i++)S.lives.push(ST.lives);round()}
function alive(i){return S.lives[i]>0}
function round(){S.dk=shuf(newDeck());S.h=[];for(var i=0;i<S.n;i++)S.h.push(alive(i)?S.dk.splice(0,3):[]);S.di=[S.dk.pop()];S.knock=-1;S.phase='draw';S.turn=S.turn%S.n;while(!alive(S.turn))S.turn=(S.turn+1)%S.n;S.last=-1;S.msg='Draw or knock';S.rev=false;render();if(S.turn!==0)cpu()}
function render(){var h='<div id="kmsg">'+S.msg+'</div><div class="mid">';
  for(var i=1;i<S.n;i++)h+='<div style="text-align:center;opacity:'+(alive(i)?1:.35)+'"><div class="who'+(S.turn===i?' act':'')+'">'+NM[i]+(S.knock===i?' 🔔':'')+'</div><div class="row">'+S.h[i].map(function(c){return cardH(c,{back:!S.rev,st:'--w:34px'})}).join('')+'</div><div class="chip">'+'❤️'.repeat(Math.max(0,S.lives[i]))+(S.rev&&S.h[i].length?' '+sc(S.h[i]):'')+'</div></div>';
  h+='</div><div class="mid"><div style="text-align:center">'+cardH(0,{back:1,n:S.dk.length,d:'data-a="deck"'})+'<div class="chip">'+S.dk.length+'</div></div><div style="text-align:center">'+(S.di.length?cardH(S.di[S.di.length-1],{n:S.di.length,d:'data-a="disc"'}):cardH(0,{cls:'empty'}))+'<div class="chip">Discard</div></div></div>';
  h+='<div class="who'+(S.turn===0?' act':'')+'">YOUR HAND · '+(S.h[0].length?sc(S.h[0]):'out')+' '+(S.knock===0?'🔔':'')+'</div><div class="hand">'+S.h[0].map(function(c,i){return cardH(c,{st:'--w:58px',d:'data-a="d" data-i="'+i+'"',cls:S.turn===0&&S.phase==='disc'?'hint':''})}).join('')+'</div><div class="mid"><span class="chip">'+'❤️'.repeat(Math.max(0,S.lives[0]))+'</span></div>';
  K_set(h);K_hud([['Score',S.h[0].length?sc(S.h[0]):0],['Lives',S.lives[0]],['Turn',NM[S.turn]]]);K_ctl([['knock','🔔','Knock',!(S.turn===0&&S.phase==='draw'&&S.knock<0&&!S.rev),1]])}
function act(d){if(S.turn!==0||S.busy||S.rev)return;
  if(S.phase==='draw'){if(d.a==='deck'){if(!S.dk.length)return;S.h[0].push(S.dk.pop());S.phase='disc';S.msg='Discard a card';render()}else if(d.a==='disc'){if(!S.di.length)return;S.h[0].push(S.di.pop());S.phase='disc';S.msg='Discard a card';render()}else if(d.a==='knock'){S.knock=0;S.msg='You knocked!';end(0)}}
  else if(S.phase==='disc'&&d.a==='d'){S.di.push(S.h[0].splice(+d.i,1)[0]);if(sc(S.h[0])>=31){S.msg='31!';reveal();return}end(0)}}
function end(p){if(S.dk.length===0){reveal();return}var n=(p+1)%S.n,g=0;while(!alive(n)&&g++<9)n=(n+1)%S.n;
  if(S.knock>=0&&n===S.knock){reveal();return}S.turn=n;S.phase='draw';render();if(n!==0)cpu();else if(S.knock>=0){S.msg='Last turn! Draw and discard'}}
async function cpu(){var my=S.id;S.busy=true;await sleep(900);if(my!==S.id)return;var p=S.turn,h=S.h[p];if(!S.dk.length){S.busy=false;reveal();return}
  if(S.knock<0&&sc(h)>=26&&Math.random()<.8){S.knock=p;S.msg=NM[p]+' knocked!';S.busy=false;end(p);return}
  var top=S.di[S.di.length-1],before=sc(h),best=-1;h.push(top);for(var i=0;i<4;i++){var t=h.slice();t.splice(i,1);best=Math.max(best,sc(t))}h.pop();
  if(best>before&&Math.random()<.9){h.push(S.di.pop())}else h.push(S.dk.pop());
  var bi=0,bs=-1;for(var j=0;j<4;j++){var t2=h.slice();t2.splice(j,1);var s2=sc(t2);if(s2>bs){bs=s2;bi=j}}S.di.push(h.splice(bi,1)[0]);S.msg=NM[p]+' drew and discarded';
  render();await sleep(500);if(my!==S.id)return;S.busy=false;if(sc(h)>=31){reveal();return}end(p)}
function reveal(){S.rev=true;S.busy=false;var lo=99;for(var i=0;i<S.n;i++)if(alive(i))lo=Math.min(lo,sc(S.h[i]));var lost=[];
  for(var j=0;j<S.n;j++)if(alive(j)&&sc(S.h[j])===lo&&sc(S.h[j])<31){S.lives[j]--;lost.push(NM[j])}
  S.msg='Lowest '+lo+': '+(lost.join(', ')||'nobody')+' lost a life';render();
  var al=0,w=-1;for(var k=0;k<S.n;k++)if(alive(k)){al++;w=k}
  setTimeout(function(){if(my2!==S.id)return;if(!alive(0)){K_end('You are out','Better luck next time',false)}else if(al===1){K_end('You win! 🎉','Last one standing',true)}else{modal('Round over',S.msg,[{l:'Next round',p:1,f:function(){S.turn=(S.turn+1)%S.n;round()}}])}},900);var my2=S.id}
K_run(G);
