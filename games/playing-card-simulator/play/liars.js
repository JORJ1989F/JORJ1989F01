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
var G={id:'liars',name:"Liar's Dice",emoji:'🥃',tag:'Bid on the hidden dice on the table, or call the bluff.',
 opts:[{g:'Variant',k:'opp',l:'Opponents',v:[[1,'1'],[2,'2'],[3,'3']],def:2},{g:'Variant',k:'dice',l:'Dice each',v:[[3,'3'],[4,'4'],[5,'5'],[6,'6']],def:5},{g:'Variant',k:'wild',l:'Ones are',v:[[true,'Wild'],[false,'Normal']],def:true},{g:'Settings',k:'ai',l:'Opponents bluff',v:[[.08,'Rarely'],[.2,'Sometimes'],[.35,'Often']],def:.2}],
 key:function(s){return s.opp+'o '+s.dice+'d '+(s.wild?'wild':'norm')+' a'+s.ai},unit:'points',
 how:'<p>Everyone secretly rolls their dice. Take turns making a bid about <b>all</b> dice on the table: "at least N dice showing F". Each bid must raise the quantity, or keep it and raise the face. Think the previous bid is too high? Call <b>Challenge</b>!</p><p>All dice are revealed. If the bid was true the challenger loses a die, otherwise the bidder does. With <b>wild ones</b>, ones count as any face (unless you bid on ones). Last player with dice wins.</p>',start:start,act:act};
function start(){var pl=[{n:'You',d:[]}];for(var i=0;i<ST.opp;i++)pl.push({n:'CPU '+(i+1),d:[]});pl.forEach(function(p){p.k=ST.dice});P={pl:pl,cur:0,bid:null,bq:1,bf:2,rev:false,msg:'',log:[]};round()}
function alive(){return P.pl.filter(function(p){return p.k>0})}
function round(){P.pl.forEach(function(p){p.d=[];for(var i=0;i<p.k;i++)p.d.push(1+R(6))});P.bid=null;P.rev=false;P.bq=1;P.bf=2;var a=alive();if(P.pl[P.cur].k<=0||a.indexOf(P.pl[P.cur])<0)P.cur=P.pl.indexOf(a[0]);P.log=[];P.msg=P.cur===0?'You open the bidding':P.pl[P.cur].n+' opens';render();if(P.cur!==0)later(900,aiTurn)}
function total(){return P.pl.reduce(function(a,p){return a+p.k},0)}
function countF(f){var c=0;P.pl.forEach(function(p){p.d.forEach(function(v){if(v===f||(ST.wild&&v===1&&f!==1))c++})});return c}
function validBid(q,f){if(!P.bid)return q>=1&&q<=total();return q>P.bid.q&&q<=total()||(q===P.bid.q&&f>P.bid.f)}
function render(){var h='<div id="kmsg">'+P.msg+'</div><div style="display:flex;gap:14px;margin:4px 0;flex-wrap:wrap;justify-content:center">';
  P.pl.forEach(function(p,i){h+='<div style="text-align:center;opacity:'+(p.k?1:.35)+';font-weight:800;font-size:12px">'+p.n+(P.cur===i&&!P.rev?' ▸':'')+'<div class="drow" style="margin:2px">'+(p.k?p.d.map(function(v){return i===0||P.rev?die(v,i===0?42:30,'sm'+(ST.wild&&v===1?' red':'')):'<div class="die sm hid" data-v="1" data-k="-1" style="--d:30px"></div>'}).join(''):'—')+'</div></div>'});
  h+='</div><div style="font-size:12px;opacity:.8;min-height:34px;text-align:center;padding:0 10px">'+P.log.slice(-3).join(' · ')+'</div>';
  if(!P.rev&&P.cur===0){h+='<div style="display:flex;gap:18px;align-items:center;margin-top:8px"><div style="text-align:center"><small>Quantity</small><div style="display:flex;gap:6px;align-items:center"><button class="stp" data-a="q" data-v="-1">−</button><b style="font-size:26px;width:34px">'+P.bq+'</b><button class="stp" data-a="q" data-v="1">+</button></div></div><div style="text-align:center"><small>Face</small><div style="display:flex;gap:6px;align-items:center"><button class="stp" data-a="f" data-v="-1">−</button>'+die(P.bf,40,'sm')+'<button class="stp" data-a="f" data-v="1">+</button></div></div></div>'}
  K_set(h+'<style>.stp{width:40px;height:40px;border:0;border-radius:10px;background:rgba(255,255,255,.2);color:#fff;font:900 22px Arial;cursor:pointer}</style>');
  K_hud([['Total dice',total()],['Your dice',P.pl[0].k],['Bid',P.bid?P.bid.q+' × '+P.bid.f:'—']]);var me=P.cur===0&&!P.rev&&!K.busy;
  K_ctl(P.rev?[['next','▶️','Next round',0,1]]:[['bid','🗣️','Bid '+P.bq+'×'+P.bf,!me||!validBid(P.bq,P.bf),1],['chal','🫵','Challenge',!me||!P.bid]])}
