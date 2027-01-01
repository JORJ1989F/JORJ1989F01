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
var NM=['','High die','One pair','Two pair','Three of a kind','Straight','Full house','Four of a kind','Five of a kind'];
var G={id:'pokerd',name:'Poker Dice',emoji:'🎯',tag:'Roll five dice, hold the best and beat the computer\'s poker hand.',
 opts:[{g:'Variant',k:'opp',l:'Opponents',v:[[1,'1'],[2,'2'],[3,'3']],def:1},{g:'Variant',k:'wild',l:'Ones',v:[[false,'Normal'],[true,'Wild']],def:false},{g:'Variant',k:'rounds',l:'Rounds',v:[[1,'1'],[3,'3'],[5,'5']],def:3},{g:'Settings',k:'rolls',l:'Rolls per hand',v:[[2,'2'],[3,'3'],[4,'4']],def:3}],
 key:function(s){return s.opp+'o '+(s.wild?'wild ':'')+s.rounds+'r '+s.rolls+'x'},unit:'points',
 how:'<p>Make the best poker hand with five dice. Roll them all, then tap dice to <b>hold</b> and roll the rest again, up to the roll limit. Tap <b>Stand</b> to finish early.</p><p>Ranking, high to low: five of a kind, four of a kind, full house, straight (1-5 or 2-6), three of a kind, two pair, one pair, high die. With <b>wild ones</b> a 1 counts as whatever helps most. Win the most rounds to win.</p>',start:start,act:act};
function rankOf(d,wild){if(!wild)return rank0(d);var w=d.filter(function(v){return v===1}).length,rest=d.filter(function(v){return v!==1}),best=null;
  (function rec(i,cur){if(i===w){var r=rank0(rest.concat(cur));if(!best||cmp(r,best)>0)best=r;return}for(var f=1;f<=6;f++)rec(i+1,cur.concat([f]))})(0,[]);return best}
function rank0(d){var n=cnt6(d),g=[];for(var f=6;f>=1;f--)if(n[f])g.push([n[f],f]);g.sort(function(a,b){return b[0]-a[0]||b[1]-a[1]});var cs=g.map(function(x){return x[0]}).join(''),fs=g.map(function(x){return x[1]}),r=1;
  var s=n.slice(1).map(function(x){return x?1:0}).join('');
  if(cs==='5')r=8;else if(cs==='41')r=7;else if(cs==='32')r=6;else if(s==='11111'||s==='011111'.slice(1)||s==='01111'+'1'&&false)r=5;else if(s==='111110'||s==='011111')r=5;else if(cs==='311')r=4;else if(cs==='221')r=3;else if(cs==='2111')r=2;return [r].concat(fs)}
function cmp(a,b){for(var i=0;i<Math.max(a.length,b.length);i++){var x=a[i]||0,y=b[i]||0;if(x!==y)return x-y}return 0}
function start(){var pl=[{n:'You',w:0,d:[0,0,0,0,0]}];for(var i=0;i<ST.opp;i++)pl.push({n:'CPU '+(i+1),w:0,d:[0,0,0,0,0]});P={pl:pl,r:1,h:[0,0,0,0,0],left:ST.rolls,rolled:false,rev:false,msg:'Roll the dice!'};render()}
function render(){var sz=Math.min(52,Math.floor((380-24)/5)-8),h='<div id="kmsg">'+P.msg+'</div>';
  P.pl.slice(1).forEach(function(p){h+='<div style="text-align:center;font-size:12px;font-weight:800">'+p.n+(P.rev?' — '+NM[rankOf(p.d,ST.wild)[0]]:'')+'<div class="drow" style="margin:2px">'+p.d.map(function(v){return P.rev?die(v,28,'sm'+(ST.wild&&v===1?' red':'')):'<div class="die sm hid" data-v="1" data-k="-1" style="--d:28px"></div>'}).join('')+'</div></div>'});
  h+='<div style="font-size:12px;font-weight:800;margin-top:8px">You'+(P.rolled?' — '+NM[rankOf(P.pl[0].d,ST.wild)[0]]:'')+'</div><div class="drow">';
  P.pl[0].d.forEach(function(v,i){h+=die(P.rolled?v:0,sz,(P.h[i]?'held ':'')+(ST.wild&&v===1&&P.rolled?'red':''),'data-a="die" data-i="'+i+'"')});h+='</div><div style="font-size:12px;opacity:.8">Rolls left: '+P.left+'</div>';
  K_set(h);K_hud([['Round',P.r+'/'+ST.rounds]].concat(P.pl.slice(0,3).map(function(p){return [(p.n==='You'?'Your':p.n)+' wins',p.w]})).slice(0,3));K_ctl(P.rev?[['next','▶️',P.r>=ST.rounds?'Finish':'Next round',0,1]]:[['roll','🎲','Roll',P.left<=0||K.busy,1],['stand','✋','Stand',!P.rolled||K.busy]])}
