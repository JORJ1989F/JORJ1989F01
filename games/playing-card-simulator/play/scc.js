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
var G={id:'scc',name:'Ship, Captain & Crew',emoji:'🚢',tag:'Roll a 6, 5 and 4 in order, then score your cargo.',
 opts:[{g:'Variant',k:'opp',l:'Opponents',v:[[1,'1'],[2,'2'],[3,'3']],def:2},{g:'Variant',k:'rounds',l:'Rounds',v:[[3,'3'],[5,'5'],[7,'7']],def:5},{g:'Settings',k:'rolls',l:'Rolls per turn',v:[[3,'3'],[4,'4'],[5,'5']],def:3},{g:'Settings',k:'ai',l:'Computer keeps cargo of',v:[[7,'7+ (easy)'],[9,'9+'],[10,'10+ (greedy)']],def:9}],
 key:function(s){return s.opp+'o '+s.rounds+'r '+s.rolls+'x a'+s.ai},unit:'points',
 how:'<p>Each turn you get a few rolls of five dice. You need a <b>6 (ship)</b>, then a <b>5 (captain)</b>, then a <b>4 (crew)</b> — in that order — and each is locked once found. Only when all three are locked do the other two dice count as your <b>cargo</b>.</p><p>With rolls left you may re-roll the cargo to improve it, or press <b>Keep cargo</b> to stop. No ship, captain and crew means 0 points. After all rounds the highest total wins (max cargo is 12).</p>',start:start,act:act};
function start(){var pl=[{n:'You',t:0}];for(var i=0;i<ST.opp;i++)pl.push({n:'CPU '+(i+1),t:0});P={pl:pl,cur:0,r:1};turn()}
function turn(){P.d=[0,0,0,0,0];P.L=[0,0,0,0,0];P.roles=0;P.left=ST.rolls;P.msg=P.cur===0?'Your turn — roll!':P.pl[P.cur].n+' is rolling…';render();if(P.cur!==0)later(700,aiStep)}
function cargo(){return P.d.reduce(function(a,v,i){return a+(P.L[i]?0:v)},0)}
function render(){var sz=Math.min(54,Math.floor((380-24)/5)-8),names=['Ship','Captain','Crew'],h='<div id="kmsg">'+P.msg+'</div><div class="drow">';
  P.d.forEach(function(v,i){var lab=P.L[i]?names[P.L[i]-1]:(P.roles===3?'Cargo':'');h+='<div style="text-align:center">'+die(v,sz,P.L[i]?'held':'','')+'<div style="font-size:10px;font-weight:800;margin-top:6px;height:12px;opacity:.8">'+lab+'</div></div>'});
  h+='</div><div style="font-weight:800">'+(P.roles===3?'Cargo: '+cargo():P.roles?'Locked: '+names.slice(0,P.roles).join(' · '):'Find the Ship (6) first')+'</div><div style="margin-top:10px;font-size:12px;opacity:.8">Rolls left: '+P.left+'</div>';
  K_set(h);K_hud(P.pl.map(function(p,i){return [p.n+(P.cur===i?' ▸':''),p.t]}).slice(0,3).concat(P.pl.length<3?[['Round',P.r+'/'+ST.rounds]]:[]));var me=P.cur===0&&!K.busy;
  K_ctl([['roll','🎲','Roll',!me||P.left<=0,1],['keep','✅','Keep cargo',!me||P.roles<3]])}
function doRoll(){var m=P.d.map(function(_,i){return !P.L[i]});P.left--;tumble(P.d,m,render,function(){var need=[6,5,4];while(P.roles<3){var i=P.d.findIndex(function(v,k){return !P.L[k]&&v===need[P.roles]});if(i<0)break;P.L[i]=++P.roles}
  render();if(P.left<=0)later(700,finish);else if(P.cur!==0)later(700,aiStep)})}