function doBid(who,q,f){P.bid={q:q,f:f,by:who};P.log.push(P.pl[who].n+': '+q+'×'+f);P.cur=(who+1)%P.pl.length;while(P.pl[P.cur].k<=0)P.cur=(P.cur+1)%P.pl.length;P.msg=P.cur===0?'Your move — raise or challenge':P.pl[P.cur].n+' thinks…';
  if(P.cur===0){var n=nextMin();P.bq=n[0];P.bf=n[1]}render();if(P.cur!==0)later(900,aiTurn)}
function nextMin(){var b=P.bid;if(!b)return [1,2];return b.f<6?[b.q,b.f+1]:[b.q+1,2]}
function challenge(who){var b=P.bid,c=countF(b.f),bidderWins=c>=b.q,loser=bidderWins?who:b.by;P.rev=true;P.pl[loser].k--;P.msg=(P.pl[who].n+' challenged! There are '+c+' × '+b.f+' (bid '+b.q+'). '+P.pl[loser].n+' lose'+(loser===0?'':'s')+' a die.');P.cur=loser;render();
  var a=alive();if(a.length===1){var w=a[0]===P.pl[0];K_end(w?'You win! 🥃':a[0].n+' wins','Dice left: '+P.pl.map(function(p){return p.n+' '+p.k}).join(' · '),w,w?P.pl[0].k:null,900);return}
  if(P.pl[0].k<=0){K_end('You are out','Better luck next time.',false,null,900)}}
function aiTurn(){var me=P.cur,p=P.pl[me],b=P.bid,other=total()-p.k,mine=function(f){return p.d.filter(function(v){return v===f||(ST.wild&&v===1&&f!==1)}).length},pr=function(f){return ST.wild&&f!==1?1/3:1/6};
  if(b){var exp=mine(b.f)+other*pr(b.f);if(b.q>exp+0.9&&Math.random()>ST.ai*.5||b.q>total()*.9){if(b.by!==me){challenge(me);return}}}
  var best=2,bc=-1;for(var f=2;f<=6;f++){var m=mine(f);if(m>bc){bc=m;best=f}}
  var q=b?b.q:Math.max(1,Math.round(bc+other*pr(best)-.4)),f2=best;
  if(b){var opts=[];for(var qq=b.q;qq<=Math.min(total(),b.q+2);qq++)for(var ff=1;ff<=6;ff++)if(validBid(qq,ff))opts.push([qq,ff,mine(ff)+other*pr(ff)-qq]);
    if(!opts.length){challenge(me);return}opts.sort(function(x,y){return y[2]-x[2]});var pick=Math.random()<ST.ai?opts[Math.min(opts.length-1,R(3))]:opts[0];if(pick[2]<-1.6&&Math.random()<.85){challenge(me);return}q=pick[0];f2=pick[1]}
  else if(Math.random()<ST.ai)q++;doBid(me,q,f2)}
