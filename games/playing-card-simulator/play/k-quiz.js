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
function kbd(st,o){o=o||{};st=st||{};var h='<div class="kb">';KR.forEach(function(r,i){h+='<div class="kr">';if(i===2&&!o.noEnter)h+='<button class="kk w" data-a="k" data-v="enter">'+(o.enter||'⏎')+'</button>';r.split('').forEach(function(c){h+='<button class="kk'+(st[c]?' '+st[c]:'')+'" data-a="k" data-v="'+c+'">'+c+'</button>'});if(i===2&&!o.noBack)h+='<button class="kk w" data-a="k" data-v="back">⌫</button>';h+='</div>'});return h+'</div>'}
function physKey(fn){document.onkeydown=function(e){if(menuOpen||modalOpen||K.over||e.ctrlKey||e.metaKey||e.altKey)return;var k=e.key;if(/^[a-zA-Z]$/.test(k)){fn(k.toLowerCase());e.preventDefault()}else if(k==='Enter'){fn('enter');e.preventDefault()}else if(k==='Backspace'){fn('back');e.preventDefault()}}}
function tl(c,sz,cls,at,sty){return '<div class="wt '+(cls||'')+'" '+(at||'')+' style="width:'+sz+'px;height:'+sz+'px;font-size:'+Math.round(sz*.58)+'px;'+(sty||'')+'">'+(c?esc(c):'')+'</div>'}
function dayNum(){var d=new Date();return d.getFullYear()*372+d.getMonth()*31+d.getDate()}
function dpick(a,salt){var r=mulb(dayNum()*7+(salt||0));return a[Math.floor(r()*a.length)]}
function lock(ms,fn){K.busy=true;var e=K.ep;setTimeout(function(){if(e!==K.ep)return;K.busy=false;fn()},ms)}
function pts(n){return n<=3?1:n===4?2:n===5?4:n===6?7:n===7?11:n*2}
function shk(sel){document.querySelectorAll(sel).forEach(function(e){e.classList.remove('shk');void e.offsetWidth;e.classList.add('shk')})}
function bar(p,col){return '<div class="pbar"><i style="width:'+Math.max(0,Math.min(100,p))+'%;'+(col?'background:'+col:'')+'"></i></div>'}