function aiStep(){if(P.roles===3&&(cargo()>=ST.ai||P.left<=0)){finish();return}if(P.left<=0){finish();return}doRoll()}
function finish(){var p=P.pl[P.cur],pts=P.roles===3?cargo():0;p.t+=pts;P.msg=p.n+' scored '+pts;render();P.cur++;if(P.cur>=P.pl.length){P.cur=0;P.r++;if(P.r>ST.rounds){later(900,over);return}}later(1000,turn)}
function over(){var best=Math.max.apply(null,P.pl.map(function(p){return p.t})),w=P.pl[0].t===best;K_end(w?(P.pl.filter(function(p){return p.t===best}).length>1?'Tied for the lead!':'You win! 🚢'):'Not this time','Totals: '+P.pl.map(function(p){return p.n+' '+p.t}).join(' · '),w,P.pl[0].t,800,true)}
function act(d){if(K.busy||P.cur!==0)return;if(d.a==='roll'&&P.left>0)doRoll();else if(d.a==='keep'&&P.roles===3)finish()}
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
function start(){P={pl:players(function(){return {t:0}}),cur:0,r:1};turn()}
function turn(){P.d=[0,0,0,0,0];P.L=[0,0,0,0,0];P.roles=0;P.left=ST.rolls;P.hold=P.cur?1:0;P.msg=P.cur===0?'Your turn, roll for a 6':P.pl[P.cur].n+' is next';render();if(P.cur!==0)later(500,aiStep)}
function render(){var v=tall(),W=v?400:900,b=rails(W,v?.93:.29,ST.rounds*12,ST.rounds*12>60?10:5,P.pl.map(function(p){return {n:p.n,s:p.t}}),P.cur),h=b.h;
  var fr=P.L.filter(function(x){return !x}).length,at=0;P.d.forEach(function(x,i){var L=P.L[i],k=L?0:at++-(fr-1)/2;h+=L?(v?put(W,.5+(L-2)*.275,.15,die(x,62,'sm','data-lift=".013" data-in=".4"')):put(W,.2+(L-2)*.126,.13,die(x,68,'sm','data-lift=".013" data-in=".4"'))):v?put(W,.5+k*.172,.55,die(x,58,P.roles===3?'lit':'')):put(W,.72+k*.096,.154,die(x,66,P.roles===3?'lit':''))});
  var say=P.roles===3?'Cargo <b>'+cargo()+'</b>':'Needs '+['a 6, the ship','a 5, the captain','a 4, the crew'][P.roles];h+=put(W,v?.5:.72,v?.82:.02,'<div class="dt">'+say+'</div>');
  K_set(scene(W,b.end,(v?[['g',.06,0,.88,.34,3,1,1,['Ship 6','Captain 5','Crew 4']],['t',.02,.39,.96,.33,0]]:[['g',0,.046,.405,.215,3,1,1,['Ship 6','Captain 5','Crew 4']],['t',.44,.046,.56,.215,0]]).concat([b.it]),h,b.hid));K_hud([['Round',P.r+'/'+ST.rounds],['Rolls left',P.left],['Cargo',P.roles===3?cargo():'none']]);var me=P.cur===0&&free();
  K_ctl([['roll','','Roll',!me||P.left<=0,1],['keep','','Keep cargo'+(P.roles===3?' of '+cargo():''),!me||P.roles<3]])}
function doRoll(){var m=P.d.map(function(_,i){return !P.L[i]}),who=P.pl[P.cur];P.left--;P.msg=does(who,'roll');toss(P.d,m,function(){var need=[6,5,4],got=[];while(P.roles<3){var i=P.d.findIndex(function(v,k){return !P.L[k]&&v===need[P.roles]});if(i<0)break;P.L[i]=++P.roles;got.push(['the ship','the captain','the crew'][P.roles-1])}
  P.msg=(got.length?does(who,'have','has')+' '+got.join(' and '):P.roles===3?'The cargo is '+cargo():'No '+need[P.roles]+' this time')+(P.roles===3&&got.length?', cargo '+cargo():'')+(P.cur||!P.left?'':P.roles===3?', keep it or roll again':', roll for a '+need[P.roles]);if(P.left<=0||P.cur)P.hold=1;render();if(P.left<=0)later(1000,finish);else if(P.cur!==0)later(950,aiStep)})}
function finish(){var p=P.pl[P.cur],pts=P.roles===3?cargo():0;p.t+=pts;P.hold=1;P.msg=pts?does(p,'score')+' '+pts:does(p,'score')+' nothing without ship, captain and crew';render();later(1350,function(){P.cur++;if(P.cur>=P.pl.length){P.cur=0;P.r++;if(P.r>ST.rounds){over();return}}turn()})}
function over(){var l=lead('t'),w=l.indexOf(P.pl[0])>=0;P.r=ST.rounds;K_end(w?l.length>1?'A tie for first place':'You win!':l[0].n+' wins',sums('t'),w,P.pl[0].t,700,true);render()}
function act(d){if(!free()||P.cur!==0)return;if(d.a==='roll'&&P.left>0)doRoll();else if(d.a==='keep'&&P.roles===3)finish()}

K_run(G);
