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
var FACE=['','L','R','C','•','•','•'];
var G={id:'lcr',name:'Left Center Right',emoji:'🎴',tag:'Pass chips left, right or to the centre. Last one holding chips wins.',
 opts:[{g:'Variant',k:'n',l:'Players',v:[[3,'3'],[4,'4'],[5,'5']],def:4},{g:'Variant',k:'chips',l:'Starting chips',v:[[3,'3'],[4,'4'],[5,'5']],def:3},{g:'Variant',k:'rule',l:'Dots',v:[['classic','Keep chip (classic)'],['steal','Six steals a chip']],def:'classic'},{g:'Settings',k:'auto',l:'Your rolls',v:[[false,'Tap to roll'],[true,'Automatic']],def:false}],
 key:function(s){return s.n+'p '+s.chips+'c '+s.rule},unit:'points',
 how:'<p>On your turn roll one die per chip you hold (up to three). <b>L</b> passes a chip to the player on your left, <b>R</b> to the right, <b>C</b> puts it in the centre, and a dot means you keep it. Players with no chips sit out but can be passed chips and rejoin.</p><p>In the steal variant a six takes a chip from a random opponent. The last player holding chips wins the game and the centre chips are out of play.</p>',start:start,act:act};
function start(){var pl=[];for(var i=0;i<ST.n;i++)pl.push({n:i?'CPU '+i:'You',c:ST.chips});P={pl:pl,cur:0,center:0,d:[],msg:'Your turn — roll!',last:''};render();if(ST.auto)later(500,function(){if(P.cur===0)roll()})}
function sym(v){var c=ST.rule==='steal'&&v===6?'⚔':FACE[v];return '<div class="die sm" data-v="'+v+'" data-k="'+(ST.rule==='steal'?3:2)+'" style="--d:56px;display:flex;align-items:center;justify-content:center;font:900 30px Arial;color:#1d1a33">'+c+'</div>'}
function render(){var h='<div id="kmsg">'+P.msg+'</div><div class="drow">'+P.d.map(sym).join('')+'</div><div style="font-size:12px;min-height:18px;opacity:.85">'+P.last+'</div><div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;margin-top:8px">';
  P.pl.forEach(function(p,i){h+='<div style="text-align:center;padding:8px 12px;border-radius:12px;background:rgba(255,255,255,.1);min-width:78px;opacity:'+(p.c?1:.45)+';'+(P.cur===i?'outline:2px solid #ffd75e':'')+'"><div style="font-size:12px;font-weight:800">'+p.n+'</div><div style="font-size:22px;font-weight:900;color:#ffd75e">'+p.c+'</div></div>'});
  h+='</div><div style="margin-top:8px;font-weight:800">Centre: '+P.center+' 🪙</div>';K_set(h);K_hud([['Your chips',P.pl[0].c],['Centre',P.center],['Players in',P.pl.filter(function(p){return p.c>0}).length]]);K_ctl([['roll','🎲','Roll',P.cur!==0||K.busy||P.pl[0].c<=0,1]])}
function roll(){var p=P.pl[P.cur],n=Math.min(3,p.c);if(n<=0){next();return}P.d=new Array(n).fill(1);tumble(P.d,true,render,function(){var n=P.pl.length,L=(P.cur+1)%n,Rr=(P.cur+n-1)%n,s=[];P.d.forEach(function(v){if(p.c<=0)return;
    if(v===1){p.c--;P.pl[L].c++;s.push('→ '+P.pl[L].n)}else if(v===2){p.c--;P.pl[Rr].c++;s.push('← '+P.pl[Rr].n)}else if(v===3){p.c--;P.center++;s.push('centre')}else if(v===6&&ST.rule==='steal'){var vic=P.pl.filter(function(q,i){return i!==P.cur&&q.c>0});if(vic.length){var t=vic[R(vic.length)];t.c--;p.c++;s.push('steals from '+t.n)}}});
  P.last=p.n+': '+(s.length?s.join(', '):'keeps all chips');P.msg=p.n+' rolled';render();var alive=P.pl.filter(function(q){return q.c>0});if(alive.length===1){var w=alive[0]===P.pl[0];K_end(w?'You win! 🎴':alive[0].n+' wins','Chips left: '+alive[0].c,w,w?alive[0].c:null,900,false);return}later(1100,next)})}