var CT=('Albania|Tirana|AL|E,Austria|Vienna|AT|E,Belgium|Brussels|BE|E,Bulgaria|Sofia|BG|E,Croatia|Zagreb|HR|E,Czechia|Prague|CZ|E,Denmark|Copenhagen|DK|E,Estonia|Tallinn|EE|E,Finland|Helsinki|FI|E,France|Paris|FR|E,Germany|Berlin|DE|E,Greece|Athens|GR|E,Hungary|Budapest|HU|E,Iceland|Reykjavik|IS|E,Ireland|Dublin|IE|E,Italy|Rome|IT|E,Latvia|Riga|LV|E,Lithuania|Vilnius|LT|E,Netherlands|Amsterdam|NL|E,Norway|Oslo|NO|E,Poland|Warsaw|PL|E,Portugal|Lisbon|PT|E,Romania|Bucharest|RO|E,Serbia|Belgrade|RS|E,Slovakia|Bratislava|SK|E,Slovenia|Ljubljana|SI|E,Spain|Madrid|ES|E,Sweden|Stockholm|SE|E,Switzerland|Bern|CH|E,Ukraine|Kyiv|UA|E,United Kingdom|London|GB|E,'+
'Afghanistan|Kabul|AF|A,Bangladesh|Dhaka|BD|A,Cambodia|Phnom Penh|KH|A,China|Beijing|CN|A,India|New Delhi|IN|A,Indonesia|Jakarta|ID|A,Iran|Tehran|IR|A,Iraq|Baghdad|IQ|A,Israel|Jerusalem|IL|A,Japan|Tokyo|JP|A,Jordan|Amman|JO|A,Kazakhstan|Astana|KZ|A,Kuwait|Kuwait City|KW|A,Laos|Vientiane|LA|A,Lebanon|Beirut|LB|A,Malaysia|Kuala Lumpur|MY|A,Mongolia|Ulaanbaatar|MN|A,Nepal|Kathmandu|NP|A,Pakistan|Islamabad|PK|A,Philippines|Manila|PH|A,Qatar|Doha|QA|A,Saudi Arabia|Riyadh|SA|A,Singapore|Singapore|SG|A,South Korea|Seoul|KR|A,Sri Lanka|Colombo|LK|A,Thailand|Bangkok|TH|A,Turkey|Ankara|TR|A,Vietnam|Hanoi|VN|A,'+
'Algeria|Algiers|DZ|F,Angola|Luanda|AO|F,Cameroon|Yaounde|CM|F,Egypt|Cairo|EG|F,Ethiopia|Addis Ababa|ET|F,Ghana|Accra|GH|F,Ivory Coast|Yamoussoukro|CI|F,Kenya|Nairobi|KE|F,Libya|Tripoli|LY|F,Madagascar|Antananarivo|MG|F,Mali|Bamako|ML|F,Morocco|Rabat|MA|F,Mozambique|Maputo|MZ|F,Namibia|Windhoek|NA|F,Nigeria|Abuja|NG|F,Rwanda|Kigali|RW|F,Senegal|Dakar|SN|F,South Africa|Pretoria|ZA|F,Sudan|Khartoum|SD|F,Tanzania|Dodoma|TZ|F,Tunisia|Tunis|TN|F,Uganda|Kampala|UG|F,Zambia|Lusaka|ZM|F,Zimbabwe|Harare|ZW|F,'+
'Canada|Ottawa|CA|N,Costa Rica|San Jose|CR|N,Cuba|Havana|CU|N,Dominican Republic|Santo Domingo|DO|N,El Salvador|San Salvador|SV|N,Guatemala|Guatemala City|GT|N,Haiti|Port-au-Prince|HT|N,Honduras|Tegucigalpa|HN|N,Jamaica|Kingston|JM|N,Mexico|Mexico City|MX|N,Nicaragua|Managua|NI|N,Panama|Panama City|PA|N,United States|Washington DC|US|N,'+
'Argentina|Buenos Aires|AR|S,Bolivia|Sucre|BO|S,Brazil|Brasilia|BR|S,Chile|Santiago|CL|S,Colombia|Bogota|CO|S,Ecuador|Quito|EC|S,Paraguay|Asuncion|PY|S,Peru|Lima|PE|S,Uruguay|Montevideo|UY|S,Venezuela|Caracas|VE|S,'+
'Australia|Canberra|AU|O,Fiji|Suva|FJ|O,New Zealand|Wellington|NZ|O,Papua New Guinea|Port Moresby|PG|O,Samoa|Apia|WS|O,Tonga|Nukualofa|TO|O').split(',').map(function(s){var a=s.split('|');return {n:a[0],c:a[1],i:a[2],k:a[3]}});
function flagOf(i){return String.fromCodePoint(127397+i.charCodeAt(0),127397+i.charCodeAt(1))}
var STS=('Alabama|Montgomery|AL,Alaska|Juneau|AK,Arizona|Phoenix|AZ,Arkansas|Little Rock|AR,California|Sacramento|CA,Colorado|Denver|CO,Connecticut|Hartford|CT,Delaware|Dover|DE,Florida|Tallahassee|FL,Georgia|Atlanta|GA,Hawaii|Honolulu|HI,Idaho|Boise|ID,Illinois|Springfield|IL,Indiana|Indianapolis|IN,Iowa|Des Moines|IA,Kansas|Topeka|KS,Kentucky|Frankfort|KY,Louisiana|Baton Rouge|LA,Maine|Augusta|ME,Maryland|Annapolis|MD,Massachusetts|Boston|MA,Michigan|Lansing|MI,Minnesota|Saint Paul|MN,Mississippi|Jackson|MS,Missouri|Jefferson City|MO,Montana|Helena|MT,Nebraska|Lincoln|NE,Nevada|Carson City|NV,New Hampshire|Concord|NH,New Jersey|Trenton|NJ,New Mexico|Santa Fe|NM,New York|Albany|NY,North Carolina|Raleigh|NC,North Dakota|Bismarck|ND,Ohio|Columbus|OH,Oklahoma|Oklahoma City|OK,Oregon|Salem|OR,Pennsylvania|Harrisburg|PA,Rhode Island|Providence|RI,South Carolina|Columbia|SC,South Dakota|Pierre|SD,Tennessee|Nashville|TN,Texas|Austin|TX,Utah|Salt Lake City|UT,Vermont|Montpelier|VT,Virginia|Richmond|VA,Washington|Olympia|WA,West Virginia|Charleston|WV,Wisconsin|Madison|WI,Wyoming|Cheyenne|WY').split(',').map(function(s){var a=s.split('|');return {n:a[0],c:a[1],a:a[2]}});
var ELS='H|Hydrogen,He|Helium,Li|Lithium,Be|Beryllium,B|Boron,C|Carbon,N|Nitrogen,O|Oxygen,F|Fluorine,Ne|Neon,Na|Sodium,Mg|Magnesium,Al|Aluminium,Si|Silicon,P|Phosphorus,S|Sulfur,Cl|Chlorine,Ar|Argon,K|Potassium,Ca|Calcium,Sc|Scandium,Ti|Titanium,V|Vanadium,Cr|Chromium,Mn|Manganese,Fe|Iron,Co|Cobalt,Ni|Nickel,Cu|Copper,Zn|Zinc,Ga|Gallium,Ge|Germanium,As|Arsenic,Se|Selenium,Br|Bromine,Kr|Krypton,Rb|Rubidium,Sr|Strontium,Y|Yttrium,Zr|Zirconium,Nb|Niobium,Mo|Molybdenum,Tc|Technetium,Ru|Ruthenium,Rh|Rhodium,Pd|Palladium,Ag|Silver,Cd|Cadmium,In|Indium,Sn|Tin,Sb|Antimony,Te|Tellurium,I|Iodine,Xe|Xenon'.split(',').map(function(s,i){var a=s.split('|');return {z:i+1,s:a[0],n:a[1]}});
var ANI=('🐶|Mammal|dog,🐱|Mammal|cat,🐘|Mammal|elephant,🦁|Mammal|lion,🐯|Mammal|tiger,🐻|Mammal|bear,🐼|Mammal|panda,🐨|Mammal|koala,🐵|Mammal|monkey,🐴|Mammal|horse,🐄|Mammal|cow,🐖|Mammal|pig,🐑|Mammal|sheep,🐰|Mammal|rabbit,🦊|Mammal|fox,🐺|Mammal|wolf,🦒|Mammal|giraffe,🦘|Mammal|kangaroo,🐬|Mammal|dolphin,🐋|Mammal|whale,🦇|Mammal|bat,🐿️|Mammal|squirrel,🦔|Mammal|hedgehog,'+
 '🐔|Bird|chicken,🦆|Bird|duck,🦉|Bird|owl,🦅|Bird|eagle,🐧|Bird|penguin,🦜|Bird|parrot,🦢|Bird|swan,🦩|Bird|flamingo,🦚|Bird|peacock,🕊️|Bird|dove,🐦|Bird|songbird,🦃|Bird|turkey,'+
 '🐍|Reptile|snake,🐢|Reptile|turtle,🦎|Reptile|lizard,🐊|Reptile|crocodile,🦖|Reptile|dinosaur,'+
 '🐟|Fish|fish,🐠|Fish|tropical fish,🐡|Fish|pufferfish,🦈|Fish|shark,'+
 '🐝|Insect|bee,🦋|Insect|butterfly,🐜|Insect|ant,🐞|Insect|ladybug,🦗|Insect|cricket,🪲|Insect|beetle,🦟|Insect|mosquito,'+
 '🐸|Amphibian|frog,🦎|Reptile|gecko').split(',').map(function(s){var a=s.split('|');return {e:a[0],c:a[1],n:a[2]}});