function act(d){if(d.a==='q'){var v=P.bq+ +d.v;P.bq=Math.max(1,Math.min(total(),v));render()}
  else if(d.a==='f'){var f=P.bf+ +d.v;P.bf=Math.max(1,Math.min(6,f));render()}
  else if(d.a==='bid'&&validBid(P.bq,P.bf))doBid(0,P.bq,P.bf);
  else if(d.a==='chal'&&P.bid)challenge(0);
  else if(d.a==='next'){if(K.over)return;P.cur=P.cur;round()}}
/* ---- on the 3D table: everyone shakes a leather cup, and the cups are lifted when somebody calls the bluff ---- */
var NM=['You','Robo','Pixel','Turbo'],WORD=['','one','two','three','four','five','six'];
function start(){var pl=[];for(var i=0;i<=ST.opp;i++)pl.push({n:NM[i],d:[],k:ST.dice});P={pl:pl,cur:0,bid:null,bq:1,bf:2,rev:false,peek:false,shake:0,msg:'',log:[]};round()}
function round(){P.pl.forEach(function(p){p.d=[];for(var i=0;i<p.k;i++)p.d.push(1+R(6))});P.bid=null;P.rev=false;P.bq=1;P.bf=2;var a=alive();if(P.pl[P.cur].k<=0||a.indexOf(P.pl[P.cur])<0)P.cur=P.pl.indexOf(a[0]);P.log=[];P.shake++;P.peek=false;P.msg='Everyone shakes their dice';render();later(1350,function(){P.peek=true;P.msg=P.cur===0?'You open the bidding':P.pl[P.cur].n+' opens the bidding';render();if(P.cur!==0)later(1100,aiTurn)})}
function bids(b){return b.q+' × '+b.f}
function cup(k,x,y,d,up,yaw){return '<i class="cup" data-prop="cup" data-k="'+k+'" data-up="'+(up?1:0)+'" data-shake="'+P.shake+'" data-yaw="'+yaw+'" style="left:'+(x-d/2)+'px;top:'+(y-d/2)+'px;width:'+d+'px;height:'+d+'px"></i>'}
function hit(v){return P.rev&&P.bid&&(v===P.bid.f||ST.wild&&v===1&&P.bid.f!==1)}
function render(){var tall=innerHeight>innerWidth,W=tall?400:900,H=tall?610:446,n=P.pl.length-1,h='',cw=tall?(n>2?92:100):n>2?106:122,cy=tall?128:88,my=tall?356:346,me=P.pl[0];
  for(var i=1;i<=n;i++){var p=P.pl[i],x=W*(i-.5)/n,g=x>W/2+9?-1:1,off=n>2?86:106;if(p.k||P.rev&&p.d.length){h+=P.rev?cup('c'+i,tall?x:x+g*off,tall?44:cy-4,cw,1,tall?(g<0?Math.PI:0):g<0?Math.PI-.3:.3):cup('c'+i,x,cy,cw,0,i*.7);
      if(P.rev)h+='<div class="ld lc" style="left:'+(tall?x:x-g*(n>2?54:46))+'px;top:'+cy+'px;width:'+(tall?108:126)+'px">'+p.d.map(function(v){return die(v,tall?31:36,'sm'+(hit(v)?' held':ST.wild&&v===1?' red':''))}).join('')+'</div>'}
    h+='<div class="ls'+(P.cur===i&&!P.rev?' now':'')+(p.k?'':' off')+'" style="left:'+(P.rev&&!tall?x-g*(n>2?54:46):x)+'px;top:'+(cy+cw/2+(tall?72:70))+'px"><span>'+p.n+'<b>'+(p.k||'out')+'</b></span></div>'}
  h+='<div class="lbid" style="top:'+(tall?250:218)+'px">'+(P.bid?'<span>'+P.pl[P.bid.by].n+(P.bid.by?' bids':' bid')+'</span><b>'+P.bid.q+' ×</b>'+die(P.bid.f,tall?40:44,'sm'):'<span>'+(P.peek?'No bid yet':'')+'</span>')+'</div>';
  if(me.k||P.rev){h+=P.peek?cup('c0',tall?66:130,tall?my+112:my,cw,1,Math.PI+.25):cup('c0',W/2,my,cw,0,.3);if(P.peek)h+='<div class="drow ld" style="left:'+W/2+'px;top:'+my+'px">'+me.d.map(function(v){return die(v,tall?46:48,'sm'+(hit(v)?' held':ST.wild&&v===1?' red':''))}).join('')+'</div>'}
  if(P.peek||!me.k)h+='<div class="ls'+(P.cur===0&&!P.rev?' now':'')+(me.k?'':' off')+'" style="left:'+W/2+'px;top:'+(my+(tall?88:86))+'px"><span>You<b>'+(me.k||'out')+'</b></span></div>';
  if(!P.rev&&P.peek&&P.cur===0)h+='<div class="lpick" style="left:'+(tall?258:W-132)+'px;top:'+(tall?my+124:my-4)+'px"><div><small>How many</small><p><button data-a="q" data-v="-1" title="Fewer">−</button><b>'+P.bq+'</b><button data-a="q" data-v="1" title="More">+</button></p></div><div><small>Which face</small><p><button data-a="f" data-v="-1" title="Lower face">−</button><b>'+P.bf+'</b><button data-a="f" data-v="1" title="Higher face">+</button></p></div></div>';
  K_set('<div id="kmsg">'+P.msg+'</div><div class="lring" style="width:'+W+'px;height:'+H+'px">'+h+'</div>');
  K_hud([['All dice',total()],['Your dice',me.k],['Bid',P.bid?bids(P.bid):'-']]);var go=P.cur===0&&!P.rev&&!K.busy&&P.peek;
  K_ctl(P.rev?[['next','','Next round',0,1]]:[['bid','','Bid '+P.bq+' × '+P.bf,!go||!validBid(P.bq,P.bf),1],['chal','','Challenge',!go||!P.bid]])}