function doRoll(){var m=P.pl[0].d.map(function(_,i){return !P.rolled||!P.h[i]});P.rolled=true;P.left--;tumble(P.pl[0].d,m,render,function(){render();if(P.left<=0)later(500,stand)})}
function aiPlay(p){p.d=[1,1,1,1,1].map(function(){return 1+R(6)});for(var k=1;k<ST.rolls;k++){var r=rankOf(p.d,ST.wild);if(r[0]>=5)break;var n=cnt6(p.d),keepF=-1,bc=0;for(var f=6;f>=1;f--){var c=n[f]+(ST.wild&&f!==1?n[1]:0);if(f===1&&ST.wild)continue;if(c>bc){bc=c;keepF=f}}
    if(ST.wild&&bc===0)keepF=1;p.d=p.d.map(function(v){return v===keepF||(ST.wild&&v===1)?v:1+R(6)})}}
function stand(){if(P.rev)return;P.pl.slice(1).forEach(aiPlay);P.rev=true;var me=rankOf(P.pl[0].d,ST.wild),best=me,bi=[0];P.pl.slice(1).forEach(function(p,i){var r=rankOf(p.d,ST.wild),c=cmp(r,best);if(c>0){best=r;bi=[i+1]}else if(c===0)bi.push(i+1)});
  if(bi.length===1)P.pl[bi[0]].w++;P.msg=bi.length>1?'Tie — no point':(bi[0]===0?'You win the round! ':P.pl[bi[0]].n+' wins the round ')+'('+NM[best[0]]+')';render()}