var COLS=[['Red','#e02020'],['Crimson','#a50e2e'],['Pink','#ff8fb8'],['Hot Pink','#ff2d95'],['Orange','#ff8a1f'],['Gold','#ffc400'],['Yellow','#ffe83a'],['Lime','#9be22a'],['Green','#25a244'],['Forest','#14532d'],['Teal','#13a89e'],['Cyan','#22d3ee'],['Sky Blue','#6cc4ff'],['Blue','#2a5bff'],['Navy','#14246b'],['Indigo','#4b2fb0'],['Purple','#8e3fd1'],['Violet','#b57bff'],['Magenta','#e11dc2'],['Brown','#7a4a21'],['Tan','#d2b48c'],['Maroon','#6e1423'],['Grey','#8a8f98'],['Black','#15151a'],['White','#f5f5f5'],['Olive','#7c8a1d'],['Coral','#ff7f66'],['Turquoise','#2fd6c0']];
var EMR=['🌧️🐱🐶|raining cats and dogs','🍰🚶|piece of cake','🐦🐦🪨|kill two birds with one stone','🧊🚢|break the ice','🏠🍎|apple of my eye','🌙🔵|once in a blue moon','🐘🏠|elephant in the room','💰🌳|money tree','🔥✈️|fire plane','☀️🌻|sunflower','🌈🏆|rainbow','🐝📖|spelling bee','🧠🌪️|brainstorm','🌽🐶|corn dog','🍯🌙|honeymoon','🔑🏠|house key','🦋🌸|butterfly garden','🎂🎈|birthday','🏖️☀️|beach day','⛄❄️|snowman','🚀🌙|moon rocket','🍕🧀|cheese pizza','🐟🍟|fish and chips','🔔🐄|cowbell','🌍✈️|world trip','🕷️🕸️|spider web','🎃👻|halloween','🎄🎁|christmas','⚽🥅|soccer goal','🏀🏆|basketball trophy','📚🐛|bookworm','⭐🐟|starfish','🌊🏄|surfing','🍎🥧|apple pie','🚗⛽|gas station','🛏️🌙|bedtime','☕🌅|morning coffee','🎸🎤|rock band','👑🦁|lion king','🐻🍯|bear honey','🌲🏕️|camping','📱🔋|phone battery','🎣🐟|fishing','🧁🍓|strawberry cupcake','🎹🎶|piano music','🌋🔥|volcano','🥶🏔️|cold mountain','🚪🔔|doorbell','🧲🧊|fridge magnet'].map(function(s){var a=s.split('|');return {e:a[0],a:a[1]}});
var MRS={a:'.-',b:'-...',c:'-.-.',d:'-..',e:'.',f:'..-.',g:'--.',h:'....',i:'..',j:'.---',k:'-.-',l:'.-..',m:'--',n:'-.',o:'---',p:'.--.',q:'--.-',r:'.-.',s:'...',t:'-',u:'..-',v:'...-',w:'.--',x:'-..-',y:'-.--',z:'--..','1':'.----','2':'..---','3':'...--','4':'....-','5':'.....','6':'-....','7':'--...','8':'---..','9':'----.','0':'-----'};
var NATO='Alfa,Bravo,Charlie,Delta,Echo,Foxtrot,Golf,Hotel,India,Juliett,Kilo,Lima,Mike,November,Oscar,Papa,Quebec,Romeo,Sierra,Tango,Uniform,Victor,Whiskey,X-ray,Yankee,Zulu'.split(',');

