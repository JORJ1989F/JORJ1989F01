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

/* puzzle kit: menu, settings, records, timer, undo */
var K={G:null,started:false,over:false,hist:[],t0:0,ti:null,stats:{p:0,w:0,rec:{}}};
function R(n){return Math.floor(Math.random()*n)}
function mulb(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function K_fmt(t){t=Math.max(0,Math.floor(t));return Math.floor(t/60)+':'+('0'+t%60).slice(-2)}
function K_hud(a){var h=a.map(function(x){return '<div class="cell"><small>'+x[0]+'</small><b'+(x[2]?' id="'+x[2]+'"':'')+'>'+x[1]+'</b></div>'}).join(''),e=$('hud');if(e.__h===h&&e.firstChild)return;var l=a.map(function(x){return x[0]}).join('|'),q=e.querySelectorAll('.cell>b'),i,t,k=e.__l===l&&q.length===a.length;e.__h=h;e.__l=l;for(i=0;k&&i<a.length;i++){t=q[i].firstChild;if(!t||t.nodeType!==3||t.nextSibling||/[<&]/.test(a[i][1]))k=false}if(!k){e.innerHTML=h;return}for(i=0;i<a.length;i++){t=q[i].firstChild;if(t.data!==String(a[i][1]))t.data=String(a[i][1])}}
function K_set(h){var t=$('table');t.innerHTML=h}
function K_msg(t){var m=$('kmsg');if(m)m.textContent=t}
function K_ctl(list){var h=list.map(function(b){return '<button data-c="'+b[0]+'"'+(b[3]?' disabled':'')+(b[4]?' class="pri"':'')+'><span>'+b[1]+'</span>'+b[2]+'</button>'}).join('');$('ctl').innerHTML=h+'<button id="bNew"><span>🔄</span>New</button><button id="bMenu"><span>☰</span>Menu</button>';$('bNew').onclick=function(){K_start()};$('bMenu').onclick=K_menu}
function K_fit(n,pad,extra){var t=$('table');return Math.max(18,Math.floor((Math.min(t.clientWidth-(pad||14),t.clientHeight-(extra||0)-(pad||14))-3*(n-1))/n))}
function K_load(){try{var a=JSON.parse(localStorage.getItem(GKEY+'.stats')||'null');if(a)K.stats=Object.assign(K.stats,a);if(!K.stats.rec)K.stats.rec={}}catch(e){}}
function K_save(){try{localStorage.setItem(GKEY+'.stats',JSON.stringify(K.stats))}catch(e){}}
function K_time(){return(Date.now()-K.t0)/1000}
function K_timer(){K.t0=Date.now();clearInterval(K.ti);K.ti=setInterval(function(){var e=$('tm');if(e&&!K.over&&!menuOpen&&!modalOpen)e.textContent=K_fmt(K_time())},500)}
function K_key(){var G=K.G;return G.key?G.key(ST):'all'}
function K_recTxt(v){var G=K.G;if(v==null)return '—';return G.unit==='time'?K_fmt(v):G.unit==='turns'?v+' turns':G.unit==='moves'?v+' moves':G.unit==='pegs'?v+' left':String(v)}
function K_push(o){K.hist.push(JSON.stringify(o));if(K.hist.length>400)K.hist.shift()}
function K_pop(){return K.hist.length?JSON.parse(K.hist.pop()):null}
function K_end(title,sub,win,score,extra,ra){
  K.over=true;clearInterval(K.ti);K.stats.p++;var G=K.G,line='';
  if(win)K.stats.w++;
  if(win||ra){if(score!=null){var k=K_key(),old=K.stats.rec[k],better=old==null||(G.low?score<old:score>old);if(better){K.stats.rec[k]=score;if(old!=null)line='<br>🏆 New best: '+K_recTxt(score)}else line='<br>Best: '+K_recTxt(old)}}
  K_save();setTimeout(function(){modal(title,sub+line,[{l:'Play again',p:1,f:K_start},{l:'Menu',f:K_menu}])},extra||550)}
function K_start(){K.ep=(K.ep||0)+1;K.over=false;K.started=true;menuOpen=false;$('menu').classList.remove('on');closeModal();K.hist=[];K.busy=false;K_timer();K.G.start()}
function K_menu(){var G=K.G;menuOpen=true;var h='<div class="mscroll"><h1>'+G.emoji+' '+G.name+'</h1><p class="tag">'+G.tag+'</p>';
  if(K.started&&!K.over)h+='<div class="seg" style="margin-bottom:8px"><button id="mResume" class="sel" style="flex:1">▶ Resume</button></div>';
  var last='';G.opts.forEach(function(o){if(o.g&&o.g!==last){h+='<h2 class="oh">'+o.g+'</h2>';last=o.g}h+=seg(o.k,o.l,o.h||'',o.v)});
  var rec=K.stats.rec[K_key()];
  h+='<div class="stats"><b>🏆 Record</b><span>Played '+K.stats.p+'</span><span>Wins '+K.stats.w+'</span><span>Best here: '+K_recTxt(rec)+'</span></div>';
  h+='<div class="how">'+G.how+'</div><div style="height:12px"></div></div><div class="startbar"><button id="mStart">'+(K.started&&!K.over?'New game':'Play')+'</button></div>';
  $('menu').innerHTML=h;$('menu').classList.add('on')}
function K_run(G){K.G=G;GKEY='pz_'+G.id;var def={};G.opts.forEach(function(o){def[o.k]=o.def});loadST(def);K_load();
  $('menu').addEventListener('click',function(e){var t=e.target.closest('button');if(!t)return;if(t.id==='mStart'){K_start();return}if(t.id==='mResume'){menuOpen=false;$('menu').classList.remove('on');return}
    var sg=t.closest('.seg');if(sg&&sg.dataset.k){var v=t.dataset.v;ST[sg.dataset.k]=(v==='true'?true:v==='false'?false:(isNaN(+v)||v===''?v:+v));saveST();[].forEach.call(sg.children,function(b){b.classList.toggle('sel',b===t)});var rr=document.querySelector('#menu .stats span:last-child');if(rr)rr.textContent='Best here: '+K_recTxt(K.stats.rec[K_key()])}});
  $('table').addEventListener('click',function(e){if(menuOpen||modalOpen||K.over)return;var t=e.target.closest('[data-a]');if(!t)return;G.act(t.dataset,t,e)});
  $('ctl').addEventListener('click',function(e){if(menuOpen||modalOpen)return;var t=e.target.closest('button[data-c]');if(!t||t.disabled)return;G.act({a:t.dataset.c},t,e)});
  K_ctl([]);K_menu();
  if(location.hash==='#test')window.__K=K}
function digitPad(n,cur,cls){var h='<div class="dpad'+(cls?' '+cls:'')+'">';for(var i=1;i<=n;i++)h+='<button data-a="d" data-v="'+i+'">'+i+'</button>';return h+'<button data-a="d" data-v="0">⌫</button></div>'}
function cellsOf(n){var a=[];for(var r=0;r<n;r++)for(var c=0;c<n;c++)a.push([r,c]);return a}

function later(ms,fn){var e=K.ep;return setTimeout(function(){if(e===K.ep&&!K.over)fn()},ms)}
function die(v,s,cls,at){var on={1:[5],2:[1,9],3:[1,5,9],4:[1,3,7,9],5:[1,3,5,7,9],6:[1,3,4,6,7,9]}[v]||[];var h='<div class="die '+(cls||'')+'" style="--d:'+s+'px" data-v="'+(v||0)+'" '+(at||'')+'>';for(var i=1;i<=9;i++)h+='<i'+(on.indexOf(i)>=0?' class="p"':'')+'></i>';return h+'</div>'}
function tumble(dice,mask,draw,done){var n=0,e=K.ep;K.busy=true;var iv=setInterval(function(){if(e!==K.ep){clearInterval(iv);return}dice.forEach(function(_,i){if(mask===true||mask[i])dice[i]=1+R(6)});draw();if(++n>=5){clearInterval(iv);K.busy=false;done()}},70)}
function cnt6(d){var c=[0,0,0,0,0,0,0];d.forEach(function(v){c[v]++});return c}

var P=null;
var G={id:'ceelo',name:'Cee-lo',emoji:'🀄',tag:'Three dice, big hands and instant wins. Win chips from the table.',
 opts:[{g:'Variant',k:'opp',l:'Opponents',v:[[1,'1'],[2,'2'],[3,'3']],def:2},{g:'Variant',k:'chips',l:'Starting chips',v:[[50,'50'],[100,'100'],[200,'200']],def:100},{g:'Variant',k:'rounds',l:'Rounds',v:[[8,'8'],[15,'15'],[25,'25']],def:15},{g:'Settings',k:'bet',l:'Your bet',v:[[5,'5'],[10,'10'],[25,'25']],def:10}],
 key:function(s){return s.opp+'o c'+s.chips+' '+s.rounds+'r b'+s.bet},unit:'points',
 how:'<p>Everyone rolls three dice and keeps rolling until they make a result: <b>4-5-6</b> wins outright, <b>1-2-3</b> loses outright, <b>triples</b> beat any point, and a <b>pair plus a single die</b> scores that single die as a point (6 is best). Anything else is re-rolled.</p><p>Rank: 4-5-6 &gt; triples (666 down to 111) &gt; points 6 to 1 &gt; 1-2-3. Everyone puts their bet against the best hand: the winner takes it from each player they beat. Chips only — play for fun!</p>',start:start,act:act};
function evalH(d){var s=d.slice().sort(function(a,b){return a-b}),k=s.join('');if(k==='456')return {r:1000,t:'4-5-6!'};if(k==='123')return {r:0,t:'1-2-3'};if(s[0]===s[2])return {r:100+s[0],t:'Triple '+s[0]+'s'};
  if(s[0]===s[1])return {r:10+s[2],t:'Point '+s[2]};if(s[1]===s[2])return {r:10+s[0],t:'Point '+s[0]};return null}
function start(){var pl=[{n:'You',c:ST.chips,d:[0,0,0],h:null}];for(var i=0;i<ST.opp;i++)pl.push({n:'CPU '+(i+1),c:ST.chips,d:[0,0,0],h:null});P={pl:pl,r:1,msg:'Round 1 — roll for the table',stage:'roll'};render()}
function render(){var h='<div id="kmsg">'+P.msg+'</div><div style="display:flex;flex-direction:column;gap:8px;width:100%;max-width:380px">';
  P.pl.forEach(function(p,i){h+='<div style="display:flex;align-items:center;gap:10px;padding:8px 12px;border-radius:12px;background:rgba(255,255,255,.1);'+(p.out?'opacity:.4':'')+'"><div style="width:62px;font-size:12px;font-weight:800">'+p.n+'<div style="font-size:18px;color:#ffd75e">'+p.c+'</div></div><div class="drow" style="margin:0;gap:6px">'+p.d.map(function(v){return die(v,i?34:44,'sm')}).join('')+'</div><div style="font-size:12px;font-weight:800;min-width:70px;text-align:right">'+(p.h?p.h.t:'')+'</div></div>'});
  K_set(h+'</div>');K_hud([['Round',P.r+'/'+ST.rounds],['Your chips',P.pl[0].c],['Bet',ST.bet]]);K_ctl([[P.stage==='roll'?'roll':'next',P.stage==='roll'?'🎲':'▶️',P.stage==='roll'?'Roll (bet '+ST.bet+')':(P.r>=ST.rounds?'Finish':'Next round'),K.busy,1]])}
function rollP(p,tries,done){var P0=P;p.d=[1,1,1];tumble(p.d,true,render,function(){if(P!==P0)return;p.h=evalH(p.d);if(p.h||tries<=1){if(!p.h)p.h={r:5,t:'No point'};render();done()}else{p.h=null;P.msg=p.n+' re-rolls…';render();var P2=P;later(450,function(){if(P===P2)rollP(p,tries-1,done)})}})}
function playAll(i){if(i>=P.pl.length){settle();return}var p=P.pl[i];if(p.out){playAll(i+1);return}rollP(p,6,function(){var P1=P;later(500,function(){if(P===P1)playAll(i+1)})})}
function settle(){var act=P.pl.filter(function(p){return !p.out}),best=Math.max.apply(null,act.map(function(p){return p.h?p.h.r:0})),ws=act.filter(function(p){return (p.h?p.h.r:0)===best});var bet=ST.bet,msg='';
  if(ws.length===1){var w=ws[0];act.forEach(function(p){if(p!==w){var b=Math.min(p.c,bet);p.c-=b;w.c+=b}});msg=(w.n==='You'?'You win':w.n+' wins')+' the round'}else msg='Tie — bets returned';
  P.msg=msg;P.pl.forEach(function(p){if(p.c<=0)p.out=true});P.stage='next';render();if(P.pl[0].out||P.pl.filter(function(p){return !p.out}).length<=1||false){later(700,end)}}
function end(){var me=P.pl[0].c,w=me>ST.chips&&me===Math.max.apply(null,P.pl.map(function(p){return p.c}));K_end(w?'You take the table! 🀄':me>ST.chips?'In profit':'Chips lost','Chips: '+P.pl.map(function(p){return p.n+' '+p.c}).join(' · '),me>ST.chips,me,300,true)}
function act(d){if(K.busy)return;if(d.a==='roll'&&P.stage==='roll'){P.pl.forEach(function(p){p.h=null;p.d=[0,0,0]});P.stage='play';playAll(0)}
  else if(d.a==='next'){if(P.r>=ST.rounds){end();return}P.r++;P.stage='roll';P.pl.forEach(function(p){p.h=null;p.d=[0,0,0]});P.msg='Round '+P.r+' — roll for the table';render()}}
/* ---- on the 3D table: leather dice trays, a score board with beads on brass rails, real chips ---- */
var NAMES=['You','Robo','Pixel','Turbo'];
function tall(){return innerHeight>innerWidth?1:0}
function put(W,x,y,t,c){return '<div class="kd '+(c||'')+'" style="left:'+x*W+'px;top:'+y*W+'px">'+t+'</div>'}
function row(W,x,y,n,gap,f){var h='';for(var i=0;i<n;i++)h+=put(W,x+(i-(n-1)/2)*gap,y,f(i));return h}
function scene(W,r,items,html,hid){return '<div id="kmsg">'+P.msg+'</div><div class="dk" style="width:'+W+'px;height:'+Math.round(W*r)+'px"><div class="bd" data-prop="board" data-k="set" data-lift=".003" data-spec=\''+JSON.stringify({r:r,i:items})+'\' style="position:absolute;inset:0;cursor:default">'+html+'</div></div>'+(hid?'<div hidden>'+hid+'</div>':'')}
/* the score board: one rail for each player, the small brass bead shows where this turn would end */
function rails(W,y,m,st,pl,cur){var v=tall(),n=pl.length,lh=v?.12:.064,lab=v?.3:.2,top=v?.085:.048,h='',hid='';pl.forEach(function(p,i){h+='<div class="rl'+(cur===i&&!K.over?' now':'')+'" style="left:'+.014*W+'px;top:'+(y+top+i*lh)*W+'px;width:'+(lab-.02)*W+'px;height:'+lh*W+'px"><span>'+p.n+(p.x?'<small>'+p.x+'</small>':'')+'</span><b>'+p.s+'</b></div>';hid+='<i data-prop="bead" data-k="'+i+'" data-v="'+p.s+'" data-t="'+(p.s+(p.add||0))+'"></i>'});return {it:['r',0,y,1,top+n*lh+.014,n,m,st,lab,top,lh],h:h,hid:hid,end:y+top+n*lh+.014}}
/* throw the dice, and go on when they lie still */
function toss(d,m,then){P.hold=1;tumble(d,m,render,function(){render();later(720,function(){P.hold=0;then()})})}
function players(f){var a=[];for(var i=0;i<=ST.opp;i++){var p=f(i);p.n=NAMES[i];a.push(p)}return a}
function best(k){return Math.max.apply(null,P.pl.map(function(p){return p[k]}))}
function lead(k){var b=best(k);return P.pl.filter(function(p){return p[k]===b})}
function sums(k){return P.pl.map(function(p){return p.n+' '+p[k]}).join(', ')+'.'}
function does(p,a,b){return p===P.pl[0]?'You '+a:p.n+' '+(b||a+'s')}
function big(n,t,c){return '<div class="big '+(c||'')+'"><b>'+n+'</b><span>'+t+'</span></div>'}
function chip(k,v,c,o){return v>0?'<i class="'+(c||'pc')+'" data-prop="chip" data-set="'+(o&&o.set||'a')+'" data-k="'+k+'" data-v="'+v+'"'+(o&&o.to?' data-to="'+o.to+'"':'')+(o&&o.from?' data-from="'+o.from+'"':'')+(o&&o.take?' data-take="1"':'')+'></i>':''}
function free(){return !K.busy&&!P.hold&&!K.over}
function start(){P={pl:players(function(){return {c:ST.chips,d:[0,0,0],h:null}}),r:1,msg:'Round 1, everyone bets '+ST.bet,stage:'roll',cur:-1,hold:0,win:-1};render()}
function handT(h){return h.r===1000?'4-5-6':h.r===0?'1-2-3':h.r>100?'Three '+(h.r-100)+'s':h.r>10?'Point '+(h.r-10):'No result'}
function handS(h){var t=handT(h);return h.r>10&&h.r<100?'a point of '+(h.r-10):t.charAt(0).toLowerCase()+t.slice(1)}
function bets(p){return P.stage==='next'||p.out?0:Math.min(p.c,ST.bet)}
function render(){var v=tall(),W=v?400:900,n=P.pl.length,its=[],h='<i data-prop="hint" data-v="me"></i>',gx=Math.min(.31,1/n),rh=v?.36:0,sz=v?56:n>3?46:58;
  P.pl.forEach(function(p,i){var x=v?.685:.5+(i-(n-1)/2)*gx,w=v?.63:Math.min(.295,gx-.014),y=v?i*rh+.075:.045,th=v?.24:.15,b=bets(p),on=P.cur===i&&P.stage==='play',t=p.out?'Out':p.h?handT(p.h):'';its.push(['t',x-w/2,y,w,th,0]);
    h+=row(W,x,y+th/2,3,v?.165:Math.min(.08,w*.272),function(j){return die(p.d[j],sz,P.win===i?'lit':p.out?'dim':'')});
    h+=v?put(W,x,y-.038,'<div class="dt'+(on||P.win===i?' gold':'')+'">'+p.n+(t?', '+t.charAt(0).toLowerCase()+t.slice(1):'')+'</div>'):put(W,x,.02,'<div class="dt'+(on||P.win===i?' gold':'')+'">'+p.n+'</div>')+put(W,x,.222,'<div class="dt big2">'+t+'</div>');
    var xb=v?.095:x-.058,xc=v?.27:x+.058,yb=v?y+.09:.315,yc=yb;
    h+=put(W,xb,yb,'<div class="rg sm" data-ink="-" data-shape="ring" data-t="'+(b?'':'Bet')+'" data-f="14">'+chip('b'+i,b,'stake',{set:'a',take:1})+'</div>')+put(W,xc,yc,chip('c'+i,p.c-b,'stake2',{set:'a',take:1}))+put(W,xc,v?y+.205:.392,'<div class="dt"><b>'+p.c+'</b></div>')});
  K_set(scene(W,v?n*rh+.02:.42,its,h));K_hud([['Round',P.r+'/'+ST.rounds],['Your chips',P.pl[0].c],['Bet',ST.bet]]);K_ctl([[P.stage==='next'?'next':'roll','',P.stage==='next'?P.r>=ST.rounds?'Finish':'Next round':'Roll for '+ST.bet,!free()||P.stage==='play',1]])}
function rollP(p,tries,done){p.h=null;P.msg=does(p,'roll');toss(p.d,true,function(){P.hold=1;p.h=evalH(p.d);if(p.h||tries<=1){if(!p.h)p.h={r:5,t:'No point'};P.msg=does(p,'have','has')+' '+handS(p.h);render();later(750,done)}else{P.msg='No result, '+(p===P.pl[0]?'you roll':p.n+' rolls')+' again';render();later(650,function(){rollP(p,tries-1,done)})}})}
function playAll(i){if(i>=P.pl.length){P.cur=-1;settle();return}var p=P.pl[i];if(p.out){playAll(i+1);return}P.cur=i;rollP(p,6,function(){playAll(i+1)})}
function settle(){var on=P.pl.filter(function(p){return !p.out}),b=Math.max.apply(null,on.map(function(p){return p.h?p.h.r:0})),ws=on.filter(function(p){return (p.h?p.h.r:0)===b}),won=0;
  if(ws.length===1){var w=ws[0];on.forEach(function(p){if(p!==w){var x=Math.min(p.c,ST.bet);p.c-=x;w.c+=x;won+=x}});P.win=P.pl.indexOf(w);P.msg=does(w,'win')+' '+won+' with '+handS(w.h)}else P.msg='A tie, everyone takes the bet back';
  P.pl.forEach(function(p){if(p.c<=0)p.out=true});P.stage='next';P.hold=0;if(P.pl[0].out||P.pl.filter(function(p){return !p.out}).length<=1){P.hold=1;render();later(1700,end);return}render()}
function end(){var me=P.pl[0].c,w=me>ST.chips&&me===best('c');K_end(w?'You win!':me>ST.chips?'You end with a profit':me===ST.chips?'You end as you began':'You lost chips',sums('c'),me>ST.chips,me,300,true);render()}
function act(d){if(!free())return;if(d.a==='roll'&&P.stage==='roll'){P.pl.forEach(function(p){p.h=null;p.d=[0,0,0]});P.stage='play';P.hold=1;playAll(0)}
  else if(d.a==='next'&&P.stage==='next'){if(P.r>=ST.rounds){end();return}P.r++;P.stage='roll';P.win=-1;P.pl.forEach(function(p){p.h=null;p.d=[0,0,0]});P.msg='Round '+P.r+', everyone bets '+ST.bet;render()}}

K_run(G);
