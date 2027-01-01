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
var G={id:'mexico',name:'Mexico',emoji:'🌮',tag:'Roll two dice, beat the others and keep your lives.',
 opts:[{g:'Variant',k:'opp',l:'Opponents',v:[[1,'1'],[2,'2'],[3,'3']],def:2},{g:'Variant',k:'lives',l:'Lives',v:[[3,'3'],[5,'5'],[7,'7']],def:5},{g:'Variant',k:'mex',l:'Mexico (2-1) costs',v:[[2,'2 lives'],[1,'1 life']],def:2},{g:'Settings',k:'max',l:'Max rolls',v:[[2,'2'],[3,'3']],def:3}],
 key:function(s){return s.opp+'o '+s.lives+'l m'+s.mex+' r'+s.max},unit:'points',
 how:'<p>Each round every player rolls two dice. The higher die is read first, so 6 and 5 makes <b>65</b>. Best to worst: <b>21 (Mexico)</b>, then doubles from <b>66</b> down to <b>11</b>, then 65, 64 … down to 31.</p><p>The first player of the round decides how many rolls (up to the max) everyone gets. Keep your latest roll or stop early. The lowest roll of the round loses a life — Mexico makes the loser pay extra. Last player with lives wins.</p>',start:start,act:act};
function val(d){var a=Math.max(d[0],d[1]),b=Math.min(d[0],d[1]);if(a===2&&b===1)return 1000;if(a===b)return 100+a*10+0;return a*10+b}
function txt(d){if(!d[0])return '—';var a=Math.max(d[0],d[1]),b=Math.min(d[0],d[1]);return a===2&&b===1?'21 MEXICO!':a===b?'Double '+a+'s':''+a+b}
function start(){var pl=[{n:'You',l:ST.lives}];for(var i=0;i<ST.opp;i++)pl.push({n:'CPU '+(i+1),l:ST.lives});P={pl:pl,first:0,r:1};round()}
function round(){var live=P.pl.filter(function(p){return p.l>0});while(P.pl[P.first].l<=0)P.first=(P.first+1)%P.pl.length;P.pl.forEach(function(p){p.d=[0,0];p.v=null;p.rolls=0});P.order=[];for(var i=0;i<P.pl.length;i++){var k=(P.first+i)%P.pl.length;if(P.pl[k].l>0)P.order.push(k)}P.pos=0;P.fk=null;P.limit=ST.max;P.rev=false;P.msg='Round '+P.r+' — '+(P.order[0]===0?'you roll first':P.pl[P.order[0]].n+' rolls first');render();if(P.order[0]!==0)later(800,aiRoll)}
function cur(){return P.pl[P.order[P.pos]]}
function render(){var h='<div id="kmsg">'+P.msg+'</div><div style="display:flex;gap:12px;flex-wrap:wrap;justify-content:center;margin-top:6px">';
  P.pl.forEach(function(p,i){var on=!P.rev&&P.order[P.pos]===i;h+='<div style="text-align:center;font-size:12px;font-weight:800;padding:8px;border-radius:12px;opacity:'+(p.l>0?1:.35)+';background:rgba(255,255,255,.08);'+(on?'outline:2px solid #ffd75e':'')+'">'+p.n+'<div class="drow" style="margin:4px">'+die(p.d[0],i===0?46:34,'sm')+die(p.d[1],i===0?46:34,'sm')+'</div><div style="color:#ffd75e">'+txt(p.d)+'</div><div>'+'❤️'.repeat(Math.max(0,p.l))+'</div></div>'});
  K_set(h+'</div>');var c=cur(),me=!P.rev&&c&&c===P.pl[0]&&!K.busy,can=me&&c.rolls<P.limit;K_hud([['Round',P.r],['Max rolls',P.limit],['Your lives',P.pl[0].l]]);
  K_ctl(P.rev?[['next','▶️','Next round',0,1]]:[['roll','🎲','Roll'+(me?' ('+(P.limit-c.rolls)+')':''),!can,1],['stay','✋','Stay',!(me&&c.rolls>0)]])}