/* quiz engine */
var P=null,QD=null;
function pad2(n){return (n<10?'0':'')+n}
function uniq(a){var s={},r=[];a.forEach(function(x){if(!s[x]){s[x]=1;r.push(x)}});return r}
function mix(correct,pool,n){var o=[correct],t=0,p=shuf(pool.slice());for(var i=0;i<p.length&&o.length<n;i++)if(o.indexOf(p[i])<0&&p[i]!==correct)o.push(p[i]);return o}
function nopts(a,n,spread,fmt){fmt=fmt||function(x){return String(x)};var o=[a],t=0;while(o.length<n&&t<200){t++;var d=(1+R(Math.max(2,spread)))*(Math.random()<.5?-1:1),v=a+d;if(v<1&&a>=1)continue;if(o.indexOf(v)<0)o.push(v)}return o.map(fmt)}
function clockSVG(h,m,s){var c='<svg viewBox="0 0 120 120" style="width:'+(s||150)+'px;height:'+(s||150)+'px"><circle cx="60" cy="60" r="56" fill="#f4efe2" stroke="#ffd75e" stroke-width="4"/>';
 for(var i=0;i<12;i++){var a=i*30*Math.PI/180;c+='<line x1="'+(60+Math.sin(a)*47)+'" y1="'+(60-Math.cos(a)*47)+'" x2="'+(60+Math.sin(a)*52)+'" y2="'+(60-Math.cos(a)*52)+'" stroke="#333" stroke-width="3"/>';var n=i||12;c+='<text x="'+(60+Math.sin(a)*38)+'" y="'+(60-Math.cos(a)*38+4)+'" text-anchor="middle" font-size="11" font-weight="800" fill="#14171c" font-family="Roboto,Arial">'+n+'</text>'}
 var ha=((h%12)+m/60)*30*Math.PI/180,ma=m*6*Math.PI/180;
 c+='<line x1="60" y1="60" x2="'+(60+Math.sin(ha)*26)+'" y2="'+(60-Math.cos(ha)*26)+'" stroke="#14171c" stroke-width="5" stroke-linecap="round"/><line x1="60" y1="60" x2="'+(60+Math.sin(ma)*40)+'" y2="'+(60-Math.cos(ma)*40)+'" stroke="#c0392b" stroke-width="3" stroke-linecap="round"/><circle cx="60" cy="60" r="3" fill="#14171c"/></svg>';return c}
