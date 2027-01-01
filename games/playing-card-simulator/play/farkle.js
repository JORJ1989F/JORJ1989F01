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
var G={id:'farkle',name:'Farkle',emoji:'🎰',tag:'Push your luck with six dice. Bank your points before you Farkle.',
 opts:[{g:'Variant',k:'tgt',l:'Race to',v:[[3000,'3000'],[5000,'5000'],[10000,'10000']],def:5000},{g:'Variant',k:'rule',l:'Scoring',v:[['std','Full (straights, pairs)'],['simple','Simple (1s, 5s, triples)']],def:'std'},{g:'Variant',k:'opp',l:'Opponents',v:[[1,'1'],[2,'2']],def:1},{g:'Settings',k:'min',l:'Opening score to bank',v:[[0,'None'],[300,'300'],[500,'500']],def:0},{g:'Settings',k:'ai',l:'Computer style',v:[[350,'Careful'],[550,'Balanced'],[800,'Bold']],def:550}],
 key:function(s){return s.tgt+' '+s.rule+' '+s.opp+'o m'+s.min+' a'+s.ai},unit:'turns',low:true,
 how:'<p>Roll six dice. Select the scoring dice you want to keep, then either <b>Roll</b> the rest again to add more, or <b>Bank</b> your turn points. If a roll has no scoring dice you <b>Farkle</b> and lose the turn\'s points. Score all six dice for <b>hot dice</b> and roll all six again.</p><p>Scores: 1 = 100, 5 = 50, three of a kind = face×100 (1s = 1000), four = 1000, five = 2000, six = 3000. Full rules add a straight (1500) and three pairs (1500). First to the target wins.</p>',start:start,act:act};
function score(d){var n=cnt6(d),s=0,len=d.length;if(ST.rule==='std'&&len===6){if(n.slice(1).every(function(x){return x===1}))return 1500;if(n.slice(1).filter(function(x){return x===2}).length===3)return 1500}
  for(var f=1;f<=6;f++){var c=n[f],base=f===1?1000:f*100;if(c>=3){s+=ST.rule==='std'?(c===3?base:c===4?1000:c===5?2000:3000):base*(c-2)}else{if(f===1)s+=c*100;if(f===5)s+=c*50}}return s}
function contrib(d){var s=score(d);return d.map(function(_,i){var r=d.slice();r.splice(i,1);return score(r)<s})}
function hasScore(d){return score(d)>0}
function start(){var pl=[{n:'You',t:0}];for(var i=0;i<ST.opp;i++)pl.push({n:'CPU '+(i+1),t:0});P={pl:pl,cur:0,d:[],sel:[],rem:6,turn:0,stage:'roll',turns:1,msg:'Your turn — roll!'};render()}
function render(){var me=P.cur===0,sz=Math.min(54,Math.floor((380-24)/6)-6),h='<div id="kmsg">'+P.msg+'</div><div style="font-weight:900;font-size:22px;color:#ffd75e">Turn points: '+P.turn+(P.stage==='pick'&&P.sel.length&&score(P.sel.map(function(i){return P.d[i]}))?' <small style="color:#7dffb0">+'+score(P.sel.map(function(i){return P.d[i]}))+'</small>':'')+'</div><div class="drow">';
  P.d.forEach(function(v,i){h+=die(v,sz,P.sel.indexOf(i)>=0?'held':P.stage==='pick'&&me?'':'dim','data-a="die" data-i="'+i+'"')});h+='</div>';
  K_set(h);K_hud(P.pl.map(function(p,i){return [p.n+(P.cur===i?' ▸':''),p.t]}).concat(P.pl.length<3?[['Target',ST.tgt]]:[]));
  var sc2=P.stage==='pick'?score(P.sel.map(function(i){return P.d[i]})):0,ok=me&&P.stage==='pick'&&P.sel.length&&valid();
  K_ctl([['roll','🎲',P.stage==='pick'?'Keep & roll':'Roll',!me||K.busy||P.stage==='wait'||(P.stage==='pick'&&!ok),1],['bank','🏦','Bank',!me||K.busy||P.stage==='wait'||!(P.stage==='pick'?ok:P.turn>0)||false]])}
