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
function digitPad(n,cur,cls){var h='<div class="dpad'+(cls?' '+cls:'')+'">';for(var i=1;i<=n;i++)h+='<button data-a="d" data-v="'+i+'">'+i+'</button>';return h+'<button data-a="d" data-v="0">Delete</button></div>'}
function cellsOf(n){var a=[];for(var r=0;r<n;r++)for(var c=0;c<n;c++)a.push([r,c]);return a}

function later(ms,fn){var e=K.ep;return setTimeout(function(){if(e===K.ep&&!K.over)fn()},ms)}
function die(v,s,cls,at){var on={1:[5],2:[1,9],3:[1,5,9],4:[1,3,7,9],5:[1,3,5,7,9],6:[1,3,4,6,7,9]}[v]||[];var h='<div class="die '+(cls||'')+'" style="--d:'+s+'px" data-v="'+(v||0)+'" '+(at||'')+'>';for(var i=1;i<=9;i++)h+='<i'+(on.indexOf(i)>=0?' class="p"':'')+'></i>';return h+'</div>'}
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

var TH={},GEN="";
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
function kbd(st,o){o=o||{};st=st||{};var h='<div class="kb">';KR.forEach(function(r,i){h+='<div class="kr">';if(i===2&&!o.noEnter)h+='<button class="kk w" data-a="k" data-v="enter">'+(o.enter||'⏎')+'</button>';r.split('').forEach(function(c){h+='<button class="kk'+(st[c]?' '+st[c]:'')+'" data-a="k" data-v="'+c+'">'+c+'</button>'});if(i===2&&!o.noBack)h+='<button class="kk w" data-a="k" data-v="back">Delete</button>';h+='</div>'});return h+'</div>'}
function physKey(fn){document.onkeydown=function(e){if(menuOpen||modalOpen||K.over||e.ctrlKey||e.metaKey||e.altKey)return;var k=e.key;if(/^[a-zA-Z]$/.test(k)){fn(k.toLowerCase());e.preventDefault()}else if(k==='Enter'){fn('enter');e.preventDefault()}else if(k==='Backspace'){fn('back');e.preventDefault()}}}
function tl(c,sz,cls,at,sty){return '<div class="wt '+(cls||'')+'" '+(at||'')+' style="width:'+sz+'px;height:'+sz+'px;font-size:'+Math.round(sz*.58)+'px;'+(sty||'')+'">'+(c?esc(c):'')+'</div>'}
function dayNum(){var d=new Date();return d.getFullYear()*372+d.getMonth()*31+d.getDate()}
function dpick(a,salt){var r=mulb(dayNum()*7+(salt||0));return a[Math.floor(r()*a.length)]}
function lock(ms,fn){K.busy=true;var e=K.ep;setTimeout(function(){if(e!==K.ep)return;K.busy=false;fn()},ms)}
function pts(n){return n<=3?1:n===4?2:n===5?4:n===6?7:n===7?11:n*2}
function shk(sel){document.querySelectorAll(sel).forEach(function(e){e.classList.remove('shk');void e.offsetWidth;e.classList.add('shk')})}
function bar(p,col){return '<div class="pbar"><i style="width:'+Math.max(0,Math.min(100,p))+'%;'+(col?'background:'+col:'')+'"></i></div>'}