function QG(d){QD=d;
 var G={id:d.id,name:d.name,emoji:d.emoji,tag:d.tag,
  opts:[{g:'Variant',k:'mode',l:'Mode',v:[['timed','Timed 60 s'],['lives','Survival (3 lives)'],['race','Race 15'],['zen','Relaxed']],def:'timed'}].concat(d.opts),
  get low(){return ST.mode==='race'},key:function(s){return d.opts.map(function(o){return s[o.k]}).concat([s.mode]).join(' ')},
  fmt:function(v){return ST.mode==='race'?K_fmt(v):v+' correct'},
  how:d.how+'<p><b>Timed</b>: answer as many as you can in 60 seconds. <b>Survival</b>: three mistakes end the run. <b>Race</b>: 15 questions, each mistake adds 5 seconds. <b>Relaxed</b>: no clock; tap Finish when you are done.</p>',start:start,act:act};
 K_run(G)}
function start(){P={s:0,miss:0,st:0,best:0,t0:Date.now(),pen:0,over:0,q:null,cur:'',n:0};physKey(function(k){act({a:'k',v:k})});next();
 loop(function(){hudu();if(ST.mode==='timed'&&Date.now()-P.t0>=60000&&!P.over)fin()})}
function next(){var q=null;for(var t=0;t<8&&!q;t++){try{q=QD.gen()}catch(e){q=null}}if(!q){q={q:'Error',o:['OK'],a:'OK'}}
 if(q.o&&!q.keep)q.o=shuf(q.o.slice());P.q=q;P.cur='';P.n++;draw()}
