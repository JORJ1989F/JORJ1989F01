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


/* ---- Snakes & Ladders: the rules of PlaySomething! Beta, with up to four players, on a printed board ---- */
var SETS={classic:{n:100,sn:{16:6,47:26,49:11,56:53,62:19,64:60,87:24,93:73,95:75,98:78},ld:{1:38,4:14,9:31,21:42,28:84,36:44,51:67,71:91,80:100}},mini:{n:50,sn:{14:4,23:8,31:11,38:19,44:25,48:30},ld:{2:15,6:24,12:33,20:39,27:46}},chaos:{n:100,sn:{12:2,20:5,27:8,35:14,41:22,48:28,55:30,60:36,66:42,72:50,79:56,85:60,91:68,96:70,99:40},ld:{3:25,7:34,13:46,17:39,22:63,32:58,38:78,45:67,52:88,57:92,61:99}}};
var S=null,CPU=['You','Robo','Pixel','Turbo'],MEN=['Red','Blue','Yellow','Green'],MC=['#d5182a','#2c62cf','#efb324','#27a04f'];
var G={id:'snakes',name:'Snakes & Ladders',emoji:'🐍',tag:'Roll, climb ladders and slide down snakes in this race to the top.',
 opts:[{g:'Board',k:'board',l:'Board',v:[['classic','Classic 100'],['mini','Mini 50'],['chaos','Chaos 100']],def:'classic'},{g:'Players',k:'opp',l:'Who plays',v:[['c1','1 computer'],['c2','2 computers'],['c3','3 computers'],['h2','2 people'],['h3','3 people'],['h4','4 people']],def:'c1'},{g:'Rules',k:'dice',l:'Dice',v:[[1,'One die'],[2,'Two dice']],def:1},{g:'Rules',k:'fin',l:'Finish',v:[['exact','Exact roll'],['over','Overshoot wins'],['bounce','Bounce back']],def:'exact'}],
 key:function(s){return s.board+' '+s.dice+'d '+s.fin+' '+s.opp},unit:'turns',low:true,
 how:'<p>Press <b>Roll</b> or tap the board to throw the dice. Land at the bottom of a ladder to climb it; land on the head of a snake to slide down.</p><p><b>Board</b>: classic 100, quick 50, or chaos with more snakes. <b>Finish</b>: an exact roll is needed, overshooting wins too, or you bounce back from the end. <b>Dice</b>: one or two; a 6 (or doubles with two dice) rolls again. One space before the end, a single 1 on either of two dice is enough. Play against one to three computers or with two to four people on this screen.</p>',start:start,act:act};
function start(){var hum=String(ST.opp).charAt(0)==='h',k=+String(ST.opp).charAt(1)||1,n=hum?k:k+1;S={set:SETS[ST.board]||SETS.classic,n:n,hum:hum,pos:[],see:[],way:[],go:[],cur:0,d:+ST.dice===2?[0,0]:[0],turns:1,busy:false,win:-1,msg:''};for(var i=0;i<n;i++){S.pos.push(0);S.see.push(0);S.way.push('');S.go.push(0)}S.msg=whose();render()}
function nm(i){return S.hum?MEN[i]:CPU[i]}
function whose(){return S.hum?nm(S.cur)+', your turn to roll':S.cur?nm(S.cur)+' rolls':'Your turn, roll the dice'}
function render(){var sp=S.set,W=430,H=Math.round(W*(.08+sp.n/10*.092)),same={},seen={},men='';S.pos.forEach(function(p){same[p]=(same[p]||0)+1});
  S.pos.forEach(function(p,i){var k=seen[p]=(seen[p]||0)+1;men+='<i data-prop="man" data-k="m'+i+'" data-c="'+i+'" data-at="'+p+'" data-slot="'+(k-1)+'" data-of="'+same[p]+'" data-way="'+S.way[i]+'" data-go="'+S.go[i]+'"'+(S.cur===i&&S.win<0?' data-on="1"':'')+'></i>'});
  K_set('<div id="kmsg">'+S.msg+'</div><div class="bgame sl"><div class="bd" data-a="roll" role="button" title="Roll" data-prop="board" data-k="snakes" data-spec=\''+JSON.stringify(sp)+'\' style="width:'+W+'px;height:'+H+'px"></div><div class="bside"><div class="drow">'+S.d.map(function(v){return die(v,72,'')}).join('')+'</div><div class="pls">'+S.see.map(function(p,i){return '<div class="pl'+(S.cur===i&&S.win<0?' now':'')+(S.win===i?' won':'')+'" style="--c:'+MC[i]+'"><b>'+nm(i)+'</b><em>'+(p||'Start')+'</em></div>'}).join('')+'</div></div></div><div hidden>'+men+'</div>');
  K_hud([[S.hum?nm(0):'You',S.see[0]||'Start'],[S.n>2?'Leader':nm(1),S.n>2?Math.max.apply(0,S.see)||'Start':S.see[1]||'Start'],['Turns',S.turns]]);K_ctl([['roll','','Roll'+(S.hum?' for '+nm(S.cur).toLowerCase():''),S.busy||S.win>=0||!S.hum&&S.cur!==0,1]])}