var FD=['🍎','🍌','🍇','🍓','🍒','🍑','🥝','🍍','🥕','🌽','🍄','🥦','🍕','🍔','🍟','🌭','🍩','🍪','🍰','🍫'],AN=['🐶','🐱','🐭','🐹','🐰','🦊','🐻','🐼','🐨','🐯','🦁','🐮','🐷','🐸','🐵','🐔','🐧','🐦','🐢','🐙','🐳','🦋'],OB=['⚽','🏀','🏈','⚾','🎾','🎲','🎯','🎸','🎺','🎻','🚗','🚕','🚌','🚲','🚀','⛵','🌙','⭐','🔥','💎','🔔','🔑','🎁','📚','✏️','🎈'];
var EM={all:FD.concat(AN,OB),food:FD,animals:AN,things:OB};
var W_FOOD='apple bread cheese milk eggs rice pasta butter honey tomato onion carrot lemon banana grapes salmon yogurt cereal coffee tea sugar flour beans peas corn pepper salt soup juice cake ham bacon'.split(' '),W_HOME='lamp chair table clock phone mirror pillow candle brush towel wallet watch plate fork spoon cup bottle box bag sofa rug vase broom bucket shelf blanket kettle basket ladder hammer'.split(' '),W_NAT='river mountain forest ocean desert island valley meadow glacier canyon harbor garden cloud thunder rainbow sunset breeze pebble coral lagoon'.split(' ');
var NAMES='Maya Ben Lena Omar Priya Jack Sofia Liam Zoe Hugo Nina Theo Ava Noah Ruby Leo Ivy Max Eva Sam'.split(' ');
var JOBS=[['👩‍🍳','Chef'],['👩‍🚒','Firefighter'],['👨‍⚕️','Doctor'],['👩‍🏫','Teacher'],['👨‍🌾','Farmer'],['👩‍✈️','Pilot'],['👨‍🎨','Painter'],['👩‍🔧','Mechanic'],['👨‍🚀','Astronaut'],['👩‍🔬','Scientist'],['👨‍💻','Coder'],['👮','Officer']].map(function(a){return {e:a[0],n:a[1]}});
var CITIES='Paris Rome Tokyo Cairo Lima Oslo Delhi Miami Seoul Dublin Vienna Lisbon Sydney Boston Madrid Berlin'.split(' ');
var SUITS=['♠','♥','♦','♣'],RANKS=['A','2','3','4','5','6','7','8','9','10','J','Q','K'];
function pad2(n){return (n<10?'0':'')+n}
function uniq(a){var s={},r=[];a.forEach(function(x){if(!s[x]){s[x]=1;r.push(x)}});return r}
function mix(correct,pool,n){var o=[correct],p=shuf(pool.slice());for(var i=0;i<p.length&&o.length<n;i++)if(o.indexOf(p[i])<0)o.push(p[i]);return o}
function sample(a,n){return shuf(a.slice()).slice(0,n)}
function cardH(c){var red=c.s==='♥'||c.s==='♦';return '<span class="cd'+(red?' red':'')+'" style="--w:64px"><b>'+c.r+'</b><i>'+c.s+'</i></span>'}
function deck(){var d=[];SUITS.forEach(function(s){RANKS.forEach(function(r){d.push({r:r,s:s})})});return d}
function gh(n,cols,fn,cs,fs){var h='<div style="display:grid;grid-template-columns:repeat('+cols+',1fr);gap:6px;max-width:'+(cols*(cs||64)+(cols-1)*6)+'px;margin:6px auto">';for(var i=0;i<n;i++){var o=fn(i);h+='<div class="mcell '+(o.c||'')+'" style="'+(o.s||'')+';font-size:'+(fs||26)+'px;aspect-ratio:1/1">'+(o.h||'')+'</div>'}return h+'</div>'}

/* memory engine */
var P=null,MD=null;
function SP(){return ST.spd==='s'?1.5:ST.spd==='f'?.65:1}
function MG(d){MD=d;
 var G={id:d.id,name:d.name,emoji:d.emoji,tag:d.tag,
 opts:[{g:'Variant',k:'mode',l:'Mode',v:[['climb','Climb (1 miss ends)'],['lives','Survival (3 lives)'],['ten','Ten rounds'],['zen','Relaxed']],def:'climb'},{g:'Variant',k:'lv',l:'Start level',v:[[1,'1'],[3,'3'],[5,'5'],[8,'8']],def:1},{g:'Variant',k:'spd',l:'Show speed',v:[['s','Slow'],['n','Normal'],['f','Fast']],def:'n'}].concat(d.opts||[]),
 low:false,key:function(s){return (d.opts||[]).map(function(o){return s[o.k]}).concat([s.mode,s.lv,s.spd]).join(' ')},fmt:function(v){return v+' pts'},
 how:d.how+'<p><b>Climb</b>: one miss ends the run. <b>Survival</b>: 3 misses end it, a miss drops one level. <b>Ten rounds</b>: play exactly ten. <b>Relaxed</b>: no ending; tap Finish. Each correct round scores your current level and raises it. <b>Ready</b> skips the memorise phase.</p>',start:start,act:act};K_run(G)}
