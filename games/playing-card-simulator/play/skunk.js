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
var G={id:'skunk',name:'Skunk',emoji:'🦨',tag:'Stay in for bigger pots, but a 1 will skunk you.',
 opts:[{g:'Variant',k:'opp',l:'Opponents',v:[[1,'1'],[2,'2'],[3,'3']],def:2},{g:'Variant',k:'rounds',l:'Rounds',v:[[3,'3'],[5,'5 (S-K-U-N-K)']],def:5},{g:'Variant',k:'dbl',l:'Snake eyes (double 1)',v:[['wipe','Wipes total score'],['pot','Only loses the pot']],def:'wipe'},{g:'Settings',k:'ai',l:'Computer banks at',v:[[14,'14 (cautious)'],[20,'20'],[28,'28 (greedy)']],def:20}],
 key:function(s){return s.opp+'o '+s.rounds+'r '+s.dbl+' a'+s.ai},unit:'points',
 how:'<p>Each round, two dice are rolled for everyone still <b>in</b>. If neither die is a 1, their sum is added to the round pot. Before each roll you choose to <b>Bank</b> the pot (drop out safely and keep it) or stay in for another roll.</p><p>If a roll has a single <b>1</b> (a skunk), everyone still in loses the pot. <b>Snake eyes</b> (1 and 1) also wipes the total score of everyone still in (variant). The round ends when everyone is out or skunked. Highest total after the rounds wins.</p>',start:start,act:act};
function start(){var pl=[{n:'You',t:0}];for(var i=0;i<ST.opp;i++)pl.push({n:'CPU '+(i+1),t:0});P={pl:pl,r:1,pot:0,d:[0,0],msg:''};newRound()}
function newRound(){P.pl.forEach(function(p){p.in=true});P.pot=0;P.d=[0,0];P.msg='Round '+P.r+' — everyone is in. Roll!';P.phase='decide';P.first=true;render()}
function ins(){return P.pl.filter(function(p){return p.in})}
function render(){var h='<div id="kmsg">'+P.msg+'</div><div class="drow">'+die(P.d[0],60,P.d[0]===1?'red':'')+die(P.d[1],60,P.d[1]===1?'red':'')+'</div><div style="font-size:30px;font-weight:900;color:#ffd75e">Pot '+P.pot+'</div><div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;margin-top:8px">';
  P.pl.forEach(function(p){h+='<div style="text-align:center;padding:8px 12px;border-radius:12px;background:rgba(255,255,255,.1);min-width:84px;opacity:'+(p.in?1:.5)+'"><div style="font-size:12px;font-weight:800">'+p.n+'</div><div style="font-size:20px;font-weight:900">'+p.t+'</div><div style="font-size:11px">'+(p.in?'in the round':'banked')+'</div></div>'});
  K_set(h+'</div>');var me=P.pl[0].in&&P.phase==='decide'&&!K.busy;K_hud([['Round',P.r+'/'+ST.rounds],['Pot',P.pot],['Your total',P.pl[0].t]]);
  K_ctl(P.pl[0].in?[['roll','🎲','Stay in & roll',!me,1],['bank','🏦','Bank '+P.pot,!me||P.first]]:[['watch','👀','Watch on',P.phase!=='watch'||K.busy,1]])}
function roll(){P.phase='rolling';tumble(P.d,true,render,function(){var d=P.d,ones=d.filter(function(v){return v===1}).length;
  if(ones){var dbl=ones===2;ins().forEach(function(p){if(dbl&&ST.dbl==='wipe')p.t=0});P.msg=dbl?'SNAKE EYES! Everyone still in is skunked'+(ST.dbl==='wipe'?' and wiped':''):'SKUNK! The pot is lost for everyone still in';P.pl.forEach(function(p){p.in=false});render();later(1700,endRound);return}
  P.pot+=d[0]+d[1];P.first=false;P.msg='Safe! Pot is '+P.pot;P.phase='decide';aiDecide()})}
function aiDecide(){var drop=[];P.pl.forEach(function(p,i){if(i&&p.in&&P.pot>=ST.ai*(0.8+Math.random()*.5)){p.t+=P.pot;p.in=false;drop.push(p.n)}});if(drop.length)P.msg+=' · '+drop.join(', ')+' banked';
  if(!ins().length){render();later(1200,endRound);return}render();if(!P.pl[0].in){P.phase='watch';render();later(900,function(){P.phase='decide';roll()})}}
