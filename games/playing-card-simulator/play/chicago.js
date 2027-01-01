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
var G={id:'chicago',name:'Chicago',emoji:'🌆',tag:'Roll the round number with two dice. Spend tokens to re-roll.',
 opts:[{g:'Variant',k:'span',l:'Rounds',v:[['full','2 to 12'],['half','2 to 7'],['high','7 to 12']],def:'full'},{g:'Variant',k:'rule',l:'A hit is',v:[['sum','Dice total'],['either','Total or a single die']],def:'sum'},{g:'Variant',k:'opp',l:'Opponents',v:[[1,'1'],[2,'2'],[3,'3']],def:1},{g:'Settings',k:'tok',l:'Re-roll tokens',v:[[0,'None'],[3,'3'],[6,'6']],def:3}],
 key:function(s){return s.span+' '+s.rule+' '+s.opp+'o t'+s.tok},unit:'points',
 how:'<p>Play one round for each number in the range. In every round all players roll two dice: if the dice total the <b>round number</b> you score that many points. In the single-die variant a die matching the round number (when it can be 1–6) also counts.</p><p>Missed? Spend a <b>re-roll token</b> to roll again (you have a limited supply). Highest score after the last round wins.</p>',start:start,act:act};
function nums(){return ST.span==='full'?[2,3,4,5,6,7,8,9,10,11,12]:ST.span==='half'?[2,3,4,5,6,7]:[7,8,9,10,11,12]}
function hit(d,n){var s=d[0]+d[1];return s===n||(ST.rule==='either'&&n<=6&&(d[0]===n||d[1]===n))}
function pts(d,n){return hit(d,n)?n:0}
function start(){var pl=[{n:'You',t:0,tok:ST.tok,d:[0,0],g:0}];for(var i=0;i<ST.opp;i++)pl.push({n:'CPU '+(i+1),t:0,tok:ST.tok,d:[0,0],g:0});P={pl:pl,i:0,stage:'roll',msg:'Round target: '+nums()[0]};render()}
function render(){var n=nums()[P.i],h='<div id="kmsg">'+P.msg+'</div><div style="font-size:15px;font-weight:800;margin:4px">Round '+(P.i+1)+'/'+nums().length+'</div><div style="font-size:60px;font-weight:900;color:#ffd75e;line-height:1">'+n+'</div><div class="drow">'+P.pl[0].d.map(function(v){return die(v,62,hit(P.pl[0].d,n)&&v?'held':'')}).join('')+'</div><div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center">';
  P.pl.forEach(function(p,i){h+='<div style="padding:6px 10px;border-radius:10px;background:rgba(255,255,255,.1);font-size:12px;font-weight:800;text-align:center">'+p.n+'<div style="font-size:20px;color:#ffd75e">'+p.t+'</div>'+(i&&P.stage==='done'?'<div>'+p.d.join('+')+'='+(p.d[0]+p.d[1])+'</div>':'')+(i===0?'<div>tokens '+p.tok+'</div>':'')+'</div>'});
  K_set(h+'</div>');K_hud([['Round',P.i+1],['Your score',P.pl[0].t],['Tokens',P.pl[0].tok]]);
  K_ctl(P.stage==='roll'?[['roll','🎲','Roll',K.busy,1]]:P.stage==='mine'?[['reroll','🔁','Re-roll ('+P.pl[0].tok+')',P.pl[0].tok<=0||K.busy||hit(P.pl[0].d,n)],['next','✅',hit(P.pl[0].d,n)?'Score & continue':'Keep roll',K.busy,1]]:[['go','▶️',P.i+1>=nums().length?'Finish':'Next round',0,1]])}