function start(){P={s:0,miss:0,r:0,cor:0,L:+ST.lv,over:0,ph:'',q:null,sel:[],lit:[],pos:0,cur:'',sid:0};physKey(function(k){act({a:'k',v:k})});nr()}
function tm(ms,fn){var p=P,s=P.sid,e=K.ep;setTimeout(function(){if(P!==p||P.sid!==s||e!==K.ep||P.over)return;fn()},ms)}
function nr(){var q=null;for(var t=0;t<8&&!q;t++){try{q=MD.gen(P.L)}catch(e){q=null}}if(!q)q={t:'opt',show:'?',ms:500,q:'Error',o:['OK'],a:'OK'};P.q=q;P.sel=[];P.lit=[];P.pos=0;P.cur='';P.r++;show()}
function hud(){var m=ST.mode;K_hud([['Level',P.L],['Score',P.s],m==='lives'?['Lives','❤️'.repeat(Math.max(0,3-P.miss))]:m==='ten'?['Round',Math.min(10,P.r)+'/10']:['Round',P.r]])}
function wrap(q,h){return '<div style="display:flex;flex-direction:column;height:100%;overflow:auto"><div class="tc" id="kmsg" style="margin:8px 0 4px;font-weight:800;opacity:.9;min-height:20px">'+(q.sp||'Memorise…')+'</div>'+h+'</div>'}
function bd(q,items,cols,o){o=o||{};var n=items.length,cs=q.cs||(cols>=5?54:cols===4?62:70),h='<div style="display:grid;grid-template-columns:repeat('+cols+',1fr);gap:'+(q.gap||6)+'px;max-width:'+(cols*cs+(cols-1)*6)+'px;margin:8px auto;width:100%">';
 for(var i=0;i<n;i++){var c='mcell'+(o.hl===i?' lit':'')+(o.on&&o.on.indexOf(i)>=0?' on':'')+(o.ok&&o.ok.indexOf(i)>=0?' ok':'')+(o.dis?' dis':''),bg=q.bg&&q.bg[i]?'background:'+q.bg[i]+';':'';
  h+='<button class="'+c+'" '+(o.dis?'disabled':'data-a="'+o.a+'" data-v="'+i+'"')+' style="'+bg+'font-size:'+(q.fs2||(String(items[i]).length>6?14:24))+'px;aspect-ratio:'+(q.ar||'1/1')+';min-height:'+(q.ch||40)+'px">'+items[i]+'</button>'}
 return h+'</div>'}
function show(){var q=P.q;P.ph='show';P.sid++;hud();K_ctl([['skip','⏩','Ready']]);var T=SP();
 if(q.stream){var i=0,e=q.each*T;(function st(){if(i>=q.stream.length)return tm(150,ask);K_set(wrap(q,'<div class="tc" style="font-size:'+(q.sfs||64)+'px;min-height:120px;display:flex;align-items:center;justify-content:center;font-weight:900">'+q.stream[i]+'</div><div class="tc" style="opacity:.6">'+(i+1)+' / '+q.stream.length+'</div>'));tm(e*.78,function(){K_set(wrap(q,'<div style="min-height:120px"></div><div class="tc" style="opacity:.6">'+(i+1)+' / '+q.stream.length+'</div>'));tm(e*.22,function(){i++;st()})})})();return}
 if(q.flash){var j=0,e2=q.each*T;(function st2(){if(j>=q.flash.length)return tm(250,ask);K_set(wrap(q,bd(q,q.items,q.cols,{hl:q.flash[j],dis:1})));tm(e2*.7,function(){K_set(wrap(q,bd(q,q.items,q.cols,{dis:1})));tm(e2*.3,function(){j++;st2()})})})();K_set(wrap(q,bd(q,q.items,q.cols,{dis:1})));return}
 var ms=q.ms*T;K_set(wrap(q,q.show+'<div class="pbar" style="margin:8px auto;max-width:300px"><i style="animation:mshr '+ms+'ms linear forwards"></i></div>'));tm(ms,ask)}
