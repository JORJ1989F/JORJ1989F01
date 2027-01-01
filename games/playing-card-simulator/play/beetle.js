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
var G={id:'beetle',name:'Beetle',emoji:'🪲',tag:'Roll the right numbers to build your beetle before the others.',
 opts:[{g:'Variant',k:'dice',l:'Dice',v:[[1,'One die'],[2,'Two dice']],def:1},{g:'Variant',k:'opp',l:'Opponents',v:[[1,'1'],[2,'2'],[3,'3']],def:1},{g:'Variant',k:'order',l:'Building order',v:[['strict','Body → head → rest'],['free','Body first, then anything']],def:'strict'},{g:'Settings',k:'legs',l:'Legs',v:[[4,'4'],[6,'6']],def:6}],
 key:function(s){return s.dice+'d '+s.opp+'o '+s.order+' l'+s.legs},unit:'turns',low:true,
 how:'<p>Be the first to build a complete beetle. Each roll adds a part: <b>1</b> body, <b>2</b> head (needs the body), <b>3</b> a leg (needs the body), <b>4</b> an eye and <b>5</b> an antenna (both need the head), <b>6</b> the tail (needs the body). A beetle has 1 body, 1 head, a set of legs, 2 eyes, 2 antennae and 1 tail.</p><p>In the strict order variant, legs, tail, eyes and antennae all need the head too. Two dice can add two parts a turn. Fewer turns is better.</p>',start:start,act:act};
function need(b,n){return b.body+b.head+b.legs+b.eyes+b.ant+b.tail}
function start(){var pl=[{n:'You'}];for(var i=0;i<ST.opp;i++)pl.push({n:'CPU '+(i+1)});pl.forEach(function(p){p.b={body:0,head:0,legs:0,eyes:0,ant:0,tail:0}});P={pl:pl,cur:0,d:[0,0].slice(0,ST.dice),turns:1,msg:'Your turn — roll!'};render()}
function done(b){return b.body&&b.head&&b.legs>=ST.legs&&b.eyes>=2&&b.ant>=2&&b.tail}
function add(b,v){var s=ST.order==='strict';if(v===1&&!b.body){b.body=1;return 'body'}if(!b.body)return null;
  if(v===2&&!b.head){b.head=1;return 'head'}
  if(v===3&&b.legs<ST.legs&&(!s||b.head)){b.legs++;return 'leg'}
  if(v===4&&b.head&&b.eyes<2){b.eyes++;return 'eye'}
  if(v===5&&b.head&&b.ant<2){b.ant++;return 'antenna'}
  if(v===6&&!b.tail&&(!s||b.head)){b.tail=1;return 'tail'}return null}
function bug(b,me){var on=function(k,n){return (+b[k]||0)>n?1:.13},L='',i,s,y,n=ST.legs,r=Math.ceil(n/2);for(i=0;i<n;i++){s=i%2?1:-1;y=r>1?52+(i>>1)*(46/(r-1)):74;var d=(y-74)*.5;L+='<path opacity="'+on('legs',i)+'" d="M60 '+y+'L'+(60+s*36)+' '+(y+d-7)+'L'+(60+s*50)+' '+(y+d*2+9)+'"/>'}
  for(i=0;i<2;i++){s=i?1:-1;L+='<path opacity="'+on('ant',i)+'" d="M'+(60+s*6)+' 18Q'+(60+s*8)+' 4 '+(60+s*25)+' 3"/>'}
  return '<svg class="bug" viewBox="0 0 120 142"><defs><radialGradient id="bgs" cx=".36" cy=".26" r=".9"><stop offset="0" stop-color="#ffb45e"/><stop offset=".5" stop-color="#c2421c"/><stop offset="1" stop-color="#5b1408"/></radialGradient><radialGradient id="bgh" cx=".4" cy=".3" r=".8"><stop offset="0" stop-color="#8a5f45"/><stop offset="1" stop-color="#2b1710"/></radialGradient></defs><g fill="none" stroke="#f3ead6" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">'+L+'</g><path opacity="'+on('tail',0)+'" d="M50 110L60 139L70 110Z" fill="#2b1710" stroke="#f3ead6" stroke-width="2"/><g opacity="'+on('body',0)+'"><ellipse cx="60" cy="76" rx="30" ry="41" fill="url(#bgs)"/><path d="M60 37V116" stroke="#35100a" stroke-width="2.4"/><g fill="#35100a"><circle cx="45" cy="62" r="5"/><circle cx="75" cy="62" r="5"/><circle cx="43" cy="84" r="6"/><circle cx="77" cy="84" r="6"/><circle cx="50" cy="102" r="4"/><circle cx="70" cy="102" r="4"/></g><path d="M41 56Q46 44 56 41" stroke="#ffe9cf" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"/></g><g opacity="'+on('head',0)+'"><path d="M41 38Q41 15 60 15T79 38Q60 47 41 38Z" fill="url(#bgh)" stroke="#f3ead6" stroke-width="1.6"/></g>'+[0,1].map(function(i){return '<circle opacity="'+on('eyes',i)+'" cx="'+(i?70:50)+'" cy="27" r="5" fill="#fff8e6" stroke="#35100a" stroke-width="2"/>'}).join('')+'</svg>'}
function render(){var h='<div id="kmsg">'+P.msg+'</div><div class="drow">'+P.d.map(function(v){return die(v,52,'')}).join('')+'</div><div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center">';
  P.pl.forEach(function(p,i){h+='<div style="text-align:center;background:rgba(255,255,255,.08);border-radius:12px;padding:8px 12px;font-size:20px;line-height:1.4;min-width:120px;'+(P.cur===i?'outline:2px solid #ffd75e':'')+'"><div style="font-size:12px;font-weight:800">'+p.n+'</div>'+bug(p.b)+'</div>'});
  K_set(h+'</div>');K_hud([['Turn',P.turns],['Players',P.pl.length],['Dice',ST.dice]]);K_ctl([['roll','🎲','Roll',P.cur!==0||K.busy,1]])}
