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
var RW=[{c:'#ff5d6c',n:'Red',seq:[2,3,4,5,6,7,8,9,10,11,12]},{c:'#ffd75e',n:'Yellow',seq:[2,3,4,5,6,7,8,9,10,11,12]},{c:'#4cd07a',n:'Green',seq:[12,11,10,9,8,7,6,5,4,3,2]},{c:'#4aa3ff',n:'Blue',seq:[12,11,10,9,8,7,6,5,4,3,2]}];
var G={id:'qwixx',name:'Qwixx Solo',emoji:'🌈',tag:'Roll six dice and cross numbers in four coloured rows.',
 opts:[{g:'Variant',k:'locks',l:'Game ends after',v:[[2,'2 locked rows'],[3,'3 locked rows']],def:2},{g:'Variant',k:'pen',l:'Penalties allowed',v:[[3,'3'],[4,'4'],[5,'5']],def:4},{g:'Settings',k:'goal',l:'Win with score',v:[[30,'30'],[45,'45'],[60,'60']],def:45},{g:'Settings',k:'need',l:'Marks needed to lock',v:[[4,'4'],[5,'5'],[6,'6']],def:5}],
 key:function(s){return s.locks+'L p'+s.pen+' n'+s.need},unit:'points',
 how:'<p>Each turn roll two white dice and four coloured dice. First you may use the <b>white total</b> to cross a number in <i>any</i> row. Then you may cross a number in a <i>row of matching colour</i> using one white die plus that colour\'s die.</p><p>You can only cross numbers to the right of your last cross in a row (skipping is allowed). To cross the last number (12 or 2) you need enough marks in that row; doing so <b>locks</b> the row and gives a bonus mark. If you cross nothing in a turn, take a <b>penalty</b> (−5). The game ends when enough rows are locked or you reach the penalty limit. A row with k marks scores 1+2+…+k.</p>',start:start,act:act};
function start(){P={m:RW.map(function(){return []}),lock:[0,0,0,0],pen:0,w:[0,0],c:[0,0,0,0],phase:'roll',did:false,msg:'Roll to begin'};render()}
function lastIdx(r){var m=P.m[r];return m.length?m[m.length-1]:-1}
function ok(r,idx){if(P.lock[r]||idx<=lastIdx(r))return false;if(idx===10&&P.m[r].length<ST.need)return false;return true}
function opts(){var o=[];if(P.phase==='white'){var s=P.w[0]+P.w[1];for(var r=0;r<4;r++){var idx=RW[r].seq.indexOf(s);if(ok(r,idx))o.push([r,idx])}}
  else if(P.phase==='color'){for(var r2=0;r2<4;r2++){if(P.lock[r2])continue;[P.w[0],P.w[1]].forEach(function(w){var idx=RW[r2].seq.indexOf(w+P.c[r2]);if(ok(r2,idx)&&!o.some(function(x){return x[0]===r2&&x[1]===idx}))o.push([r2,idx])})}}return o}
function scoreOf(){var s=0;P.m.forEach(function(m,r){var k=m.length+(P.lock[r]?1:0);s+=k*(k+1)/2});return s-5*P.pen}
function render(){var op=opts(),h='<div id="kmsg">'+P.msg+'</div><div class="drow" style="margin:4px">'+die(P.w[0],40,'')+die(P.w[1],40,'')+'<span style="width:10px"></span>'+P.c.map(function(v,i){return P.lock[i]?'<span style="width:40px"></span>':die(v,40,'',' data-col="'+i+'"').replace('class="die ','class="die q'+i+' ')}).join('')+'</div><div style="width:100%;max-width:410px">';
  RW.forEach(function(rw,r){h+='<div style="display:flex;gap:3px;margin:4px 0;justify-content:center;align-items:center">';rw.seq.forEach(function(n,i){var mk=P.m[r].indexOf(i)>=0,can=op.some(function(x){return x[0]===r&&x[1]===i});h+='<button data-a="mk" data-r="'+r+'" data-i="'+i+'" style="width:29px;height:34px;border:0;border-radius:6px;font:900 13px Arial;cursor:pointer;color:'+(mk?'#fff':'#1d1a33')+';background:'+(mk?'#1d1a33':rw.c)+';opacity:'+(mk?1:can?1:(i<=lastIdx(r)||P.lock[r]?.25:.6))+';'+(can?'outline:3px solid #fff;':'')+'">'+(mk?'✕':n)+'</button>'});h+='<span style="width:26px;text-align:center;font-size:18px">'+(P.lock[r]?'<i class="lockd"></i>':'')+'</span></div>'});
  h+='</div><div style="margin-top:6px;font-weight:800">Penalties: '+'<i class="pen on"></i>'.repeat(P.pen)+'<i class="pen"></i>'.repeat(Math.max(0,ST.pen-P.pen))+'</div><style>.q0{background:#ff5d6c}.q1{background:#ffd75e}.q2{background:#4cd07a}.q3{background:#4aa3ff}</style>';
  K_set(h);K_hud([['Score',scoreOf()],['Locked',P.lock.reduce(function(a,b){return a+b},0)+'/'+ST.locks],['Goal',ST.goal]]);
  K_ctl([['roll','🎲','Roll',P.phase!=='roll'||K.busy,1],['skip','⏭️',P.phase==='white'?'Skip white':'Skip colour',!(P.phase==='white'||P.phase==='color')]])}