function ask(){var q=P.q;P.ph='ask';P.sid++;hud();var h='<div class="tc" id="kmsg" style="margin:8px 0 4px;font-weight:800;min-height:20px">'+(q.p||'')+'</div>'+(q.q?'<div class="tc qq" style="margin:2px 6px 8px;display:flex;flex-direction:column;align-items:center;justify-content:center;font-weight:900;font-size:'+(q.fs||30)+'px">'+q.q+'</div>':'');
 if(q.t==='opt'){var L=Math.max.apply(null,q.o.map(function(x){return String(x).replace(/<[^>]*>/g,'').length})),cols=q.cols||(L>18?1:2);h+='<div style="display:grid;grid-template-columns:repeat('+cols+',1fr);gap:8px;margin:0 8px">'+q.o.map(function(o,i){return '<button class="wbtn" data-a="o" data-v="'+i+'" style="font-size:'+(q.ofs||(L>14?15:L>8?18:22))+'px;min-height:'+(q.oh||54)+'px;min-width:0">'+o+'</button>'}).join('')+'</div>'}
 else if(q.t==='set')h+=bd(q,q.cells,q.cols,{a:'c',on:P.sel});
 else if(q.t==='seq')h+=bd(q,q.items,q.cols,{a:'s',ok:q.keepLit?P.lit:[]});
 else if(q.t==='num'||q.t==='str')h+='<div class="tc" style="height:44px;font:900 32px Roboto;margin:2px 0;color:#ffd75e;letter-spacing:.08em">'+esc(P.cur)+'<span style="opacity:.4">|</span></div>'+(q.t==='num'?keypad([[7,'7'],[8,'8'],[9,'9'],[4,'4'],[5,'5'],[6,'6'],[1,'1'],[2,'2'],[3,'3'],['-','−'],[0,'0'],['.','.'],['back','Delete','neg'],['enter','OK','pri']],3):keypad([[1,'1'],[2,'2'],[3,'3'],[4,'4'],[5,'5'],[6,'6'],[7,'7'],[8,'8'],[9,'9'],['back','Delete','neg'],[0,'0'],['enter','OK','pri']],3));
 else h+='<div class="tc" style="height:44px;font:900 30px Roboto;letter-spacing:.06em;margin:2px 0;color:#ffd75e">'+esc(wup(P.cur))+'<span style="opacity:.4">|</span></div><div style="flex:1"></div>'+kbd({});
 K_set('<div style="display:flex;flex-direction:column;height:100%;overflow:auto">'+h+'</div>');K_ctl([['skip','⏭','Skip']].concat(ST.mode==='zen'?[['fin','🏁','Finish']]:[]))}
