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
var G={id:'shutbox',name:'Shut the Box',emoji:'📦',tag:'Roll the dice and shut tiles that add up to the roll.',
 opts:[{g:'Variant',k:'n',l:'Tiles',v:[[9,'1–9'],[10,'1–10'],[12,'1–12']],def:9},{g:'Variant',k:'one',l:'One die allowed',v:[['auto','When high tiles are shut'],['pick','Any time (you choose)'],['never','Never']],def:'auto'},{g:'Settings',k:'rounds',l:'Rounds',v:[[1,'1'],[3,'3'],[5,'5']],def:3}],
 key:function(s){return s.n+'t '+s.one+' r'+s.rounds},unit:'points',low:true,
 how:'<p>Roll the dice, then shut any tiles whose numbers add up to the roll — tap tiles until their total matches. Keep rolling until you cannot make the total. Your score for the round is the sum of tiles still open. Shut them all for a perfect 0!</p><p>You can roll a single die once the top tiles are shut (variant). Lowest total over all rounds is best; finish under par to win.</p>',start:start,act:act};
function start(){P={r:1,tot:0,rounds:[],open:[],sel:[],d:[0,0],roll:null,msg:''};newRound()}
function newRound(){P.open=Array.from({length:ST.n},function(_,i){return i+1});P.sel=[];P.roll=null;P.d=[0,0];P.one=false;P.msg='Round '+P.r+' — roll!';render()}
function can(open,t){if(t===0)return true;for(var i=0;i<open.length;i++){if(open[i]<=t&&can(open.slice(i+1),t-open[i]))return true}return false}
function render(){var n=ST.n,sz=58,upper=P.open.filter(function(x){return x>6}).length===0,h='<div id="kmsg">'+P.msg+'</div><div class="drow">'+(P.roll!=null?(P.one?die(P.d[0],sz,''):die(P.d[0],sz,'')+die(P.d[1],sz,'')):die(0,sz,'')+die(0,sz,''))+'</div><div style="font-weight:900;font-size:18px">'+(P.roll!=null?'Need '+(P.roll-P.sel.reduce(function(a,b){return a+b},0))+' more':'')+'</div><div style="display:flex;gap:5px;flex-wrap:wrap;justify-content:center;max-width:380px;margin-top:8px">';
  for(var i=1;i<=n;i++){var op=P.open.indexOf(i)>=0,sel=P.sel.indexOf(i)>=0;h+='<div class="tl'+(sel?' sel':'')+'" data-a="tile" data-i="'+i+'" style="width:'+Math.floor(Math.min(56,(340/Math.min(n,6))-6))+'px;height:76px;font-size:24px;border-radius:6px;'+(op?'background:linear-gradient(#c89a5a,#8b5f2b);':'background:#1b1630;color:#fff3;box-shadow:none;')+'">'+i+'</div>'}
  h+='</div>';K_set(h);K_hud([['Round',P.r+'/'+ST.rounds],['Open sum',P.open.reduce(function(a,b){return a+b},0)],['Total',P.tot]]);
  K_ctl([['roll','🎲','Roll',P.roll!=null||K.busy,1],['one','☝️','One die',P.roll!=null||K.busy||!(ST.one==='pick'?upper:false)]])}
function act(d){if(K.busy)return;if(d.a==='roll'||d.a==='one'){var upper=P.open.filter(function(x){return x>6}).length===0;P.one=d.a==='one'||(ST.one==='auto'&&upper);var n=P.one?1:2;P.d=[1,1];tumble(P.d,true,render,function(){P.roll=P.one?P.d[0]:P.d[0]+P.d[1];P.sel=[];if(!can(P.open,P.roll)){P.msg='No move — round over';render();later(800,endRound)}else{P.msg='Select tiles that add up to '+P.roll;render()}})}
  else if(d.a==='tile'&&P.roll!=null){var i=+d.i;if(P.open.indexOf(i)<0)return;var k=P.sel.indexOf(i);if(k>=0)P.sel.splice(k,1);else P.sel.push(i);var s=P.sel.reduce(function(a,b){return a+b},0);
    if(s===P.roll){P.open=P.open.filter(function(x){return P.sel.indexOf(x)<0});P.sel=[];P.roll=null;P.msg='Shut! Roll again';render();if(!P.open.length)later(500,endRound)}else if(s>P.roll){P.sel=[i];P.msg='Too high';render()}else render()}}
