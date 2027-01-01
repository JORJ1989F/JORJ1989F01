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
var G={id:'fifteens',name:'Fifteens',emoji:'🎯',tag:'Hold and re-roll dice to make groups that add up to 15.',
 opts:[{g:'Variant',k:'n',l:'Dice',v:[[5,'5'],[6,'6']],def:5},{g:'Variant',k:'tg',l:'Group total',v:[[10,'10'],[15,'15'],[18,'18']],def:15},{g:'Variant',k:'pairs',l:'Pair bonus',v:[[0,'None'],[1,'+1 per pair'],[2,'+2 per pair']],def:1},{g:'Settings',k:'rounds',l:'Rounds',v:[[5,'5'],[8,'8'],[12,'12']],def:8},{g:'Settings',k:'rolls',l:'Rolls per round',v:[[2,'2'],[3,'3'],[4,'4']],def:3},{g:'Settings',k:'goal',l:'Goal difficulty',v:[[0.7,'Easy'],[0.85,'Standard'],[1,'Hard']],def:0.85}],
 key:function(s){return s.n+'d t'+s.tg+' p'+s.pairs+' '+s.rounds+'r '+s.rolls+'k g'+s.goal},unit:'points',
 how:'<p>Each round you roll all the dice, then <b>hold</b> any you like and re-roll the rest, up to your roll limit. Then bank the round. You score <b>2 points for every different group of dice</b> that adds up exactly to the group total, plus the pair bonus for matching dice.</p><p>Reach the goal total (shown in the header; it scales with your dice, roll limit and bonuses) to win. Held dice are shown with a glow — the preview shows what you would bank right now.</p>',start:start,act:act};
var T={5:{10:[[6.8,7.6,8.5],[8.3,10.8,12.3],[11.8,13,15.3]],15:[[3.8,6.1,6.6],[6,7.7,10.4],[7.8,10,10.9]],18:[[2,3,3.7],[4.2,5.5,7.3],[6.1,7.5,10]]},6:{10:[[12,13.6,15.8],[15.2,16.9,20],[19.3,20.5,25.2]],15:[[9.5,10.5,12.8],[11.4,14,15.2],[15,17.7,18.7]],18:[[5.6,6.5,8],[8,9.5,11],[11,13,15]]}};
function goalTot(){return Math.max(4,Math.round(T[ST.n][ST.tg][ST.pairs][ST.rolls-2]*ST.goal*ST.rounds))}
function score(d){var n=d.length,c=0;for(var m=1;m<(1<<n);m++){var s=0;for(var i=0;i<n;i++)if(m&(1<<i))s+=d[i];if(s===ST.tg)c++}var p=0;if(ST.pairs){var k=cnt6(d);for(var v=1;v<=6;v++)p+=k[v]*(k[v]-1)/2}return {g:c,p:p,t:c*2+p*ST.pairs}}
function start(){P={r:1,tot:0,d:new Array(ST.n).fill(0),h:new Array(ST.n).fill(false),k:0,msg:'Round 1 — roll!'};render()}
function render(){var sz=Math.min(56,Math.floor((380-24)/3)-8),s=P.k?score(P.d):{g:0,p:0,t:0},h='<div id="kmsg">'+P.msg+'</div><div class="drow" style="max-width:300px;flex-wrap:wrap">';
  P.d.forEach(function(v,i){h+=die(v,sz,P.h[i]?'held':'','data-a="d" data-i="'+i+'"')});h+='</div><div style="font-size:14px;font-weight:800;margin-top:6px">Now worth <span style="color:#ffd75e;font-size:22px">'+s.t+'</span> ('+s.g+' group'+(s.g===1?'':'s')+(ST.pairs?', '+s.p+' pair'+(s.p===1?'':'s'):'')+')</div>';
  K_set(h);K_hud([['Round',P.r+'/'+ST.rounds],['Total',P.tot+'/'+goalTot()],['Rolls left',ST.rolls-P.k]]);K_ctl([['roll','🎲',P.k?'Re-roll':'Roll',K.busy||P.k>=ST.rolls||(P.k>0&&P.h.every(Boolean)),1],['bank','🏦','Bank',!P.k||K.busy]])}