function endRound(){if(P.r>=ST.rounds){var mx=Math.max.apply(null,P.pl.map(function(p){return p.t})),w=P.pl[0].t===mx&&P.pl.filter(function(p){return p.t===mx}).length===1;K_end(w?'You win! 🦨':P.pl[0].t===mx?'Tied for the lead':'Game over','Totals: '+P.pl.map(function(p){return p.n+' '+p.t}).join(' · '),w,P.pl[0].t,600,true);return}P.r++;newRound()}
function act(d){if(K.busy)return;if(d.a==='roll'&&P.phase==='decide'&&P.pl[0].in)roll();else if(d.a==='bank'&&P.phase==='decide'&&P.pl[0].in&&!P.first){P.pl[0].t+=P.pot;P.pl[0].in=false;P.msg='You banked '+P.pot;render();if(!ins().length){later(900,endRound)}else{P.phase='watch';later(800,function(){P.phase='decide';roll()})}}}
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
function start(){P={pl:players(function(){return {t:0}}),r:1,pot:0,d:[0,0],msg:'',hold:0,to:'bank'};newRound()}
function newRound(){P.pl.forEach(function(p){p.in=true;p.got=0});P.pot=0;P.d=[0,0];P.msg='Round '+P.r+', everyone is in, roll';P.phase='decide';P.first=true;P.hold=0;render()}
function render(){var v=tall(),W=v?400:900,n=P.pl.length,c=v?2:n,gx=v?.5:Math.min(.3,1/n),h='<i data-prop="hint" data-v="'+P.to+'"></i>',y0=v?.52:.25,rh=v?.36:.2;
  h+=row(W,.5,v?.29:.108,2,v?.33:.15,function(i){return die(P.d[i],v?92:94,P.d[i]===1?'red':'')})+put(W,v?.5:.15,v?.055:.108,big(P.pot,'in the round',v?'flat':''));
  P.pl.forEach(function(p,i){var r=Math.floor(i/c),m=Math.min(c,n-r*c),x=.5+(i%c-(m-1)/2)*gx,y=y0+r*rh;h+=put(W,x,y+(v?.035:.018),'<div class="dt'+(p.in?' gold':'')+'">'+p.n+'<small>'+(p.in?'in the round':p.got?'banked '+p.got:'out')+'</small></div>')+put(W,x-(v?.112:.06),y+(v?.17:.1),'<div class="rg'+(v?' sm':'')+'" data-ink="-" data-shape="ring" data-t="'+(p.in&&P.pot?'':'Round')+'" data-f="15">'+(p.in?chip('p'+i,P.pot,'stake',{set:'a',from:'bank'}):'')+'</div>')+put(W,x+(v?.112:.06),y+(v?.17:.1),'<div class="rg'+(v?' sm':'')+'" data-ink="-" data-shape="ring" data-t="'+(p.t?'':'Safe')+'" data-f="15">'+chip('t'+i,p.t,'stake',{set:'a',take:1})+'</div>')+put(W,x+(v?.112:.06),y+(v?.3:.176),'<div class="dt"><b>'+p.t+'</b></div>')});
  K_set(scene(W,y0+Math.ceil(n/c)*rh,[v?['t',.07,.11,.86,.36,0]:['t',.28,0,.44,.215,0]],h));var me=P.pl[0].in&&P.phase==='decide'&&free();K_hud([['Round',P.r+'/'+ST.rounds],['In the round',P.pot],['You',P.pl[0].t]]);K_ctl([['roll','',P.first?'Roll':'Stay in and roll',!me,1],['bank','','Bank'+(P.pot&&P.pl[0].in?' '+P.pot:''),!me||P.first]])}
function roll(){P.phase='rolling';P.to='bank';P.msg=P.pl[0].in?'The dice are rolling':'The others roll on';toss(P.d,true,function(){var d=P.d,ones=d.filter(function(v){return v===1}).length;
  if(ones){var dbl=ones===2,l=ins(),wipe=dbl&&ST.dbl==='wipe',who=l.length===P.pl.length?'everyone':l.map(function(p){return p===P.pl[0]?'you':p.n}).join(' and ');P.hold=1;P.msg=(dbl?'Two ones! ':'A one! ')+who.charAt(0).toUpperCase()+who.slice(1)+(l.length>1&&who!=='everyone'||l[0]===P.pl[0]&&l.length===1?' lose ':' loses ')+(wipe?'the whole score':'the points of this round');if(wipe)l.forEach(function(p){p.t=0});P.pl.forEach(function(p){p.in=false});render();later(2300,endRound);return}
  P.pot+=d[0]+d[1];P.first=false;P.msg='Safe, '+(d[0]+d[1])+' more points';P.phase='decide';aiDecide()})}
function aiDecide(){var drop=[];P.pl.forEach(function(p,i){if(i&&p.in&&P.pot>=ST.ai*(0.8+Math.random()*.5)){p.t+=P.pot;p.got=P.pot;p.in=false;drop.push(p.n)}});if(drop.length){P.to='me';P.msg=drop.join(' and ')+(drop.length>1?' bank ':' banks ')+P.pot}
  if(!ins().length){P.hold=1;render();later(1500,endRound);return}if(!P.pl[0].in){P.hold=1;render();later(1100,roll);return}if(!drop.length)P.msg+=', stay in or bank';render()}
function endRound(){if(P.r>=ST.rounds){var l=lead('t'),w=l.length===1&&l[0]===P.pl[0];K_end(w?'You win!':l.length>1?'A tie for first place':l[0].n+' wins',sums('t'),w,P.pl[0].t,500,true);render();return}P.r++;newRound()}
function act(d){if(!free()||P.phase!=='decide'||!P.pl[0].in)return;if(d.a==='roll')roll();else if(d.a==='bank'&&!P.first){var p=P.pl[0];p.t+=P.pot;p.got=P.pot;p.in=false;P.to='me';P.msg='You bank '+P.pot;P.hold=1;render();if(!ins().length)later(1300,endRound);else later(1200,roll)}}

K_run(G);
