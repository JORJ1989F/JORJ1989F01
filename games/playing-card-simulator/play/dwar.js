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
var G={id:'dwar',name:'Dice War',emoji:'⚔️',tag:'Command your army: attack with 1-3 dice, defend against the horde.',
 opts:[{g:'Variant',k:'army',l:'Army size',v:[[15,'15'],[30,'30'],[50,'50']],def:30},{g:'Variant',k:'roles',l:'Who attacks',v:[['alt','Take turns'],['you','You always attack']],def:'alt'},{g:'Variant',k:'def',l:'Defender dice',v:[[2,'Up to 2'],[3,'Up to 3']],def:2},{g:'Settings',k:'tie',l:'Ties',v:[['def','Defender wins'],['both','Both lose one']],def:'def'}],
 key:function(s){return s.army+' '+s.roles+' d'+s.def+' '+s.tie},unit:'points',
 how:'<p>Two armies fight dice battles. The <b>attacker</b> rolls 1 to 3 dice (never more than their army minus one) and the <b>defender</b> rolls up to the defender dice limit. Sort both sets high to low and compare pairs: the higher die wins and the loser loses one soldier. Ties go to the defender (or cost both, in that variant).</p><p>More dice means more chances, but a bigger risk of being outnumbered. Destroy the enemy army to win. You attack on your turns and defend automatically when the computer attacks.</p>',start:start,act:act};
function start(){P={me:ST.army,ai:ST.army,att:0,r:1,msg:'Choose how many dice to attack with',a:[],b:[]};render()}
function render(){var attacker=P.att===0?'You':'CPU',h='<div id="kmsg">'+P.msg+'</div><div style="display:flex;gap:30px;margin:6px"><div style="text-align:center"><div style="font-size:12px;font-weight:800">You'+(P.att===0?' attack':' defend')+'</div><div style="font-size:34px;font-weight:900;color:#7dffb0">'+P.me+'</div></div><div style="text-align:center"><div style="font-size:12px;font-weight:800">CPU'+(P.att===1?' attack':' defend')+'</div><div style="font-size:34px;font-weight:900;color:#ff8a8a">'+P.ai+'</div></div></div>';
  h+='<div class="drow">'+P.a.map(function(v,i){return die(v,44,'sm'+(P.res&&P.res[i]===1?' held':''))}).join('')+'</div><div style="font-size:11px;opacity:.7">'+(P.att===0?'Your dice':'CPU attack dice')+'</div><div class="drow">'+P.b.map(function(v,i){return die(v,44,'red sm'+(P.res&&P.res[i]===2?' held':''))}).join('')+'</div><div style="font-size:11px;opacity:.7">'+(P.att===0?'CPU defence':'Your defence')+'</div>';
  K_set(h);K_hud([['Round',P.r],['Your army',P.me],['Enemy army',P.ai]]);var can=P.att===0&&!K.busy&&P.stage!=='wait',m=Math.min(3,P.me-1);K_ctl([['a1','1️⃣','Attack 1',!can||m<1],['a2','2️⃣','Attack 2',!can||m<2],['a3','3️⃣','Attack 3',!can||m<3]])}
function battle(na,nd){P.stage='wait';var A=new Array(na).fill(1),D=new Array(nd).fill(1);P.a=A;P.b=D;P.res=null;var n=0;var e=K.ep;K.busy=true;var iv=setInterval(function(){if(e!==K.ep){clearInterval(iv);return}for(var i=0;i<na;i++)A[i]=1+R(6);for(i=0;i<nd;i++)D[i]=1+R(6);render();if(++n>=5){clearInterval(iv);K.busy=false;resolve(A,D)}},70)}
function resolve(A,D){var a=A.slice().sort(function(x,y){return y-x}),d=D.slice().sort(function(x,y){return y-x}),la=0,ld=0,res=[];P.a=a;P.b=d;for(var i=0;i<Math.min(a.length,d.length);i++){if(a[i]>d[i]){ld++;res.push(1)}else if(a[i]<d[i]){la++;res.push(2)}else{if(ST.tie==='def')la++;else{la++;ld++}res.push(2)}}
  P.res=res;if(P.att===0){P.me-=la;P.ai-=ld}else{P.ai-=la;P.me-=ld}P.msg=(P.att===0?'You':'CPU')+' attack: attacker −'+la+', defender −'+ld;render();
  if(P.me<=0||P.ai<=0){var w=P.ai<=0&&P.me>0;K_end(w?'Victory! ⚔️':'Defeat','Armies: you '+Math.max(0,P.me)+' · CPU '+Math.max(0,P.ai),w,w?P.me:null,900);return}
  later(1400,function(){P.r++;P.att=ST.roles==='you'?0:1-P.att;P.a=[];P.b=[];P.res=null;P.stage='';if(P.att===1){P.msg='CPU attacks…';render();later(700,aiAttack)}else{P.msg='Choose how many dice to attack with';render()}})}