function act(d){if(K.busy)return;var n=nums()[P.i];
  if(d.a==='roll'){tumble(P.pl[0].d,true,render,function(){P.stage='mine';P.msg=hit(P.pl[0].d,n)?'HIT! '+n+' points':'Missed — re-roll or keep';render()})}
  else if(d.a==='reroll'&&P.pl[0].tok>0){P.pl[0].tok--;tumble(P.pl[0].d,true,render,function(){P.msg=hit(P.pl[0].d,n)?'HIT! '+n+' points':'Missed again';render()})}
  else if(d.a==='next'){P.pl[0].t+=pts(P.pl[0].d,n);P.pl.slice(1).forEach(function(p){p.d=[1+R(6),1+R(6)];if(!hit(p.d,n)&&p.tok>0&&Math.random()<.8){p.tok--;p.d=[1+R(6),1+R(6)]}p.t+=pts(p.d,n)});P.stage='done';P.msg='Round complete';render()}
  else if(d.a==='go'){P.i++;if(P.i>=nums().length){var mx=Math.max.apply(null,P.pl.map(function(p){return p.t})),w=P.pl[0].t===mx&&P.pl.filter(function(p){return p.t===mx}).length===1;K_end(w?'You win! 🌆':P.pl[0].t===mx?'Tied for first':'Game over','Totals: '+P.pl.map(function(p){return p.n+' '+p.t}).join(' · '),w,P.pl[0].t,300,true);return}P.pl.forEach(function(p){p.d=[0,0]});P.stage='roll';P.msg='Round target: '+nums()[P.i];render()}}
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
function start(){P={pl:players(function(){return {t:0,tok:ST.tok,d:[0,0]}}),i:0,stage:'roll',hold:0,msg:'Roll a total of '+nums()[0]};render()}
function render(){var v=tall(),W=v?400:900,N=nums(),n=N[P.i],me=P.pl[0],m=N.reduce(function(a,b){return a+b},0),b=rails(W,v?.86:.245,m,m<30?5:10,P.pl.map(function(p){return {n:p.n,s:p.t}}),-1),done=P.stage==='done',ok=me.d[0]&&hit(me.d,n),h=b.h;
  h+=row(W,v?.5:.49,v?.46:.108,2,v?.34:.15,function(i){return die(me.d[i],v?92:94,ok?'lit':'')})+put(W,v?.2:.115,v?.11:.072,big(n,'total to roll'));
  for(var j=0;j<me.tok;j++)h+=put(W,(v?.5:.033)+j*(v?.082:.033),v?.14:.188,chip('tk'+j,1,'tokc',{set:'u'}));if(ST.tok)h+=v?put(W,.5+(Math.max(1,ST.tok)-1)*.041,.05,'<div class="dt small">Re-rolls</div>'):put(W,.054,.158,'<div class="dt small">Re-rolls</div>');
  P.pl.slice(1).forEach(function(p,j){var k=P.pl.length-1,x=v?.5+(j-(k-1)/2)*.32:.865,y=v?.765:.108+(j-(k-1)/2)*.066;h+=v?put(W,x,y,'<div class="op"><span>'+p.n+'</span></div>')+put(W,x-.045,y+.01,done?die(p.d[0],28,'sm'):'')+put(W,x+.045,y+.01,done?die(p.d[1],28,'sm'):''):put(W,x-.068,y,'<div class="op">'+p.n+'</div>')+(done?put(W,x+.02,y,die(p.d[0],40,hit(p.d,n)?'lit':''))+put(W,x+.078,y,die(p.d[1],40,hit(p.d,n)?'lit':'')):'')});
  K_set(scene(W,b.end,(v?[['t',.06,.23,.88,.44,0],['t',.02,.7,.96,.13,3]]:[['t',.27,0,.44,.215,0],['t',.735,0,.265,.215,3]]).concat([b.it]),h,b.hid));K_hud([['Round',P.i+1+'/'+N.length],['You',me.t],['Re-rolls',me.tok]]);var w=!free();
  K_ctl(P.stage==='roll'?[['roll','','Roll',w,1]]:P.stage==='mine'?[['reroll','','Roll again ('+me.tok+' left)',me.tok<=0||w||ok],['next','',ok?'Score '+n:'Keep it',w,1]]:[['go','',P.i+1>=N.length?'Finish':'Next round',w,1]])}
function act(d){if(!free())return;var n=nums()[P.i],me=P.pl[0];
  if(d.a==='roll'&&P.stage==='roll'||d.a==='reroll'&&P.stage==='mine'&&me.tok>0&&!hit(me.d,n)){var again=d.a==='reroll';if(again)me.tok--;P.stage='rolling';P.msg='You roll for '+n;toss(me.d,true,function(){P.stage='mine';P.msg=hit(me.d,n)?'You have '+n+', that scores '+n:'You rolled '+(me.d[0]+me.d[1])+(me.tok?', roll again or keep it':', not '+n);render()})}
  else if(d.a==='next'&&P.stage==='mine'){var x=pts(me.d,n);me.t+=x;var hits=[];P.pl.slice(1).forEach(function(p){p.d=[1+R(6),1+R(6)];if(!hit(p.d,n)&&p.tok>0&&Math.random()<.8){p.tok--;p.d=[1+R(6),1+R(6)]}p.t+=pts(p.d,n);if(hit(p.d,n))hits.push(p.n)});P.stage='done';P.hold=1;P.msg=(x?'You score '+x:'You score nothing')+', '+(hits.length?hits.join(' and ')+(hits.length>1?' score':' scores')+' too':'nobody else scores');if(!x&&hits.length)P.msg='You score nothing, '+hits.join(' and ')+(hits.length>1?' score ':' scores ')+n;render();later(800,function(){P.hold=0;render()})}
  else if(d.a==='go'&&P.stage==='done'){if(P.i+1>=nums().length){var l=lead('t'),w=l.length===1&&l[0]===me;K_end(w?'You win!':l.length>1?'A tie for first place':l[0].n+' wins',sums('t'),w,me.t,300,true);render();return}P.i++;P.pl.forEach(function(p){p.d=[0,0]});P.stage='roll';P.msg='Roll a total of '+nums()[P.i];render()}}

K_run(G);