function next(){var n=P.pl.length;do{P.cur=(P.cur+1)%n}while(P.pl[P.cur].c<=0&&P.pl.some(function(q){return q.c>0}));P.d=[];P.msg=P.cur===0?'Your turn — roll!':P.pl[P.cur].n+' rolls…';render();if(P.cur!==0)later(700,roll);else if(ST.auto)later(500,roll)}
function act(d){if(K.busy||P.cur!==0)return;if(d.a==='roll'&&P.pl[0].c>0)roll()}
/* ---- on the 3D table: everyone has a ring on the felt with real chips, and the dice land in front of whoever rolls ---- */
var NM=['You','Robo','Pixel','Turbo','Nova'];
function start(){var pl=[];for(var i=0;i<ST.n;i++)pl.push({n:NM[i],c:ST.chips});P={pl:pl,cur:0,center:0,d:[],msg:'Your turn, roll the dice',last:''};render();if(ST.auto)later(900,function(){if(P.cur===0)roll()})}
function seat(i){var a=Math.PI/2+i/P.pl.length*2*Math.PI;return [Math.cos(a),Math.sin(a)]}
function heap(k,v){return v?'<i class="stake" data-prop="chip" data-set="u" data-take="1" data-k="'+k+'" data-v="'+v+'"></i>':''}
function render(){var tall=innerHeight>innerWidth,W=tall?420:760,H=tall?520:440,cx=W/2,cy=H/2-4,rx=W/2-62,ry=H/2-64,c=seat(P.cur),sg=c[0]<-.1?-1:c[0]>.1?1:0,dx=sg*(tall?c[1]>.1?18:80:c[1]<-.6?75:Math.abs(c[0])*rx*.5),dy=tall?(c[1]<-.7?-75:100):c[1]>.5?78:c[1]<-.6?-75:c[1]*ry*.5,h='';
  P.pl.forEach(function(p,i){var q=seat(i);h+='<div class="ls'+(P.cur===i&&!K.over?' now':'')+(p.c?'':' off')+'" style="left:'+(cx+q[0]*rx)+'px;top:'+(cy+q[1]*ry)+'px"><div class="rg" data-ink="-" data-shape="ring"'+(P.cur===i?' data-hi="1"':'')+'>'+heap('s'+i,p.c)+'</div><span>'+p.n+'<b>'+p.c+'</b></span></div>'});
  h+='<div class="ls mid0'+(sg>0?' lefty':'')+'" style="left:'+cx+'px;top:'+cy+'px"><div class="rg" data-ink="-" data-shape="ring" data-t="'+(P.center?'':'Center')+'" data-f="17">'+heap('mid',P.center)+'</div>'+(P.center?'<span>Center<b>'+P.center+'</b></span>':'')+'</div>';
  if(P.d.length)h+='<div class="drow ld" style="left:'+(cx+dx)+'px;top:'+(cy+dy)+'px">'+P.d.map(function(v){return '<div class="die sm" data-v="'+v+'" data-k="'+(ST.rule==='steal'?3:2)+'" style="--d:42px"></div>'}).join('')+'</div>';
  K_set('<div id="kmsg">'+P.msg+'</div><div class="lring" style="width:'+W+'px;height:'+H+'px">'+h+'</div>');K_hud([['Your chips',P.pl[0].c],['Center',P.center],['Still in',P.pl.filter(function(p){return p.c>0}).length]]);K_ctl([['roll','','Roll',P.cur!==0||K.busy||P.hold||P.pl[0].c<=0,1]])}
function roll(){var p=P.pl[P.cur],n=Math.min(3,p.c),me=P.cur===0;if(n<=0){next();return}P.hold=1;P.d=new Array(n).fill(1);P.msg=me?'You roll':p.n+' rolls';tumble(P.d,true,render,function(){render();later(780,function(){var n=P.pl.length,to={},s=[],L=(P.cur+1)%n,Rr=(P.cur+n-1)%n,nm=function(i){return i===0?'you':P.pl[i].n};
    P.d.forEach(function(v){if(p.c<=0)return;if(v===1){p.c--;P.pl[L].c++;to[nm(L)]=(to[nm(L)]||0)+1}else if(v===2){p.c--;P.pl[Rr].c++;to[nm(Rr)]=(to[nm(Rr)]||0)+1}else if(v===3){p.c--;P.center++;to['the center']=(to['the center']||0)+1}else if(v===6&&ST.rule==='steal'){var vic=P.pl.filter(function(q,i){return i!==P.cur&&q.c>0});if(vic.length){var t=vic[R(vic.length)];t.c--;p.c++;s.push((me?'steal':'steals')+' one from '+(t===P.pl[0]?'you':t.n))}}});
    for(var k in to)s.push((me?'pass ':'passes ')+to[k]+' to '+k);P.msg=(me?'You ':p.n+' ')+(s.length?s.join(' and '):me?'keep every chip':'keeps every chip');P.last=P.msg;render();var alive=P.pl.filter(function(q){return q.c>0});if(alive.length===1){var w=alive[0]===P.pl[0];K_end(w?'You win!':alive[0].n+' wins','Chips left: '+alive[0].c,w,w?alive[0].c:null,1300,false);return}later(1350,next)})})}
function next(){var n=P.pl.length;P.hold=0;do{P.cur=(P.cur+1)%n}while(P.pl[P.cur].c<=0&&P.pl.some(function(q){return q.c>0}));P.d=[];P.msg=(P.last?P.last+'. ':'')+(P.cur===0?'Your turn':P.pl[P.cur].n+' is next');render();if(P.cur!==0)later(500,roll);else if(ST.auto)later(600,roll)}
function act(d){if(K.busy||P.hold||P.cur!==0)return;if(d.a==='roll'&&P.pl[0].c>0)roll()}

K_run(G);