function doRoll(){P.phase='rolling';P.did=false;var all=[0,0,0,0,0,0].map(function(){return 1});tumble(all,true,function(){P.w=[all[0],all[1]];P.c=all.slice(2);render()},function(){P.w=[all[0],all[1]];P.c=all.slice(2);P.phase='white';P.msg='White total '+(P.w[0]+P.w[1])+': cross a number in any row, or skip';afterOpts()})}
function afterOpts(){render();if(!opts().length){later(900,advance)}}
function advance(){if(P.phase==='white'){P.phase='color';P.msg='Colour dice: white + matching colour die';afterOpts()}else if(P.phase==='color'){if(!P.did){P.pen++;P.msg='Nothing crossed — penalty!'}else P.msg='Roll again';P.phase='roll';render();check()}}
function check(){var L=P.lock.reduce(function(a,b){return a+b},0);if(L>=ST.locks||P.pen>=ST.pen){var s=scoreOf();K_end(s>=ST.goal?'Goal reached! 🌈':'Game over','Final score '+s+' (goal '+ST.goal+')',s>=ST.goal,s,700,true)}}
function act(d){if(K.busy)return;if(d.a==='roll'&&P.phase==='roll')doRoll();else if(d.a==='skip'&&(P.phase==='white'||P.phase==='color'))advance();
  else if(d.a==='mk'&&(P.phase==='white'||P.phase==='color')){var r=+d.r,i=+d.i;if(!opts().some(function(x){return x[0]===r&&x[1]===i}))return;P.m[r].push(i);P.did=true;if(i===10){P.lock[r]=1}advance()}}