function hudu(){var t=Math.floor((Date.now()-P.t0)/1000)+P.pen;K_hud([ST.mode==='race'?['Question',Math.min(15,P.s+1)+'/15']:['Correct',P.s],ST.mode==='timed'?['Left',Math.max(0,60-t)+'s']:ST.mode==='lives'?['Lives','❤️'.repeat(Math.max(0,3-P.miss))]:ST.mode==='race'?['Time',K_fmt(t)]:['Misses',P.miss],['Streak',P.st]])}
function draw(){var q=P.q,h='<div class="tc" id="kmsg" style="margin:8px 0 4px;opacity:.85;min-height:18px;font-weight:700">'+(q.p||'')+'</div><div class="tc qq" style="margin:4px 6px 10px;min-height:'+(q.h||60)+'px;display:flex;flex-direction:column;align-items:center;justify-content:center;font-weight:900;'+(q.fs?'font-size:'+q.fs+'px':'font-size:30px')+'">'+q.q+'</div>';
 if(q.o){var L=Math.max.apply(null,q.o.map(function(x){return String(x).replace(/<[^>]*>/g,'').length})),cols=q.cols||(q.o.length<=3&&L<=12?q.o.length:(L>18?1:2));
  h+='<div style="display:grid;grid-template-columns:repeat('+cols+',1fr);gap:8px;margin:0 8px">'+q.o.map(function(o,i){return '<button class="wbtn" data-a="o" data-v="'+i+'" style="font-size:'+(q.ofs||(L>14?15:L>8?18:22))+'px;min-height:'+(q.oh||54)+'px;min-width:0'+(cols>=5?';padding:10px 0':'')+'">'+o+'</button>'}).join('')+'</div>'}
 else if(q.typed==='num'){h+='<div class="tc" style="height:44px;font:900 32px Roboto;margin:2px 0;color:#ffd75e">'+esc(P.cur)+'<span style="opacity:.4">|</span></div>'+keypad([[7,'7'],[8,'8'],[9,'9'],[4,'4'],[5,'5'],[6,'6'],[1,'1'],[2,'2'],[3,'3'],['-','−'],[0,'0'],['.','.'],['back','⌫','neg'],['enter','OK','pri']],3)}
 else{h+='<div class="tc" style="height:44px;font:900 30px Roboto;letter-spacing:.06em;margin:2px 0;color:#ffd75e">'+esc(wup(P.cur))+'<span style="opacity:.4">|</span></div><div style="flex:1"></div>'+kbd({})}
 K_set('<div style="display:flex;flex-direction:column;height:100%;overflow:auto">'+h+'</div>');hudu();K_ctl([['skip','⏭','Skip']].concat(ST.mode==='zen'?[['fin','🏁','Finish']]:[]))}
function good(){P.s++;P.st++;if(P.st>P.best)P.best=P.st;if(ST.mode==='race'&&P.s>=15)return fin();toast('✔ Correct');lock(250,next)}
function bad(ans){P.miss++;P.st=0;if(ST.mode==='race')P.pen+=5;toast('✖ '+String(ans).replace(/<[^>]*>/g,''));if(ST.mode==='lives'&&P.miss>=3){P.over=1;hudu();return fin()}lock(ST.mode==='zen'?1400:1000,next)}
function act(d){if(P.over||K.busy)return;var q=P.q;
 if(d.a==='skip'){bad('Answer: '+(q.show||q.a));return}
 if(d.a==='fin'){fin();return}
 if(d.a==='o'){var v=q.o[+d.v];if(v===String(q.a))good();else bad('Answer: '+(q.show||q.a));return}
 if(d.a!=='k')return;var v2=d.v;
 if(q.typed==='num'){if(v2==='back'){P.cur=P.cur.slice(0,-1);draw()}else if(v2==='enter'){if(P.cur===''||P.cur==='-')return;var x=parseFloat(P.cur);if(Math.abs(x-q.a)<=(q.tol||1e-9))good();else bad('Answer: '+(q.show||q.a))}else if(P.cur.length<9&&(String(v2).length===1)){if(v2==='-'&&P.cur.length)return;if(v2==='.'&&P.cur.indexOf('.')>=0)return;P.cur+=v2;draw()}}
 else if(q.typed==='text'){if(v2==='back'){P.cur=P.cur.slice(0,-1);draw()}else if(v2==='enter'){var ok=q.acc?q.acc(P.cur):P.cur===String(q.a).toLowerCase();if(ok)good();else bad('Answer: '+(q.show||q.a))}else if(P.cur.length<20){P.cur+=v2;draw()}}}
function fin(){P.over=1;var t=Math.round((Date.now()-P.t0)/1000)+P.pen,sub=P.s+' correct · '+P.miss+' missed · best streak '+P.best;
 if(ST.mode==='race'){if(P.s>=15)K_end('Done! 🎓','15 answers in '+K_fmt(t)+' ('+P.miss+' missed)',true,t,400);else K_end('Game over',sub,false,null,400)}
 else K_end(ST.mode==='lives'?'Game over':ST.mode==='timed'?'Time!':'Finished',sub,true,P.s,400,true)}