function aiAttack(){var m=Math.min(3,P.ai-1),n=m<1?1:(P.ai>P.me*1.2||P.ai>8)?m:Math.max(1,Math.min(m,2));battle(n,Math.min(ST.def,P.me))}
function act(d){if(K.busy||P.att!==0)return;var m=/^a([123])$/.exec(d.a);if(!m)return;var n=+m[1];if(n>P.me-1&&P.me>1)return;battle(Math.max(1,Math.min(n,P.me)),Math.min(ST.def,P.ai))}
/* ---- on the 3D table: two armies of toy soldiers, and the dice on the road between them ---- */
function start(){P={me:ST.army,ai:ST.army,att:0,r:1,go:0,hold:0,a:[],b:[],res:null,lost:[[],[]],msg:'You attack, with how many dice?'};render()}
function soldiers(n){return n===1?'1 soldier':n+' soldiers'}
function render(){var v=innerHeight>innerWidth?1:0,W=v?400:900,D=P.att?[P.b,P.a]:[P.a,P.b],rows=Math.max(D[0].length,D[1].length,1),sz=v?48:56,h='',n=[Math.max(0,P.me),Math.max(0,P.ai)];
  D.forEach(function(l,k){l.forEach(function(x,i){var r=P.res&&P.res[i],w=!r?'':r===3?' dim':(r===1)===(P.att===k)?' lit':' dim',c=i-(rows-1)/2,X=v?.5+c*.2:.5+(k?1:-1)*.049,Y=v?.75+(k?-1:1)*.084:.25+c*.115;h+='<div class="kd" style="left:'+X*W+'px;top:'+Y*W+'px">'+die(x,sz,(k?'red':'q3')+w)+'</div>'})});
  var tag=function(k){return '<div class="wtag w'+k+(P.att===k&&!K.over?' now':'')+'">'+(k?'Robo':'You')+'<b>'+n[k]+'</b><span>'+(P.att===k?'attack':'defend').replace(/$/,k?'s':'')+'</span></div>'};
  K_set('<div id="kmsg">'+P.msg+'</div><div class="war"><div class="wtags">'+(v?tag(1):tag(0)+tag(1))+'</div><div class="bd" data-prop="board" data-k="dwar" data-spec=\''+JSON.stringify({v:v,n:ST.army})+'\' style="width:'+W+'px;height:'+W*(v?1.5:.5)+'px;cursor:default">'+h+'</div>'+(v?'<div class="wtags">'+tag(0)+'</div>':'')+'</div><div hidden>'+[0,1].map(function(k){return '<i data-prop="army" data-k="'+k+'" data-n="'+n[k]+'" data-up="'+D[k].length+'" data-rows="'+rows+'" data-lost="'+P.lost[k].join(',')+'" data-go="'+P.go+'"></i>'}).join('')+'</div>');
  K_hud([['Round',P.r],['Your army',n[0]],['Robo',n[1]]]);var can=P.att===0&&!K.busy&&!P.hold&&!K.over,m=Math.max(1,Math.min(3,P.me-1));K_ctl([1,2,3].map(function(i){return ['a'+i,'','Attack '+i,!can||m<i,m===i]}))}
function battle(na,nd){P.hold=1;P.go++;P.res=null;P.lost=[[],[]];var A=new Array(na).fill(1),D=new Array(nd).fill(1),n=0,e=K.ep,down=function(x,y){return y-x};P.a=A;P.b=D;P.msg=P.att?'Robo attacks with '+na:'You attack with '+na;K.busy=true;var iv=setInterval(function(){if(e!==K.ep){clearInterval(iv);return}var i;for(i=0;i<na;i++)A[i]=1+R(6);for(i=0;i<nd;i++)D[i]=1+R(6);if(++n>=5){clearInterval(iv);A.sort(down);D.sort(down);K.busy=false;render();later(800,function(){resolve(A,D)})}else render()},70)}
function resolve(A,D){var la=0,ld=0,res=[],o=P.att;for(var i=0;i<Math.min(A.length,D.length);i++){if(A[i]>D[i]){ld++;res.push(1);P.lost[1-o].push(i)}else if(A[i]===D[i]&&ST.tie!=='def'){la++;ld++;res.push(3);P.lost[0].push(i);P.lost[1].push(i)}else{la++;res.push(2);P.lost[o].push(i)}}
  P.res=res;if(o===0){P.me-=la;P.ai-=ld}else{P.ai-=la;P.me-=ld}var me=o?ld:la,ai=o?la:ld;P.msg=(me&&ai?'You lose '+soldiers(me)+', Robo loses '+soldiers(ai):me?'You lose '+soldiers(me):'Robo loses '+soldiers(ai));
  if(P.me<=0||P.ai<=0){var w=P.ai<=0&&P.me>0;K_end(w?'You win!':P.ai<=0?'Both armies are gone':'Robo wins',w?'You have '+soldiers(P.me)+' left.':P.ai<=0?'Nobody is left on the field.':'Robo has '+soldiers(P.ai)+' left.',w,w?P.me:null,2200);render();return}
  render();later(1500,function(){P.r++;P.att=ST.roles==='you'?0:1-P.att;P.a=[];P.b=[];P.res=null;P.lost=[[],[]];if(P.att===1){P.msg='Robo is next';render();later(620,aiAttack)}else{P.hold=0;P.msg='You attack, with how many dice?';render()}})}
function act(d){if(K.busy||P.att!==0||P.hold||K.over)return;var m=/^a([123])$/.exec(d.a);if(!m)return;var n=+m[1];if(n>Math.max(1,P.me-1))return;battle(n,Math.min(ST.def,P.ai))}

K_run(G);
