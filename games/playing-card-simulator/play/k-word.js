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
function K_recTxt(v){var G=K.G;if(v==null)return '—';if(G.fmt)return G.fmt(v);return G.unit==='time'?K_fmt(v):G.unit==='turns'?v+' turns':G.unit==='moves'?v+' moves':G.unit==='pegs'?v+' left':String(v)}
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
function die(v,s,cls,at){var on={1:[5],2:[1,9],3:[1,5,9],4:[1,3,7,9],5:[1,3,5,7,9],6:[1,3,4,6,7,9]}[v]||[];var h='<div class="die '+(cls||'')+'" style="--d:'+s+'px" '+(at||'')+'>';for(var i=1;i<=9;i++)h+='<i'+(on.indexOf(i)>=0?' class="p"':'')+'></i>';return h+'</div>'}
function tumble(dice,mask,draw,done){var n=0,e=K.ep;K.busy=true;var iv=setInterval(function(){if(e!==K.ep){clearInterval(iv);return}dice.forEach(function(_,i){if(mask===true||mask[i])dice[i]=1+R(6)});draw();if(++n>=5){clearInterval(iv);K.busy=false;done()}},70)}
function cnt6(d){var c=[0,0,0,0,0,0,0];d.forEach(function(v){c[v]++});return c}

/* reflex kit additions */
function loop(fn){var e=K.ep,last=performance.now();(function f(t){if(e!==K.ep||K.over)return;var dt=Math.min(50,t-last);last=t;if(menuOpen||modalOpen)dt=0;fn(dt);requestAnimationFrame(f)})(last)}
function pd(fn){var T=$('table');T.onpointerdown=function(e){if(menuOpen||modalOpen||K.over)return;fn(e)}}
function pdOff(){$('table').onpointerdown=null}
function rf(a,b){return a+Math.random()*(b-a)}
function ri(a,b){return a+R(b-a+1)}
function pick(a){return a[R(a.length)]}
function tsec(ms){return (ms/1000).toFixed(1)+' s'}
function tsec2(ms){return (ms/1000).toFixed(2)+' s'}
var AC=null;function tone(f,d,v){try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();var o=AC.createOscillator(),g=AC.createGain();o.frequency.value=f;g.gain.value=v||.12;o.connect(g);g.connect(AC.destination);o.start();g.gain.exponentialRampToValueAtTime(.001,AC.currentTime+d);o.stop(AC.currentTime+d)}catch(e){}}
function px(e){var r=$('table').getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top}}
function keypad(keys,cols,cls){return '<div class="kp '+(cls||'')+'" style="grid-template-columns:repeat('+cols+',1fr)">'+keys.map(function(k){return '<button data-a="k" data-v="'+k[0]+'"'+(k[2]?' class="'+k[2]+'"':'')+'>'+k[1]+'</button>'}).join('')+'</div>'}