function act(d){if(K.busy||K.over)return;
  if(d.a==='roll'&&P.k<ST.rolls){var m=P.h.map(function(x){return !x});if(!P.k)m=true;P.k++;tumble(P.d,m,render,function(){P.msg=P.k>=ST.rolls?'No rolls left — bank it':'Hold dice, then re-roll or bank';render()})}
  else if(d.a==='d'&&P.k&&P.k<ST.rolls){var i=+d.i;P.h[i]=!P.h[i];render()}
  else if(d.a==='bank'&&P.k){var s=score(P.d);P.tot+=s.t;toast('+'+s.t);if(P.r>=ST.rounds){var w=P.tot>=goalTot();K_end(w?'Goal reached! 🎯':'Short of the goal','Total '+P.tot+' / goal '+goalTot(),w,P.tot,300,true);P.d=new Array(ST.n).fill(0);render();return}P.r++;P.d=new Array(ST.n).fill(0);P.h=new Array(ST.n).fill(false);P.k=0;P.msg='Round '+P.r+' — roll!';render()}}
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
function start(){P={r:1,tot:0,d:new Array(ST.n).fill(0),h:new Array(ST.n).fill(false),k:0,hold:0,msg:'Round 1, roll all the dice'};render()}
function render(){var v=tall(),W=v?400:900,g=goalTot(),s=P.k&&!K.busy&&!P.hold?score(P.d):{g:0,p:0,t:0},b=rails(W,v?1.04:.345,Math.max(g,1),g>60?10:g>25?5:2,[{n:'You',s:Math.min(P.tot,g*1.01),add:s.t}],-1),n=ST.n,h=b.h.replace(/<b>[^<]*<\/b>/,'<b>'+P.tot+'</b>');
  P.d.forEach(function(x,i){var X=v?.5+(i%3-(n===5&&i>2?.5:1))*.29:.5+(i-(n-1)/2)*(n>5?.152:.17),Y=v?.3+Math.floor(i/3)*.29:.108;h+=put(W,X,Y,die(x,v?84:92,P.h[i]?'held':'','data-a="d" data-i="'+i+'"'))});
  h+=put(W,.5,v?.84:.28,'<div class="dt">'+(P.k?'Worth <b>'+s.t+'</b> now: '+s.g+(s.g===1?' group':' groups')+' of '+ST.tg+(ST.pairs?' and '+s.p+(s.p===1?' pair':' pairs'):''):'Groups that add up to '+ST.tg+' score 2 each')+'</div>');
  K_set(scene(W,b.end,[v?['t',.02,.1,.96,.63,0]:['t',0,0,1,.215,0],b.it],h,b.hid));K_hud([['Round',P.r+'/'+ST.rounds],['Total',P.tot+'/'+g],['Rolls left',ST.rolls-P.k]]);K_ctl([['roll','',P.k?'Roll again':'Roll',!free()||P.k>=ST.rolls||(P.k>0&&P.h.every(Boolean)),1],['bank','','Bank'+(P.k&&free()?' '+s.t:''),!P.k||!free()]])}
function act(d){if(!free())return;
  if(d.a==='roll'&&P.k<ST.rolls){var m=P.h.map(function(x){return !x});if(!P.k)m=true;P.k++;P.msg='You roll';toss(P.d,m,function(){P.msg=P.k>=ST.rolls?'No rolls left, bank the points':'Hold dice and roll again, or bank';render()})}
  else if(d.a==='d'&&P.k&&P.k<ST.rolls){var i=+d.i;P.h[i]=!P.h[i];render()}
  else if(d.a==='bank'&&P.k){var s=score(P.d);P.tot+=s.t;P.hold=1;if(P.r>=ST.rounds){var w=P.tot>=goalTot();K_end(w?'You win!':'Short of the goal','You have '+P.tot+', the goal was '+goalTot()+'.',w,P.tot,1300,true);P.msg='The last '+s.t+' points are in';P.k=0;P.h=new Array(ST.n).fill(false);render();return}P.k=0;P.h=new Array(ST.n).fill(false);P.msg='You bank '+s.t;render();later(900,function(){P.r++;P.d=new Array(ST.n).fill(0);P.hold=0;P.msg='Round '+P.r+', roll all the dice';render()})}}

K_run(G);