function act(d){if(K.busy)return;if(d.a==='roll'&&P.left>0)doRoll();else if(d.a==='die'&&P.rolled&&P.left>0&&!P.rev){var i=+d.i;P.h[i]=P.h[i]?0:1;render()}else if(d.a==='stand'&&P.rolled)stand();
  else if(d.a==='next'){if(P.r>=ST.rounds){var mx=Math.max.apply(null,P.pl.map(function(p){return p.w})),w=P.pl[0].w===mx;K_end(w&&P.pl.filter(function(p){return p.w===mx}).length===1?'You win! 🎯':w?'Shared lead':'Computer wins','Rounds won: '+P.pl.map(function(p){return p.n+' '+p.w}).join(' · '),w,P.pl[0].w,500,true);return}P.r++;P.pl.forEach(function(p){p.d=[0,0,0,0,0]});P.h=[0,0,0,0,0];P.left=ST.rolls;P.rolled=false;P.rev=false;P.msg='Roll the dice!';render()}}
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
function start(){P={pl:players(function(){return {w:0,d:[0,0,0,0,0]}}),r:1,h:[0,0,0,0,0],left:ST.rolls,rolled:false,rev:false,hold:0,win:[],msg:'Roll the five dice'};render()}
function render(){var v=tall(),W=v?400:900,o=P.pl.length-1,me=P.pl[0],its=[],h='',hand=function(p){return NM[rankOf(p.d,ST.wild)[0]]},col=function(x){return ST.wild&&x===1?'red ':''},y0=v?o*.3+.02:.235,won=function(p){return p.w?' <small>'+p.w+(p.w===1?' round won':' rounds won')+'</small>':''};
  P.pl.slice(1).forEach(function(p,j){var x=v?.5:.5+(j-(o-1)/2)*.335,y=v?.06+j*.3:.045,w=v?.9:.315,hh=v?.2:.125,win=P.win.indexOf(j+1)>=0;its.push(['t',x-w/2,y,w,hh,3]);h+=put(W,x,y-(v?.03:.021),'<div class="dt'+(win?' gold':'')+'">'+p.n+(P.rev?', '+hand(p).toLowerCase():'')+won(p)+'</div>');if(P.rev)h+=row(W,x,y+hh/2,5,v?.155:.053,function(i){return die(p.d[i],v?46:42,col(p.d[i])+(win?'lit':''))})});
  its.push(v?['t',.02,y0+.07,.96,.27,0]:['t',.14,y0+.04,.72,.2,0]);h+=put(W,.5,y0+(v?.035:.018),'<div class="dt'+(P.win.indexOf(0)>=0?' gold':'')+'">You'+(P.rolled&&free()?', '+hand(me).toLowerCase():'')+won(me)+'</div>')+row(W,.5,y0+(v?.205:.14),5,v?.178:.13,function(i){return die(P.rolled?me.d[i]:0,v?58:78,col(P.rolled?me.d[i]:0)+(P.h[i]&&!P.rev?'held':P.rev&&P.win.indexOf(0)>=0?'lit':''),'data-a="die" data-i="'+i+'"')});
  K_set(scene(W,y0+(v?.36:.245),its,h));K_hud([['Round',P.r+'/'+ST.rounds],['Your wins',me.w],['Rolls left',P.rev?0:P.left]]);K_ctl(P.rev?[['next','',P.r>=ST.rounds?'Finish':'Next round',!free(),1]]:[['roll','',P.rolled?'Roll again':'Roll',P.left<=0||!free(),1],['stand','','Stand',!P.rolled||!free()]])}
function doRoll(){var m=P.pl[0].d.map(function(_,i){return !P.rolled||!P.h[i]});P.rolled=true;P.left--;P.msg='You roll';toss(P.pl[0].d,m,function(){if(P.left<=0){P.hold=1;P.msg='That was your last roll';render();later(700,stand)}else{P.msg='Tap dice to hold them, then roll again or stand';render()}})}
function stand(){if(P.rev)return;P.pl.slice(1).forEach(aiPlay);P.rev=true;var me=rankOf(P.pl[0].d,ST.wild),bs=me,bi=[0];P.pl.slice(1).forEach(function(p,i){var r=rankOf(p.d,ST.wild),c=cmp(r,bs);if(c>0){bs=r;bi=[i+1]}else if(c===0)bi.push(i+1)});
  if(bi.length===1)P.pl[bi[0]].w++;P.win=[];P.hold=1;P.msg='All the dice are on the table';render();later(900,function(){P.hold=0;P.win=bi;P.msg=bi.length>1?'A tie, nobody gets the round':does(P.pl[bi[0]],'win')+' the round with '+NM[bs[0]].toLowerCase();render()})}
function act(d){if(!free())return;if(d.a==='roll'&&P.left>0&&!P.rev)doRoll();else if(d.a==='die'&&P.rolled&&P.left>0&&!P.rev){var i=+d.i;P.h[i]=P.h[i]?0:1;render()}else if(d.a==='stand'&&P.rolled&&!P.rev)stand();
  else if(d.a==='next'&&P.rev){if(P.r>=ST.rounds){var l=lead('w'),w=l.indexOf(P.pl[0])>=0;K_end(w&&l.length===1?'You win!':w?'A tie for first place':l.length>1?'A tie without you':l[0].n+' wins','Rounds won: '+sums('w'),w,P.pl[0].w,300,true);render();return}P.r++;P.pl.forEach(function(p){p.d=[0,0,0,0,0]});P.h=[0,0,0,0,0];P.win=[];P.left=ST.rolls;P.rolled=false;P.rev=false;P.msg='Round '+P.r+', roll the five dice';render()}}

K_run(G);
