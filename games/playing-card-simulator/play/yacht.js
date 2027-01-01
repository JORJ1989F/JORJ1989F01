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
var CATS=[['1','Ones'],['2','Twos'],['3','Threes'],['4','Fours'],['5','Fives'],['6','Sixes'],['ch','Choice'],['4k','Four of a kind'],['fh','Full house'],['ss','Small straight'],['ls','Large straight'],['y','Yacht']];
var G={id:'yacht',name:'Yacht',emoji:'🎲',tag:'Roll five dice, hold what you like and fill the score sheet.',
 opts:[{g:'Variant',k:'sheet',l:'Score sheet',v:[['full','Full (12 boxes)'],['short','Short (8 boxes)']],def:'full'},{g:'Variant',k:'rolls',l:'Rolls per turn',v:[[2,'2'],[3,'3'],[4,'4']],def:3},{g:'Settings',k:'bonus',l:'Upper bonus at',v:[[55,'55'],[63,'63'],[70,'70']],def:63},{g:'Settings',k:'ypts',l:'Yacht worth',v:[[50,'50'],[100,'100']],def:50}],
 key:function(s){return s.sheet+' r'+s.rolls+' b'+s.bonus+' y'+s.ypts},unit:'points',
 how:'<p>Each turn you may roll up to the number of rolls allowed. After a roll, tap dice to <b>hold</b> them, then roll the rest. When you are happy, tap a box on the score sheet to score this hand there. Every box can be used once, and the game ends when the sheet is full.</p><p>Upper boxes (Ones to Sixes) count the matching dice. If the upper total reaches the bonus line you earn <b>+35</b>. Choice = all dice. Four of a kind and Full house score all dice, small straight 15, large straight 30, Yacht (five of a kind) as set.</p>',start:start,act:act};
function boxes(){return ST.sheet==='full'?CATS:CATS.filter(function(c){return '123456'.indexOf(c[0])>=0&&c[0].length===1&&c[0]!=='6'||c[0]==='ch'||c[0]==='y'}).slice(0,0).concat([CATS[0],CATS[1],CATS[2],CATS[3],CATS[4],CATS[5],CATS[6],CATS[11]])}
function sc(c,d){var n=cnt6(d),sum=d.reduce(function(a,b){return a+b},0);if('123456'.indexOf(c)>=0&&c.length===1)return n[+c]*c;
  if(c==='ch')return sum;if(c==='4k')return n.some(function(x){return x>=4})?sum:0;if(c==='fh')return n.indexOf(3)>=0&&n.indexOf(2)>=0?sum:0;
  var s=n.map(function(x){return x?1:0}).join('');if(c==='ss')return /1111/.test(s)?15:0;if(c==='ls')return /11111/.test(s)?30:0;if(c==='y')return n.some(function(x){return x===5})?ST.ypts:0;return 0}
function start(){P={d:[1,1,1,1,1],h:[0,0,0,0,0],left:ST.rolls,rolled:false,sc:{}};render()}
function total(){var up=0,t=0;boxes().forEach(function(b){if(P.sc[b[0]]!=null){t+=P.sc[b[0]];if('123456'.indexOf(b[0])>=0&&b[0].length===1)up+=P.sc[b[0]]}});return {t:t,up:up,bonus:up>=ST.bonus?35:0}}
function render(){var T=total(),sz=Math.min(56,Math.floor((380-30)/5)-8),h='<div id="kmsg">'+(P.rolled?(P.left?'Tap dice to hold · '+P.left+' roll'+(P.left>1?'s':'')+' left':'Choose a box'):'Roll the dice')+'</div><div class="drow">';
  P.d.forEach(function(v,i){h+=die(P.rolled?v:0,sz,P.h[i]?'held':'','data-a="die" data-i="'+i+'"')});h+='</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:5px;width:100%;max-width:400px">';
  boxes().forEach(function(b){var done=P.sc[b[0]]!=null,pot=P.rolled&&!done?sc(b[0],P.d):null;h+='<div data-a="box" data-b="'+b[0]+'" style="display:flex;justify-content:space-between;padding:8px 10px;border-radius:8px;background:'+(done?'rgba(125,255,176,.18)':'rgba(255,255,255,.12)')+';font-weight:800;font-size:13px;cursor:'+(done?'default':'pointer')+'"><span>'+b[1]+'</span><b style="color:'+(done?'#7dffb0':pot?'#ffd75e':'#fff6')+'">'+(done?P.sc[b[0]]:pot!=null?pot:'–')+'</b></div>'});
  h+='</div>';K_set(h);K_hud([['Total',T.t+T.bonus],['Upper',T.up+'/'+ST.bonus],['Boxes left',boxes().length-Object.keys(P.sc).length]]);K_ctl([['roll','🎲','Roll'+(P.left<ST.rolls?' ('+P.left+')':''),!P.left,1]])}