function rollIt(){var c=cur();c.rolls++;tumble(c.d,true,render,function(){c.v=val(c.d);if(P.pos===0&&c.rolls>=0)P.limit=Math.max(P.limit,1);render();afterRoll()})}
function afterRoll(){var c=cur(),isFirst=P.pos===0;if(c===P.pl[0]){if(c.rolls>=P.limit)later(600,finishTurn);return}
  var pct=(function(){var worse=0,tot=0;for(var a=1;a<=6;a++)for(var b=1;b<=6;b++){tot++;if(val([a,b])<c.v)worse++}return worse/tot})(),left=P.limit-c.rolls;
  if(left>0&&pct<.5+(left===1?0:.1)&&c.v<1000)later(800,rollIt);else later(600,finishTurn)}
function aiRoll(){rollIt()}
function finishTurn(){var key=P.r+':'+P.pos;if(P.fk===key||P.rev)return;P.fk=key;var c=cur();if(!c||!c.rolls)return;if(P.pos===0)P.limit=c.rolls;P.msg=(c.n==='You'?'You stay':c.n+' stays')+' on '+txt(c.d);P.pos++;if(P.pos>=P.order.length){later(700,endRound);render();return}render();var n=cur();if(n!==P.pl[0])later(800,aiRoll)}
function endRound(){var vs=P.order.map(function(i){return P.pl[i].v||0}),mn=Math.min.apply(null,vs),losers=P.order.filter(function(i){return (P.pl[i].v||0)===mn});var mex=P.order.some(function(i){return P.pl[i].v===1000})?ST.mex:1;
  losers.forEach(function(i){P.pl[i].l-=mex});P.rev=true;P.msg='Lowest: '+losers.map(function(i){return P.pl[i].n}).join(' & ')+' lose'+(losers.length===1&&losers[0]!==0?'s':'')+' '+mex+' '+(mex>1?'lives':'life');P.first=losers[0];render();
  var a=P.pl.filter(function(p){return p.l>0});if(a.length<=1){var w=a[0]===P.pl[0];K_end(w?'You win! 🌮':a.length?a[0].n+' wins':'Everyone is out',w?'Lives left: '+P.pl[0].l:'Better luck next time.',w,w?P.pl[0].l:null,900,false);return}
  if(P.pl[0].l<=0){K_end('You are out','The game goes on without you.',false,null,900)}}
function act(d){if(K.busy)return;if(d.a==='roll'&&!P.rev&&cur()===P.pl[0]&&cur().rolls<P.limit)rollIt();else if(d.a==='stay'&&cur()===P.pl[0]&&cur().rolls>0)finishTurn();else if(d.a==='next'){P.r++;round()}}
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
function say(d){if(!d[0])return '';var a=Math.max(d[0],d[1]),b=Math.min(d[0],d[1]);return a===2&&b===1?'Mexico':a===b?'Double '+a:''+a+b}
function low(d){return say(d).replace('Double','double')}
function start(){P={pl:players(function(){return {l:ST.lives}}),first:0,r:1,hold:0};round()}
function lifes(n){return n===1?'1 life':n+' lives'}
function round(){while(P.pl[P.first].l<=0)P.first=(P.first+1)%P.pl.length;P.pl.forEach(function(p){p.d=[0,0];p.v=null;p.rolls=0;p.low=0});P.order=[];for(var i=0;i<P.pl.length;i++){var k=(P.first+i)%P.pl.length;if(P.pl[k].l>0)P.order.push(k)}P.pos=0;P.fk=null;P.limit=ST.max;P.rev=false;P.hold=P.order[0]?1:0;P.msg='Round '+P.r+', '+(P.order[0]===0?'you roll first':P.pl[P.order[0]].n+' rolls first');render();if(P.order[0]!==0)later(800,rollIt)}
function render(){var v=tall(),W=v?400:900,n=P.pl.length,c=v?2:n,its=[],h='',gx=v?.5:Math.min(.31,1/n),w=v?.47:Math.min(.29,gx-.016),th=v?.27:.17,rh=v?.62:.36;
  P.pl.forEach(function(p,i){var r=Math.floor(i/c),m=Math.min(c,n-r*c),x=.5+(i%c-(m-1)/2)*gx,y=r*rh,on=!P.rev&&!K.over&&P.order[P.pos]===i;its.push(['t',x-w/2,y+(v?.09:.045),w,th,0]);
    h+=put(W,x,y+(v?.04:.02),'<div class="dt'+(on?' gold':'')+(p.l>0?'':' off')+'">'+p.n+'</div>')+row(W,x,y+(v?.09:.045)+th/2,2,v?.21:n>3?.094:.107,function(j){return die(p.d[j],v?66:n>3?64:74,p.l>0?p.low?'dim':p.v===1000?'lit':'':'dim')})+put(W,x,y+(v?.415:.24),'<div class="dt big2'+(p.low?' bad':'')+'">'+(p.l<=0?'out':p.v?say(p.d):'')+'</div>');
    for(var j=0;j<ST.lives;j++)h+=put(W,x+(j-(ST.lives-1)/2)*(v?.066:.036),y+(v?.505:.296),chip('l'+i+'_'+j,j<p.l?1:0,'life',{set:'u',to:'bank'})+(j<p.l?'':'<span class="nolife"></span>'))});
  var q=Math.ceil(n/c);K_set(scene(W,q*rh-(v?.06:.03),its,'<i data-prop="hint" data-v="bank"></i>'+h));var me=!P.rev&&cur()===P.pl[0]&&free(),k=me?P.limit-cur().rolls:0;K_hud([['Round',P.r],['Rolls allowed',P.limit],['Your lives',Math.max(0,P.pl[0].l)]]);
  K_ctl(P.rev?[['next','','Next round',!free(),1]]:[['roll','','Roll'+(me&&cur().rolls?' again ('+k+' left)':''),!me||k<=0,1],['stay','','Stay',!(me&&cur().rolls>0)]])}
