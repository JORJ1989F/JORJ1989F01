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
var G={id:'golfd',name:'Dice Golf',emoji:'⛳',tag:'Pick how many dice to roll to land exactly in the hole.',
 opts:[{g:'Variant',k:'holes',l:'Holes',v:[[3,'3'],[6,'6'],[9,'9'],[18,'18']],def:9},{g:'Variant',k:'len',l:'Course length',v:[[1,'Short'],[2,'Medium'],[3,'Long']],def:2},{g:'Variant',k:'over',l:'Overshoot',v:[['back','Bounce back past the hole'],['stop','Stops on the pin side (stay)']],def:'back'},{g:'Settings',k:'max',l:'Pick-up after',v:[[8,'8 strokes'],[12,'12 strokes']],def:12}],
 key:function(s){return s.holes+'h l'+s.len+' '+s.over},unit:'points',low:true,
 how:'<p>Each hole is a number of yards from the pin. On every stroke choose to roll <b>1, 2 or 3 dice</b>; the total moves the ball that many yards closer. Get the distance to exactly <b>0</b> to hole out.</p><p>Roll too much and you overshoot: in the bounce variant the ball ends up past the hole by the excess; in the stay variant it stays where it was. Fewer strokes versus par is better — finish at par or under to win.</p>',start:start,act:act};
function mk(){var lo=[14,20,30][ST.len-1],hi=[26,40,60][ST.len-1],D=lo+R(hi-lo+1);return {D:D,d:D,par:Math.max(2,Math.round(D/9)+1),st:0}}
function start(){P={h:1,card:[],par:0,hole:mk(),d:[0,0,0],msg:'Hole 1 — pick your club!'};render()}
function render(){var hl=P.hole,pct=Math.max(0,Math.min(100,100-hl.d/hl.D*100)),h='<div id="kmsg">'+P.msg+'</div><div style="font-size:12px;font-weight:800;opacity:.8">Hole '+P.h+'/'+ST.holes+' · Par '+hl.par+'</div><div style="font-size:44px;font-weight:900;color:#ffd75e;margin:2px">'+hl.d+'<small style="font-size:14px"> yds</small></div><div style="width:84%;max-width:340px;height:16px;background:rgba(255,255,255,.12);border-radius:8px;position:relative;margin:6px 0"><div style="width:'+pct+'%;height:100%;background:linear-gradient(90deg,#4cd07a,#9be15d);border-radius:8px"></div><i class="flag"></i><i class="ball" style="left:'+pct+'%"></i></div><div class="drow">'+P.d.map(function(v,i){return i<(P.k||0)?die(v,56,''):''}).join('')+'</div><div style="font-weight:800">Strokes: '+hl.st+'</div>';
  K_set(h);var par=P.card.reduce(function(a,c){return a+c.par},0),str=P.card.reduce(function(a,c){return a+c.st},0);K_hud([['Hole',P.h+'/'+ST.holes],['Strokes',str+hl.st],['Vs par',(str-par>0?'+':'')+(str-par)]]);K_ctl([['k1','1️⃣','1 die',K.busy],['k2','2️⃣','2 dice',K.busy],['k3','3️⃣','3 dice',K.busy]])}
function act(d){if(K.busy||!/^k[123]$/.test(d.a))return;var k=+d.a[1],hl=P.hole;P.k=k;P.d=[1,1,1];hl.st++;tumble(P.d,P.d.map(function(_,i){return i<k}),render,function(){var s=0;for(var i=0;i<k;i++)s+=P.d[i];
  if(s===hl.d){hl.d=0;P.msg=hl.st===1?'HOLE IN ONE! 🎉':'Holed out in '+hl.st+'!';render();later(1100,nextHole);return}
  if(s<hl.d){hl.d-=s;P.msg='Rolled '+s+' — '+hl.d+' to go'}else{P.msg='Rolled '+s+' — overshot'+(ST.over==='back'?' by '+(s-hl.d):'');if(ST.over==='back')hl.d=s-hl.d}
  if(hl.st>=ST.max){P.msg='Pick up after '+hl.st+' strokes';render();later(1000,nextHole);return}render()})}