function done(){if(ST.mode==='ten'&&P.r>=10)return true;return false}
function good(){P.s+=P.L;P.cor++;P.L++;hud();toast('✔ Correct');if(done())return lock(500,fin);lock(550,nr)}
function bad(a){P.miss++;if(ST.mode==='lives')P.L=Math.max(+ST.lv,P.L-1);toast('✖ '+String(a||'Wrong').replace(/<[^>]*>/g,''));hud();if(ST.mode==='climb'||(ST.mode==='lives'&&P.miss>=3)){P.over=1;return lock(900,fin)}if(done())return lock(1000,fin);lock(ST.mode==='zen'?1400:1100,nr)}
function same(a,b){if(a.length!==b.length)return false;a=a.slice().sort(function(x,y){return x-y});b=b.slice().sort(function(x,y){return x-y});for(var i=0;i<a.length;i++)if(a[i]!==b[i])return false;return true}
function act(d){if(P.over||K.busy)return;var q=P.q;
 if(d.a==='fin'){fin();return}
 if(d.a==='skip'){if(P.ph==='show'){P.sid++;ask();return}if(P.ph==='ask'){bad(q.rv||'Skipped')}return}
 if(P.ph!=='ask')return;
 if(d.a==='o'){var v=q.o[+d.v];if(v===String(q.a))good();else bad(q.rv||'Answer: '+q.a);return}
 if(d.a==='c'){var i=+d.v,k=P.sel.indexOf(i);if(k>=0)P.sel.splice(k,1);else P.sel.push(i);ask();if(P.sel.length>=q.set.length){if(same(P.sel,q.set))good();else bad(q.rv||'Not quite')}return}
 if(d.a==='s'){var i2=+d.v;if(i2===q.ord[P.pos]){P.pos++;P.lit.push(i2);if(q.keepLit)ask();if(P.pos>=q.ord.length)good()}else bad(q.rv||'Wrong order');return}
 if(d.a!=='k')return;var v2=d.v;
 if(q.t==='num'){if(v2==='back'){P.cur=P.cur.slice(0,-1);ask()}else if(v2==='enter'){if(P.cur===''||P.cur==='-')return;if(Math.abs(parseFloat(P.cur)-q.a)<1e-9)good();else bad('Answer: '+q.a)}else if(P.cur.length<9&&String(v2).length===1){if(v2==='-'&&P.cur.length)return;if(v2==='.'&&P.cur.indexOf('.')>=0)return;P.cur+=v2;ask()}}
 else if(q.t==='str'){if(v2==='back'){P.cur=P.cur.slice(0,-1);ask()}else if(v2==='enter'){if(!P.cur)return;if(P.cur===String(q.a))good();else bad('Answer: '+q.a)}else if(P.cur.length<14&&/^\d$/.test(String(v2))){P.cur+=v2;ask()}}
 else if(q.t==='text'){if(v2==='back'){P.cur=P.cur.slice(0,-1);ask()}else if(v2==='enter'){if(!P.cur)return;if(P.cur===String(q.a).toLowerCase())good();else bad('Answer: '+wup(String(q.a)))}else if(P.cur.length<14){P.cur+=v2;ask()}}}
function fin(){P.over=1;var sub=P.cor+' rounds correct · '+P.miss+' missed · reached level '+P.L;K_end(ST.mode==='climb'||ST.mode==='lives'?'Run over':ST.mode==='ten'?'Ten rounds done':'Finished',sub,true,P.s,400,true)}

MG({id:'mcard',name:'Card Recall',emoji:'🂡',tag:'Memorise a run of cards and replay the order.',
 opts:[{g:'Variant',k:'d',l:'Replay',v:[['f','Same order'],['b','Reverse order']],def:'f'},{g:'Variant',k:'w',l:'Shown',v:[['o','One by one'],['a','All at once']],def:'o'},{g:'Board',k:'x',l:'Cards',v:[['f','Any card'],['n','Number cards only'],['p','Picture cards only']],def:'f'}],
 how:'<p>A run of cards is shown. Your hand is then laid out shuffled; tap the cards in the order they appeared (or reversed).</p>',
 gen:function(L){var d=deck();if(ST.x==='n')d=d.filter(function(c){return !isNaN(+c.r)});if(ST.x==='p')d=d.filter(function(c){return isNaN(+c.r)});var n=Math.min(9,2+Math.ceil(L*.6)),cs=sample(d,n),sh=shuf(cs.slice()),ord=cs.map(function(c){return sh.indexOf(c)});if(ST.d==='b')ord.reverse();
  var q={t:'seq',items:sh.map(cardH),cols:n>6?5:n>3?4:n,ord:ord,keepLit:1,fs2:18,cs:62,ch:50,ar:'3/4',p:ST.d==='f'?'Tap the cards in order':'Tap them in REVERSE order'};
  if(ST.w==='o'){q.stream=cs.map(cardH);q.each=1000;q.sfs=54}else{q.show='<div class="tc" style="margin:14px 4px;line-height:2.4">'+cs.map(cardH).join(' ')+'</div>';q.ms=900*n+900}return q}});