function throwDice(){var who=S.cur;S.busy=true;S.msg=nm(who)+(!S.hum&&!who?' roll':' rolls');tumble(S.d,true,render,function(){render();later(780,function(){walk(who)})})}
function glideT(a,b){return 520+13*Math.abs(a-b)}
function walk(who){var a=S.d[0],b=S.d[1]||0,r=a+b,N=S.set.n,p=S.pos[who],np=p+r,way=[],T=160,i,again=S.d.length===2?a===b:a===6,m=nm(who)+' rolled '+(b?a+' and '+b:r),to;
  if(np>N&&ST.fin==='exact'){again=false;if(b&&N-p===1&&(a===1||b===1)){np=N;r=1}else{np=p;m+=', but needs exactly '+(N-p);if(S.set.sn[p]){to=S.set.sn[p];way.push('s'+to);T+=glideT(p,to);m+=' and slips down the snake to '+to;np=to;S.pos[who]=np;S.way[who]=way.join(',');S.go[who]++}}}else if(np>N&&ST.fin==='over')np=N;
  if(np>p){for(i=p+1;i<=Math.min(np,N);i++)way.push('h'+i);if(np>N){to=N-(np-N);for(i=N-1;i>=to;i--)way.push('h'+i);np=to}T+=way.length*170;
    if(np!==N&&S.set.ld[np]){to=S.set.ld[np];way.push('l'+to);T+=glideT(np,to);m+=', up the ladder to '+to;np=to}else if(np!==N&&S.set.sn[np]){to=S.set.sn[np];way.push('s'+to);T+=glideT(np,to);m+=', down the snake to '+to;np=to}
    S.pos[who]=np;S.way[who]=way.join(',');S.go[who]++}
  S.msg=m;render();later(T+160,function(){S.see[who]=np;
    if(np===N){S.win=who;S.msg=m+'. '+(!S.hum&&!who?'You win!':nm(who)+' wins!');render();K_end(!S.hum&&!who?'You win!':nm(who)+' wins','Reached '+N+' in '+S.turns+' turns.',!S.hum&&!who,!S.hum&&!who?S.turns:null,900);return}
    if(again){S.msg=m+'. Roll again';S.busy=!S.hum&&who>0;render();if(S.busy)later(700,throwDice);return}
    render();later(np===p?900:350,function(){S.cur=(who+1)%S.n;if(!S.cur)S.turns++;S.busy=!S.hum&&S.cur>0;S.msg=(S.hum||S.cur?m+'. ':'')+whose();if(!S.hum&&!S.cur)S.msg=whose();render();if(S.busy)later(650,throwDice)})})}
function act(d){if(d.a==='roll'&&!S.busy&&!K.busy&&S.win<0&&(S.hum||!S.cur))throwDice()}

K_run(G);