function valid(){var d=P.sel.map(function(i){return P.d[i]});if(!d.length||score(d)<=0)return false;return contrib(d).every(Boolean)}
function farkle(){P.stage='wait';P.msg=(P.cur===0?'FARKLE! ':'CPU farkled! ')+'No scoring dice.';P.turn=0;render();later(1100,nextP)}
function nextP(){P.cur=(P.cur+1)%P.pl.length;P.turn=0;P.rem=6;P.d=[];P.sel=[];P.stage='roll';P.msg=P.cur===0?'Your turn':P.pl[P.cur].n+' is rolling…';if(P.cur===0)P.turns++;render();if(P.cur!==0)later(700,aiRoll)}
function doRoll(){P.d=new Array(Math.max(1,P.rem)).fill(1);P.sel=[];P.stage='roll';tumble(P.d,true,render,function(){if(!hasScore(P.d))return farkle();P.stage='pick';P.msg=P.cur===0?'Tap the dice to keep':'';render();if(P.cur!==0)later(700,aiPick)})}
function keep(){var d=P.sel.map(function(i){return P.d[i]});P.turn+=score(d);P.rem-=d.length;if(P.rem===0){P.rem=6;P.msg='HOT DICE! Roll all six again'}}
function bank(){var p=P.pl[P.cur];if(p.t===0&&P.turn<ST.min&&P.cur===0){toast('Need '+ST.min+' to open');return false}p.t+=P.turn;P.msg=p.n+' banked '+P.turn;if(p.t>=ST.tgt){render();K_end(P.cur===0?'You win! 🎉':p.n+' wins','Final: '+P.pl.map(function(x){return x.n+' '+x.t}).join(' · '),P.cur===0,P.cur===0?P.turns:null);return true}P.stage='wait';render();later(900,nextP);return true}
function aiRoll(){doRoll()}
function aiPick(){var c=contrib(P.d),sel=[];c.forEach(function(x,i){if(x)sel.push(i)});P.sel=sel;P.msg=P.pl[P.cur].n+' keeps '+sel.length;render();later(800,function(){var d=sel.map(function(i){return P.d[i]}),pts=P.turn+score(d),rem=P.rem-d.length,p=P.pl[P.cur];
  var want=rem===0?false:(p.t+pts>=ST.tgt)||(pts>=ST.ai&&rem<=4)||(pts>=ST.ai*1.6)||(p.t===0&&ST.min&&pts<ST.min?false:rem<=2&&pts>=250);if(p.t===0&&pts<ST.min)want=false;
  keep();if(want){bank()}else{P.msg=p.n+' rolls again';doRoll()}})}
function act(d){if(K.busy||P.cur!==0||P.stage==='wait')return;
  if(d.a==='die'&&P.stage==='pick'){var i=+d.i,k=P.sel.indexOf(i);if(k>=0)P.sel.splice(k,1);else P.sel.push(i);render()}
  else if(d.a==='roll'){if(P.stage==='pick'){if(!valid())return;keep();P.msg=P.rem===6&&P.turn&&false?'':P.msg}doRoll()}
  else if(d.a==='bank'){if(P.stage==='pick'){if(!valid())return;keep()}if(P.turn<=0)return;bank()}}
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
function start(){P={pl:players(function(){return {t:0}}),cur:0,d:[],sel:[],kept:[],rem:6,turn:0,stage:'roll',turns:1,hold:0,msg:'Your turn, roll all six dice'};render()}
function selPts(){return P.stage==='pick'?score(P.sel.map(function(i){return P.d[i]})):0}
function render(){var v=tall(),W=v?400:900,me=P.cur===0,b=rails(W,v?.8:.275,ST.tgt,ST.tgt===10000?2000:ST.tgt===5000?1000:500,P.pl.map(function(p,i){return {n:p.n,s:p.t,add:P.cur===i?P.turn+selPts():0}}),P.cur),sz=v?66:70,n=P.d.length,ok=me&&P.stage==='pick'&&P.sel.length&&valid(),h=b.h;
  P.d.forEach(function(x,i){var c=P.sel.indexOf(i)>=0?'held':P.stage==='pick'&&!me?'dim':'',X=v?.5+(i%3-1)*.28:.35+(i-(n-1)/2)*.0995,Y=v?(n>3?.245+Math.floor(i/3)*.19:.34):.152;h+=put(W,X,Y,die(x,sz,c,'data-a="die" data-i="'+i+'"'))});
  P.kept.forEach(function(x,i){h+=v?put(W,.5+(i-(P.kept.length-1)/2)*.145,.665,die(x,44,'')):put(W,.867+(i%3-1)*.073,P.kept.length>3?.112+Math.floor(i/3)*.08:.152,die(x,42,''))});
  h+=put(W,v?.5:.35,v?.055:.018,'<div class="dt">This turn <b>'+P.turn+'</b>'+(selPts()?'<i>+'+selPts()+'</i>':'')+'</div>')+put(W,v?.5:.867,v?.566:.018,'<div class="dt small">Kept</div>');
  K_set(scene(W,b.end,(v?[['t',.02,.11,.96,.43,0],['t',.02,.59,.96,.15,3]]:[['t',0,.045,.7,.215,0],['t',.735,.045,.265,.215,3]]).concat([b.it]),h,b.hid));K_hud([['Turn',P.turns],['You',P.pl[0].t],['Target',ST.tgt]]);
  K_ctl([['roll','',P.stage==='pick'?'Keep and roll':'Roll',!me||!free()||P.stage==='wait'||(P.stage==='pick'&&!ok),1],['bank','','Bank'+(P.turn+selPts()&&me&&ok?' '+(P.turn+selPts()):''),!me||!free()||P.stage==='wait'||!(P.stage==='pick'?ok:P.turn>0)]])}