function rollIt(){var c=cur();c.rolls++;c.v=null;P.msg=does(c,'roll');toss(c.d,true,function(){c.v=val(c.d);P.msg=does(c,'have','has')+' '+low(c.d);P.hold=c===P.pl[0]&&c.rolls<P.limit?0:1;render();afterRoll()})}
function afterRoll(){var c=cur();if(c===P.pl[0]){if(c.rolls>=P.limit)later(700,finishTurn);return}
  var worse=0,tot=0,a,b;for(a=1;a<=6;a++)for(b=1;b<=6;b++){tot++;if(val([a,b])<c.v)worse++}var left=P.limit-c.rolls;if(left>0&&worse/tot<.5+(left===1?0:.1)&&c.v<1000)later(900,rollIt);else later(800,finishTurn)}
function finishTurn(){var key=P.r+':'+P.pos;if(P.fk===key||P.rev)return;P.fk=key;var c=cur();if(!c||!c.rolls)return;if(P.pos===0)P.limit=c.rolls;P.msg=does(c,'stay')+' on '+low(c.d);P.pos++;P.hold=1;if(P.pos>=P.order.length){render();later(900,endRound);return}var n=cur();if(n===P.pl[0]){P.hold=0;P.msg+=', your turn with '+(P.limit===1?'1 roll':P.limit+' rolls')}render();if(n!==P.pl[0])later(650,rollIt)}
function endRound(){var vs=P.order.map(function(i){return P.pl[i].v||0}),mn=Math.min.apply(null,vs),losers=P.order.filter(function(i){return (P.pl[i].v||0)===mn}),mex=P.order.some(function(i){return P.pl[i].v===1000})?ST.mex:1,nm=losers.map(function(i){return i?P.pl[i].n:'you'});
  losers.forEach(function(i){P.pl[i].l-=mex;P.pl[i].low=1});P.rev=true;P.hold=0;var t=nm.join(' and ');P.msg=t.charAt(0).toUpperCase()+t.slice(1)+(losers.length>1||losers[0]===0?' lose ':' loses ')+lifes(mex)+', '+low(P.pl[losers[0]].d)+' is the lowest';P.first=losers[0];
  var a=P.pl.filter(function(p){return p.l>0});if(a.length<=1){var w=a[0]===P.pl[0];K_end(w?'You win!':a.length?a[0].n+' wins':'Everyone is out',w?'You have '+lifes(P.pl[0].l)+' left.':'You have no lives left.',w,w?P.pl[0].l:null,1700,false);render();return}
  if(P.pl[0].l<=0){K_end('You are out','You have no lives left, the others play on.',false,null,1700);render();return}render()}
function act(d){if(!free())return;if(d.a==='roll'&&!P.rev&&cur()===P.pl[0]&&cur().rolls<P.limit)rollIt();else if(d.a==='stay'&&!P.rev&&cur()===P.pl[0]&&cur().rolls>0)finishTurn();else if(d.a==='next'&&P.rev){P.r++;round()}}

K_run(G);