/* word-game library */
var TH0=TH;var TN=Object.keys(TH0);TN.forEach(function(k){TH0[k]=TH0[k].split(' ')});
var GENL=GEN.split(' '),DICT={},ALLW=[],ANSL=[],ANSS={};
GENL.forEach(function(w){if(!DICT[w]){DICT[w]=1;ALLW.push(w)}});
TN.forEach(function(k){TH0[k].forEach(function(w){if(!DICT[w]){DICT[w]=1;ALLW.push(w)}if(!ANSS[w]){ANSS[w]=1;ANSL.push(w)}})});
function isW(w){return DICT[w]===1}
function wl(n,pool){return (pool||ALLW).filter(function(w){return w.length===n})}
function cl(n){return ANSL.filter(function(w){return w.length===n})}
function cr(a,b){return ANSL.filter(function(w){return w.length>=a&&w.length<=b})}
function srt(w){return w.split('').sort().join('')}
function subset(w,rack){var c={};for(var i=0;i<rack.length;i++)c[rack[i]]=(c[rack[i]]||0)+1;for(var j=0;j<w.length;j++){if(!c[w[j]])return false;c[w[j]]--}return true}
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;')}
function wup(w){return w.toUpperCase()}
var PHR=['a stitch in time saves nine','actions speak louder than words','all that glitters is not gold','an apple a day keeps the doctor away','beggars cannot be choosers','better late than never','birds of a feather flock together','curiosity killed the cat','do not count your chickens before they hatch','every cloud has a silver lining','fortune favors the bold','good things come to those who wait','honesty is the best policy','if the shoe fits wear it','it takes two to tango','knowledge is power','laughter is the best medicine','look before you leap','many hands make light work','necessity is the mother of invention','no pain no gain','old habits die hard','once bitten twice shy','practice makes perfect','rome was not built in a day','slow and steady wins the race','the early bird catches the worm','the pen is mightier than the sword','there is no place like home','time and tide wait for no man','two wrongs do not make a right','when in rome do as the romans do','where there is a will there is a way','you cannot judge a book by its cover','a friend in need is a friend indeed','absence makes the heart grow fonder','all is well that ends well','bad news travels fast','blood is thicker than water','dont put all your eggs in one basket','easy come easy go','great minds think alike','haste makes waste','home is where the heart is','kill two birds with one stone','let sleeping dogs lie','make hay while the sun shines','out of sight out of mind','patience is a virtue','the grass is always greener on the other side','the best things in life are free','too many cooks spoil the broth','variety is the spice of life','waste not want not','you reap what you sow','a rolling stone gathers no moss','a picture is worth a thousand words','dont bite the hand that feeds you','a penny saved is a penny earned','every dog has its day','mind your own business','strike while the iron is hot','the squeaky wheel gets the grease','cold hands warm heart','fall seven times stand up eight','still waters run deep','seeing is believing','practice what you preach','fortune knocks but once','lightning never strikes twice in the same place','people who live in glass houses should not throw stones','a journey of a thousand miles begins with a single step','the show must go on','the more the merrier','love conquers all','what goes around comes around'];
function phr(a,b){var p=PHR.filter(function(s){return s.length>=a&&s.length<=b});return pick(p.length?p:PHR)}
var KR=['qwertyuiop','asdfghjkl','zxcvbnm'];
function kbd(st,o){o=o||{};st=st||{};var h='<div class="kb">';KR.forEach(function(r,i){h+='<div class="kr">';if(i===2&&!o.noEnter)h+='<button class="kk w" data-a="k" data-v="enter">'+(o.enter||'⏎')+'</button>';r.split('').forEach(function(c){h+='<button class="kk'+(st[c]?' '+st[c]:'')+'" data-a="k" data-v="'+c+'">'+c+'</button>'});if(i===2&&!o.noBack)h+='<button class="kk w" data-a="k" data-v="back">⌫</button>';h+='</div>'});return h+'</div>'}
function physKey(fn){document.onkeydown=function(e){if(menuOpen||modalOpen||K.over||e.ctrlKey||e.metaKey||e.altKey)return;var k=e.key;if(/^[a-zA-Z]$/.test(k)){fn(k.toLowerCase());e.preventDefault()}else if(k==='Enter'){fn('enter');e.preventDefault()}else if(k==='Backspace'){fn('back');e.preventDefault()}}}
function tl(c,sz,cls,at,sty){return '<div class="wt '+(cls||'')+'" '+(at||'')+' style="width:'+sz+'px;height:'+sz+'px;font-size:'+Math.round(sz*.58)+'px;'+(sty||'')+'">'+(c?esc(c):'')+'</div>'}
function dayNum(){var d=new Date();return d.getFullYear()*372+d.getMonth()*31+d.getDate()}
function dpick(a,salt){var r=mulb(dayNum()*7+(salt||0));return a[Math.floor(r()*a.length)]}
function lock(ms,fn){K.busy=true;var e=K.ep;setTimeout(function(){if(e!==K.ep)return;K.busy=false;fn()},ms)}
function pts(n){return n<=3?1:n===4?2:n===5?4:n===6?7:n===7?11:n*2}
function shk(sel){document.querySelectorAll(sel).forEach(function(e){e.classList.remove('shk');void e.offsetWidth;e.classList.add('shk')})}
function bar(p,col){return '<div class="pbar"><i style="width:'+Math.max(0,Math.min(100,p))+'%;'+(col?'background:'+col:'')+'"></i></div>'}