function act(d){if(K.busy)return;if(d.a==='roll'&&P.left>0){var m=P.d.map(function(_,i){return !P.rolled||!P.h[i]});P.rolled=true;P.left--;tumble(P.d,m,render,render)}
  else if(d.a==='die'&&P.rolled&&P.left>0){var i=+d.i;P.h[i]=P.h[i]?0:1;render()}
  else if(d.a==='box'&&P.rolled){var b=d.b;if(P.sc[b]!=null)return;P.sc[b]=sc(b,P.d);P.rolled=false;P.left=ST.rolls;P.h=[0,0,0,0,0];render();if(Object.keys(P.sc).length===boxes().length){var T=total(),f=T.t+T.bonus;K_end('Sheet complete! 🎲','Final score '+f+(T.bonus?' (bonus +35)':''),true,f)}}}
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
var COLA=['1','2','3','4','5','6'],COLB=['ch','4k','fh','ss','ls','y'];
function colB(){return ST.sheet==='full'?COLB:['ch','y']}
function start(){P={d:[1,1,1,1,1],h:[0,0,0,0,0],left:ST.rolls,rolled:false,sc:{},id:(P&&P.id||0)+1,hold:0,last:null};render()}
function rowAt(it,id){var w=it[3],h=it[4],col=Math.floor(id/20),i=id%20,hd=h*.105,rh=(h-hd-h*.03)/7,cw=(w-w*.07)/2;return [it[1]+w*.025+col*(cw+w*.02),it[2]+hd+i*rh,cw,rh]}
function idOf(b){var a=COLA.indexOf(b);return a>=0?a:20+colB().indexOf(b)}
function render(){var v=tall(),W=v?400:900,T=total(),nm={},B=colB(),h='',hid='',it,end=Object.keys(P.sc).length===boxes().length;CATS.forEach(function(c){nm[c[0]]=c[1]});var b=B.map(function(x){return nm[x]});while(b.length<6)b.push('');b.push('Total');
  it=['s',0,v?.3:0,v?1:.52,v?1.1:.6,'Yacht',COLA.map(function(x){return nm[x]}).concat(['Bonus from '+ST.bonus]),b];
  var cell=function(id,t,c,at){var r=rowAt(it,id),q=.27;return '<div class="yb '+c+'" '+(at||'')+' style="left:'+r[0]*W+'px;top:'+r[1]*W+'px;width:'+r[2]*W+'px;height:'+r[3]*W+'px"><b style="width:'+r[2]*q*W+'px">'+t+'</b></div>'},open=P.rolled&&free();
  boxes().forEach(function(c){var k=c[0],done=P.sc[k]!=null,pot=open&&!done?sc(k,P.d):null,id=idOf(k);h+=cell(id,done?P.sc[k]:pot!=null?pot:'',done?'done'+(P.last===k?' fresh':''):pot!=null?pot?'can':'nil':'',!done&&open?'data-a="box" data-b="'+k+'" role="button" title="Score '+pot+' in '+c[1]+'"':'');if(done)hid+='<i data-prop="mark" data-t="w" data-by="p" data-k="'+P.id+'_'+k+'" data-at="'+id+'"></i>'});
  h+=cell(6,T.bonus?T.bonus:T.up?'<small>'+T.up+'</small>':'','sum')+cell(26,T.t+T.bonus,'sum');var sz=v?58:76;
  P.d.forEach(function(x,i){var X=v?.5+(i-2)*.176:.775+(i<3?i-1:i-3.5)*.124,Y=v?.13:.125+(i<3?0:.15);h+=put(W,X,Y,die(P.rolled?x:0,sz,P.h[i]?'held':'','data-a="die" data-i="'+i+'"'))});
  h+=put(W,v?.5:.77,v?1.46:.475,'<i class="ypen" data-prop="tool" data-kind="pencil" data-k="p" data-yaw=".14"></i>');
  P.msg=end?'The sheet is full':P.rolled?P.left?'Tap dice to hold them, or choose a box on the sheet':'Choose a box on the sheet':'Roll the five dice';
  K_set(scene(W,v?1.5:.6,[it,v?['t',0,.01,1,.245,0]:['t',.55,0,.45,.4,0]],h,hid));K_hud([['Total',T.t+T.bonus],['Upper',T.up+'/'+ST.bonus],['Boxes left',boxes().length-Object.keys(P.sc).length]]);K_ctl([['roll','',P.rolled?'Roll again ('+P.left+' left)':'Roll',!free()||!P.left||end,1]])}
function act(d){if(!free())return;if(d.a==='roll'&&P.left>0){var m=P.d.map(function(_,i){return !P.rolled||!P.h[i]});P.rolled=true;P.left--;P.last=null;toss(P.d,m,render)}
  else if(d.a==='die'&&P.rolled&&P.left>0){var i=+d.i;P.h[i]=P.h[i]?0:1;render()}
  else if(d.a==='box'&&P.rolled){var b=d.b;if(P.sc[b]!=null||!boxes().some(function(c){return c[0]===b}))return;P.sc[b]=sc(b,P.d);P.last=b;P.rolled=false;P.left=ST.rolls;P.h=[0,0,0,0,0];if(Object.keys(P.sc).length===boxes().length){var T=total(),f=T.t+T.bonus;K_end('The sheet is full','You scored '+f+(T.bonus?', with the bonus of 35':'')+'.',true,f,1700)}render()}}

K_run(G);