function endRound(){var s=P.open.reduce(function(a,b){return a+b},0);P.tot+=s;P.rounds.push(s);if(P.r>=ST.rounds){var par=ST.n*ST.rounds,win=P.tot<=par;K_end(P.tot===0?'Perfect! 📦':win?'Under par! 🎉':'Box closed',(P.rounds.join(' + '))+' = '+P.tot+' (par '+par+')',win,P.tot,null,true)}else{P.r++;P.msg='Round score '+s;newRound()}}
/* ---- on the 3D table: a wooden box, tiles that flip over on a brass rod, and dice thrown into the baize ---- */
function left(){return P.roll-P.sel.reduce(function(a,b){return a+b},0)}
function render(){var n=ST.n,W=600,H=432,h='',mk='',i,w=(1-.068-.012)/n;
  for(i=1;i<=n;i++){var op=P.open.indexOf(i)>=0,sel=P.sel.indexOf(i)>=0;mk+='<i data-prop="tile" data-at="'+i+'" data-open="'+(op?1:0)+'" data-sel="'+(sel?1:0)+'"></i>';if(op)h+='<div class="cl" role="button" title="Tile '+i+'" data-a="tile" data-i="'+i+'" style="left:'+(.04+(i-1)*w)*100+'%;top:7%;width:'+w*100+'%;height:31%"></div>'}
  K_set('<div id="kmsg">'+P.msg+'</div><div class="bgame sh"><div class="bd" data-prop="board" data-k="shutbox" data-spec=\'{"n":'+n+'}\' style="width:'+W+'px;height:'+H+'px">'+h+'<div class="bdice" style="top:75.5%">'+(P.one?die(P.d[0],56,''):die(P.d[0],56,'')+die(P.d[1],56,''))+'</div></div><div class="bside"><div class="need">'+(P.roll!=null&&!P.hold?'<b>'+left()+'</b><span>more to shut</span>':'<b>'+P.open.reduce(function(a,b){return a+b},0)+'</b><span>still open</span>')+'</div><div class="pls">'+Array.from({length:ST.rounds},function(_,k){var s=P.rounds[k];return '<div class="pl'+(k===P.rounds.length&&!K.over?' now':'')+'" style="--c:#b9803f"><b>Round '+(k+1)+'</b><em>'+(s==null?'-':s)+'</em></div>'}).join('')+'</div></div></div><div hidden>'+mk+'</div>');
  var upper=P.open.filter(function(x){return x>6}).length===0,wait=P.roll!=null||K.busy||P.hold;K_hud([['Round',P.r+'/'+ST.rounds],['Still open',P.open.reduce(function(a,b){return a+b},0)],['Total',P.tot]]);K_ctl([['roll','','Roll',wait,1]].concat(ST.one==='pick'?[['one','','One die',wait||!upper]]:[]))}
function start(){P={r:1,tot:0,rounds:[],open:[],sel:[],d:[0,0],roll:null,msg:''};newRound()}
function newRound(){P.open=Array.from({length:ST.n},function(_,i){return i+1});P.sel=[];P.roll=null;P.d=[0,0];P.one=false;P.hold=0;P.msg='Round '+P.r+', roll the dice';render()}
function act(d){if(K.busy||P.hold)return;if((d.a==='roll'||d.a==='one')&&P.roll==null){var upper=P.open.filter(function(x){return x>6}).length===0;P.one=d.a==='one'&&upper||(ST.one==='auto'&&upper);P.d=P.one?[1]:[1,1];P.msg='The dice are rolling';tumble(P.d,true,render,function(){P.hold=1;render();later(740,function(){P.hold=0;P.roll=P.one?P.d[0]:P.d[0]+P.d[1];P.sel=[];if(!can(P.open,P.roll)){P.hold=1;P.msg='You rolled '+P.roll+', but no tiles add up to it';render();later(1500,endRound)}else{P.msg='You rolled '+P.roll+', shut tiles that add up to it';render()}})})}
  else if(d.a==='tile'&&P.roll!=null){var i=+d.i;if(P.open.indexOf(i)<0)return;var k=P.sel.indexOf(i);if(k>=0)P.sel.splice(k,1);else P.sel.push(i);var s=P.sel.reduce(function(a,b){return a+b},0);
    if(s===P.roll){P.open=P.open.filter(function(x){return P.sel.indexOf(x)<0});P.sel=[];P.roll=null;P.msg=P.open.length?'Shut, now roll again':'Every tile is shut!';if(!P.open.length)P.hold=1;render();if(!P.open.length)later(1200,endRound)}else if(s>P.roll){P.sel=[i];if(i>P.roll)P.sel=[];P.msg='That is more than '+P.roll;render()}else{P.msg=left()+' more to shut';render()}}}
function endRound(){var s=P.open.reduce(function(a,b){return a+b},0);P.tot+=s;P.rounds.push(s);if(P.r>=ST.rounds){var par=ST.n*ST.rounds,win=P.tot<=par;render();K_end(P.tot===0?'You shut the box!':win?'You win, under par!':'The box stays open',(P.rounds.join(' + '))+' = '+P.tot+' (par '+par+')',win,P.tot,null,true)}else{P.r++;newRound()}}

K_run(G);