function doBid(who,q,f){P.bid={q:q,f:f,by:who};P.cur=(who+1)%P.pl.length;while(P.pl[P.cur].k<=0)P.cur=(P.cur+1)%P.pl.length;P.msg=P.pl[who].n+(who?' bids ':' bid ')+bids(P.bid)+(P.cur===0?'. Raise it or challenge':'. '+P.pl[P.cur].n+' thinks');
  if(P.cur===0){var n=nextMin();P.bq=n[0];P.bf=n[1]}render();if(P.cur!==0)later(1150,aiTurn)}
function challenge(who){var b=P.bid,c=countF(b.f),won=c>=b.q,loser=won?who:b.by;P.rev=true;P.pl[loser].k--;P.msg=(who?P.pl[who].n+' challenges ':'You challenge ')+(b.by?P.pl[b.by].n:'you')+'. There '+(c===1?'is 1':'are '+c)+', so '+(loser?P.pl[loser].n+' loses':'you lose')+' a die';P.cur=loser;render();
  var a=alive();if(a.length===1){var w=a[0]===P.pl[0];K_end(w?'You win!':a[0].n+' wins','Dice left: '+P.pl.map(function(p){return p.n+' '+p.k}).join(', '),w,w?P.pl[0].k:null,2800);return}
  if(P.pl[0].k<=0)K_end('You are out','Better luck next time.',false,null,2800)}
function act(d){if(!P.peek)return;var go=P.cur===0&&!P.rev;if(d.a==='q'&&go){P.bq=Math.max(1,Math.min(total(),P.bq+ +d.v));render()}
  else if(d.a==='f'&&go){P.bf=Math.max(1,Math.min(6,P.bf+ +d.v));render()}
  else if(d.a==='bid'&&go&&validBid(P.bq,P.bf))doBid(0,P.bq,P.bf);
  else if(d.a==='chal'&&go&&P.bid)challenge(0);
  else if(d.a==='next'&&P.rev&&!K.over)round()}

K_run(G);