function nextHole(){P.card.push({par:P.hole.par,st:P.hole.st});if(P.h>=ST.holes){var par=P.card.reduce(function(a,c){return a+c.par},0),st=P.card.reduce(function(a,c){return a+c.st},0),diff=st-par;K_end(diff<=0?'Under par! ⛳':'Round complete',st+' strokes vs par '+par+' ('+(diff>0?'+':'')+diff+')',diff<=0,diff,600,true);return}P.h++;P.hole=mk();P.k=0;P.msg='Hole '+P.h+' — pick your club!';render()}
/* ---- on the 3D table: a little course in a wooden frame, with a ball that flies, bounces and drops into the hole ---- */
var HOLE=.76,TEE=.07;
function mk(){var lo=[14,20,30][ST.len-1],hi=[26,40,60][ST.len-1],D=lo+R(hi-lo+1);return {D:D,d:D,par:Math.max(2,Math.round(D/9)+1),st:0,seed:1+R(9000),side:1}}
function start(){P={h:1,card:[],par:0,hole:mk(),d:[0,0,0],k:0,way:'',go:0,hold:0,msg:'Hole 1, how many dice?'};render()}
function place(){var hl=P.hole;return Math.round(1000*Math.min(.962,HOLE-hl.side*hl.d*(HOLE-TEE)/hl.D))}
function yds(n){return n+(n===1?' yard':' yards')}
function render(){var tall=innerHeight>innerWidth,hl=P.hole,r=tall?.66:.335,W=tall?400:900;
  K_set('<div id="kmsg">'+P.msg+'</div><div class="golf"><div class="bd" data-prop="board" data-k="golf" data-spec=\''+JSON.stringify({r:r,seed:hl.seed,d:hl.D,hole:HOLE})+'\' style="width:'+W+'px;height:'+Math.round(W*r)+'px"></div><div class="grow"><div class="gnum"><b>'+hl.d+'</b><span>'+(hl.d===1?'yard':'yards')+(hl.side<0?' past the hole':' to go')+'</span></div><div class="drow">'+[0,1,2].map(function(i){return i<Math.max(1,P.k)?die(P.k?P.d[i]:0,54,''):''}).join('')+'</div><div class="gnum"><b>'+hl.st+'</b><span>'+(hl.st===1?'stroke':'strokes')+', par '+hl.par+'</span></div></div></div><div hidden><i data-prop="man" data-kind="golf" data-k="ball'+P.h+'" data-at="'+place()+'" data-way="'+P.way+'" data-go="'+P.go+'"></i></div>');
  var par=P.card.reduce(function(a,c){return a+c.par},0),str=P.card.reduce(function(a,c){return a+c.st},0),w=K.busy||P.hold;K_hud([['Hole',P.h+'/'+ST.holes],['Strokes',str+hl.st],['Against par',(str-par>0?'+':'')+(str-par)]]);K_ctl([['k1','','1 die',w],['k2','','2 dice',w,1],['k3','','3 dice',w]])}
function act(d){if(K.busy||P.hold||!/^k[123]$/.test(d.a))return;var k=+d.a.charAt(1),hl=P.hole;P.k=k;P.d=[1,1,1];P.hold=1;hl.st++;P.msg='The dice are rolling';tumble(P.d,P.d.map(function(_,i){return i<k}),render,function(){render();later(760,function(){var s=0,i,a=place(),T=0;for(i=0;i<k;i++)s+=P.d[i];
  if(s===hl.d){hl.d=0;P.way='c'+place();P.go++;P.msg='You hit it '+yds(s);T=620+Math.abs(place()-a)*1.1;render();later(T+250,function(){P.msg=hl.st===1?'A hole in one!':'In the hole after '+hl.st+' strokes';render();later(1300,nextHole)});return}
  if(s<hl.d){hl.d-=s;P.msg='You hit it '+yds(s)+', '+hl.d+' to go'}else if(ST.over==='back'){hl.d=s-hl.d;hl.side=-hl.side;P.msg='You hit it '+yds(s)+', '+hl.d+' too far'}else P.msg=yds(s)+' is too far, the ball stays where it was';
  if(place()!==a){P.way='f'+place();P.go++;T=620+Math.abs(place()-a)*1.1}render();later(T+120,function(){if(hl.st>=ST.max){P.msg='You pick the ball up after '+hl.st+' strokes';render();later(1300,nextHole);return}P.hold=0;render()})})})}
function nextHole(){P.card.push({par:P.hole.par,st:P.hole.st});P.hold=0;if(P.h>=ST.holes){var par=P.card.reduce(function(a,c){return a+c.par},0),st=P.card.reduce(function(a,c){return a+c.st},0),diff=st-par;K_end(diff<=0?(diff?'You win, under par!':'You win, level par!'):'Round finished',st+' strokes, par '+par+' ('+(diff>0?'+':'')+diff+')',diff<=0,diff,600,true);return}P.h++;P.hole=mk();P.k=0;P.way='';P.msg='Hole '+P.h+', how many dice?';render()}

K_run(G);