/* ---- on the 3D table: a score pad, a pencil and six dice ---- */
function rectQ(v,id){var r=Math.floor(id%100/20),i=id%20;if(v)return id<100?[.02+i*.0803,.075+r*.174,.0803,.16]:id<200?[.455+(id-100)*.066,.932,.058,.058]:id<210?[.02+(id-200)*.1,.909,.094,.1]:[.812,.909,.168,.1];return id<100?[.022+i*.0715,.054+r*.083,.0715,.075]:id<200?[.63+(id-100)*.043,.401,.036,.046]:id<210?[.9,.054+(id-200)*.083,.078,.075]:[.872,.393,.106,.062]}
function start(){P={m:RW.map(function(){return []}),lock:[0,0,0,0],pen:0,w:[0,0],c:[0,0,0,0],phase:'roll',did:false,hold:0,id:(P&&P.id||0)+1,msg:'Roll all six dice'};render()}
function render(){var op=P.hold?[]:opts(),v=innerHeight>innerWidth?1:0,W=v?400:900,wh=P.phase==='white',co=P.phase==='color',sz=v?48:58,h='',mk='',box=function(id){var r=rectQ(v,id);return 'left:'+r[0]*W+'px;top:'+r[1]*W+'px;width:'+r[2]*W+'px;height:'+r[3]*W+'px'},put=function(id){mk+='<i data-prop="mark" data-t="x" data-by="p" data-k="'+P.id+'_'+id+'" data-at="'+id+'"></i>'};
  P.m.forEach(function(m,r){m.forEach(function(i){put(r*20+i)});if(P.lock[r]){put(r*20+11);var A=rectQ(v,r*20),Z=rectQ(v,r*20+11);h+='<div class="qshut" style="left:'+(A[0]-.0075)*W+'px;top:'+A[1]*W+'px;width:'+(Z[0]+Z[2]-A[0]+.015)*W+'px;height:'+A[3]*W+'px"></div>'}var k=m.length+(P.lock[r]?1:0);h+='<b class="qt" style="'+box(200+r)+'">'+k*(k+1)/2+'</b>'});for(var i=0;i<P.pen;i++)put(100+i);h+='<b class="qt all" style="'+box(210)+'">'+scoreOf()+'</b>';
  op.forEach(function(o){h+='<div class="cl can qc" role="button" title="Cross out '+RW[o[0]].seq[o[1]]+'" data-a="mk" data-r="'+o[0]+'" data-i="'+o[1]+'" style="'+box(o[0]*20+o[1])+'"></div>'});
  var tell=wh?'<b>'+(P.w[0]+P.w[1])+'</b><span>in any row</span>':co?'<span>White die plus colour die</span>':'';
  K_set('<div id="kmsg">'+P.msg+'</div><div class="qw"><div class="qrow"><div class="qsay">'+tell+'</div><div class="drow">'+die(P.w[0],sz,wh||co?'lit':'')+die(P.w[1],sz,wh||co?'lit':'')+'<span class="qgap"></span>'+P.c.map(function(x,r){return P.lock[r]?'<span style="width:'+sz+'px"></span>':die(x,sz,'q'+r+(co&&op.some(function(o){return o[0]===r})?' lit':''))}).join('')+'</div><div class="qpen"><i data-prop="tool" data-kind="pencil" data-k="p" data-yaw=".16"></i></div></div><div class="bd" data-prop="board" data-k="qwixx" data-spec=\''+JSON.stringify({v:v,need:ST.need,pen:ST.pen})+'\' style="width:'+W+'px;height:'+Math.round(W*(v?1.035:.475))+'px;cursor:default">'+h+'</div></div><div hidden>'+mk+'</div>');
  K_hud([['Score',scoreOf()],['Locked',P.lock.reduce(function(a,b){return a+b},0)+'/'+ST.locks],['Goal',ST.goal]]);K_ctl([['roll','','Roll',P.phase!=='roll'||P.hold||K.busy||K.over,1],['skip','',co?'Skip colour':'Skip white',!(wh||co)||P.hold||K.over]])}
function doRoll(){P.phase='rolling';P.did=false;P.msg='The dice are rolling';var all=[1,1,1,1,1,1],put=function(){P.w=[all[0],all[1]];P.c=all.slice(2)};tumble(all,true,function(){put();render()},function(){put();render();later(780,function(){P.phase='white';var s=P.w[0]+P.w[1];P.msg='The white dice make '+s+': cross out '+(s===8||s===11?'an ':'a ')+s+' in any row, or skip';afterOpts()})})}
function afterOpts(){if(opts().length){render();return}P.hold=1;P.msg=P.phase==='white'?'No row can take '+(P.w[0]+P.w[1]):'No colour row can take these dice';render();later(1100,function(){P.hold=0;advance()})}
function advance(){if(P.phase==='white'){P.phase='color';P.msg='Now a white die plus a colour die, in the row of that colour, or skip';afterOpts()}else if(P.phase==='color'){if(!P.did){P.pen++;P.msg='Nothing crossed out, that costs 5 points'}else P.msg='Roll again';P.phase='roll';render();check()}}
function check(){var L=P.lock.reduce(function(a,b){return a+b},0);if(L>=ST.locks||P.pen>=ST.pen){var s=scoreOf(),w=s>=ST.goal;K_end(w?'You win!':'Game over','You scored '+s+', the goal was '+ST.goal+'.',w,s,1700,true);render()}}
function act(d){if(K.busy||P.hold||K.over)return;if(d.a==='roll'&&P.phase==='roll')doRoll();else if(d.a==='skip'&&(P.phase==='white'||P.phase==='color'))advance();
  else if(d.a==='mk'&&(P.phase==='white'||P.phase==='color')){var r=+d.r,i=+d.i;if(!opts().some(function(x){return x[0]===r&&x[1]===i}))return;P.m[r].push(i);P.did=true;if(i===10)P.lock[r]=1;advance()}}

K_run(G);