function roll(){var who=P.pl[P.cur];tumble(P.d,true,render,function(){var got=[];P.d.forEach(function(v){var g=add(who.b,v);if(g)got.push(g)});P.msg=who.n+' rolled '+P.d.join(' & ')+(got.length?' → '+got.join(', '):' → nothing');render();
  if(done(who.b)){K_end(P.cur===0?'Beetle complete! 🪲':who.n+' finished first',P.cur===0?'Built in '+P.turns+' turns.':'They built theirs first.',P.cur===0,P.cur===0?P.turns:null,900);return}
  later(1000,function(){P.cur=(P.cur+1)%P.pl.length;if(P.cur===0)P.turns++;P.msg=P.cur===0?'Your turn — roll!':P.pl[P.cur].n+' rolls…';render();if(P.cur!==0)later(500,roll)})})}
function act(d){if(K.busy||P.cur!==0)return;if(d.a==='roll')roll()}
/* ---- on the 3D table: enamel beetles that grow part by part on paper cards ---- */
var NM=['You','Robo','Pixel','Turbo'],KEYS=['body','head','legs','eyes','ant','tail'],LAB=['Body','Head','Leg','Eye','Antenna','Tail'],ART={body:'the body',head:'the head',leg:'a leg',eye:'an eye',antenna:'an antenna',tail:'the tail'};
function start(){var pl=[];for(var i=0;i<=ST.opp;i++)pl.push({n:NM[i],b:{body:0,head:0,legs:0,eyes:0,ant:0,tail:0}});P={pl:pl,cur:0,d:[0,0].slice(0,ST.dice),turns:1,hold:0,got:[],msg:'Your turn, roll'};render()}
function full(i){return [1,1,ST.legs,2,2,1][i]}
function parts(b){return KEYS.reduce(function(a,x){return a+b[x]},0)}
function render(){var v=innerHeight>innerWidth,n=P.pl.length,cols=v?2:n,rows=Math.ceil(n/cols),BW=cols+(cols+1)*.07,W=v?400:n*290,k=W/BW,T=7+ST.legs,h='',b=P.pl[P.cur].b,a=b;
  P.pl.forEach(function(p,i){var r=Math.floor(i/cols),m=Math.min(cols,n-r*cols);h+='<div class="cl bc'+(P.cur===i&&!K.over?' now':'')+'" style="left:'+((BW/2+(i%cols-(m-1)/2)*1.07)*k-k/2)+'px;top:'+(.07+r*1.31)*k+'px;width:'+k+'px;height:'+k*1.24+'px"><span>'+p.n+'<b>'+parts(p.b)+'/'+T+'</b></span></div>'});
  var key=LAB.map(function(t,i){var c=a[KEYS[i]],can=!!add(Object.assign({},a),i+1),hit=P.got.indexOf(i+1)>=0;return '<div class="bk" data-ink="rgba(8,20,12,.34)" data-shape="pips'+(i+1)+'" data-f="21" data-t="'+t+'" data-sub="'+c+'/'+full(i)+'" data-col="'+(can||hit?'#fffaf0':'rgba(255,250,240,.5)')+'"'+(hit?' data-hi="1"':'')+'></div>'}).join('');
  K_set('<div id="kmsg">'+P.msg+'</div><div class="bgame btl'+(n>3?' four':'')+'"><div class="bd" data-prop="board" data-k="beetle" data-spec=\''+JSON.stringify({n:n,cols:cols,rows:rows,legs:ST.legs})+'\' style="width:'+W+'px;height:'+Math.round((rows*1.24+(rows+1)*.07)*k)+'px;cursor:default">'+h+'</div><div class="bkw"><div class="drow">'+P.d.map(function(x){return die(x,62,'')}).join('')+'</div><div class="bkey">'+key+'</div></div></div><div hidden>'+P.pl.map(function(p,i){return '<i data-prop="bug" data-k="'+i+'" data-v="'+KEYS.map(function(x){return p.b[x]}).join(',')+'" data-won="'+(p.won||0)+'"></i>'}).join('')+'</div>');
  K_hud([['Turn',P.turns],['Your parts',parts(P.pl[0].b)+'/'+T],['Players',n]]);K_ctl([['roll','','Roll',P.cur!==0||P.hold||K.busy||K.over,1]])}
function roll(){if(K.over||P.hold)return;var who=P.pl[P.cur],me=P.cur===0;P.hold=1;P.got=[];P.msg=me?'You roll':who.n+' rolls';tumble(P.d,true,render,function(){render();later(760,function(){var got=[];P.d.forEach(function(v){var g=add(who.b,v);if(g){got.push(ART[g]);P.got.push(v)}});P.msg=(me?'You':who.n)+' rolled '+P.d.join(' and ')+(got.length?': '+got.join(' and '):', nothing fits');
  if(done(who.b)){who.won=1;K_end(me?'You win!':who.n+' wins',me?'Your beetle is complete after '+P.turns+(P.turns===1?' turn.':' turns.'):who.n+' has a complete beetle first.',me,me?P.turns:null,2500);render();return}
  render();later(1000,function(){P.cur=(P.cur+1)%P.pl.length;if(P.cur===0)P.turns++;P.got=[];P.hold=0;P.msg=P.cur===0?'Your turn, roll':P.pl[P.cur].n+' is next';render();if(P.cur!==0)later(420,roll)})})})}
function act(d){if(K.busy||P.cur!==0||P.hold||K.over)return;if(d.a==='roll')roll()}

K_run(G);