function farkle(){P.stage='wait';P.msg=P.cur?P.pl[P.cur].n+' has no scoring dice and loses the turn':'No scoring dice, the points of this turn are gone';P.turn=0;P.hold=1;render();later(1700,nextP)}
function nextP(){P.cur=(P.cur+1)%P.pl.length;P.turn=0;P.rem=6;P.d=[];P.sel=[];P.kept=[];P.stage='roll';P.msg=P.cur===0?'Your turn, roll all six dice':P.pl[P.cur].n+' is next';if(P.cur===0){P.turns++;P.hold=0}render();if(P.cur!==0)later(500,aiRoll)}
function doRoll(){if(P.rem===6)P.kept=[];P.d=new Array(Math.max(1,P.rem)).fill(1);P.sel=[];P.stage='roll';P.msg=does(P.pl[P.cur],'roll')+' '+P.rem+(P.rem===1?' die':' dice');toss(P.d,true,function(){if(!hasScore(P.d))return farkle();P.stage='pick';if(P.cur===0)P.msg='Choose the dice you keep';render();if(P.cur!==0){P.hold=1;later(300,aiPick)}})}
function keep(){var d=P.sel.map(function(i){return P.d[i]}),s=P.sel;P.turn+=score(d);P.kept=P.kept.concat(d);P.rem-=d.length;P.d=P.d.filter(function(x,i){return s.indexOf(i)<0});P.sel=[];if(P.rem===0){P.rem=6;P.msg='Hot dice, all six roll again'}}
function bank(){var p=P.pl[P.cur];if(p.t===0&&P.turn<ST.min&&P.cur===0){toast('You need '+ST.min+' points to open');P.stage='roll';P.msg='You need '+ST.min+' points to open, roll again';render();return false}var x=P.turn;p.t+=x;P.turn=0;P.msg=does(p,'bank')+' '+x;P.stage='wait';P.hold=1;if(p.t>=ST.tgt){K_end(P.cur===0?'You win!':p.n+' wins',sums('t'),P.cur===0,P.cur===0?P.turns:null,1400);render();return true}render();later(1300,nextP);return true}
function aiPick(){var c=contrib(P.d),sel=[];c.forEach(function(x,i){if(x)sel.push(i)});P.sel=sel;var d=sel.map(function(i){return P.d[i]});P.msg=P.pl[P.cur].n+' keeps '+score(d)+' points';render();later(1100,function(){var pts=P.turn+score(d),rem=P.rem-d.length,p=P.pl[P.cur];
  var want=rem===0?false:(p.t+pts>=ST.tgt)||(pts>=ST.ai&&rem<=4)||(pts>=ST.ai*1.6)||(p.t===0&&ST.min&&pts<ST.min?false:rem<=2&&pts>=250);if(p.t===0&&pts<ST.min)want=false;keep();if(want)bank();else doRoll()})}
function act(d){if(!free()||P.cur!==0||P.stage==='wait')return;
  if(d.a==='die'&&P.stage==='pick'){var i=+d.i,k=P.sel.indexOf(i);if(k>=0)P.sel.splice(k,1);else P.sel.push(i);P.msg=!P.sel.length?'Choose the dice you keep':valid()?'Keep these and roll again, or bank':'Not all of these dice score';render()}
  else if(d.a==='roll'){if(P.stage==='pick'){if(!valid())return;keep()}doRoll()}
  else if(d.a==='bank'){if(P.stage==='pick'){if(!valid())return;keep()}if(P.turn<=0)return;bank()}}

K_run(G);
