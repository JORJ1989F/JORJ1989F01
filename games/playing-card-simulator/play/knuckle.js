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
var G={id:'knuckle',name:'Knucklebones',emoji:'🦴',tag:'Stack matching dice in a column for big multipliers — and smash your rival\'s.',
 opts:[{g:'Variant',k:'cols',l:'Columns',v:[[3,'3'],[4,'4']],def:3},{g:'Variant',k:'rows',l:'Rows',v:[[3,'3'],[4,'4']],def:3},{g:'Variant',k:'smash',l:'Smashing',v:[[1,'On'],[0,'Off']],def:1},{g:'Settings',k:'ai',l:'Opponent',v:[['easy','Easy'],['norm','Normal'],['hard','Hard']],def:'norm'},{g:'Settings',k:'first',l:'First roll',v:[['you','You'],['cpu','CPU'],['rnd','Random']],def:'you'}],
 key:function(s){return s.cols+'x'+s.rows+' s'+s.smash+' '+s.ai},unit:'points',
 how:'<p>Each turn you roll one die and place it in a column on your side. A column\'s score is each die\'s value multiplied by how many matching dice it holds — two 4s score 16, three 4s score 36!</p><p>With <b>smashing</b> on, placing a die also destroys every die of the same value in the <b>opposite</b> column of your rival. The game ends when either grid is full; the higher total wins.</p>',start:start,act:act};
function cs(a){var c={},s=0;a.forEach(function(v){c[v]=(c[v]||0)+1});for(var v in c)s+=v*c[v]*c[v];return s}
function tot(g){return g.reduce(function(s,a){return s+cs(a)},0)}
function full(g){return g.every(function(a){return a.length>=ST.rows})}
function start(){var g=[[],[]];for(var s=0;s<2;s++)for(var c=0;c<ST.cols;c++)g[s].push([]);var f=ST.first==='you'?0:ST.first==='cpu'?1:R(2);P={g:g,turn:f,die:0,msg:'',stage:'roll'};render();if(f===1)later(600,roll)}
function colHtml(s,c,cl){var a=P.g[s][c],h='<div data-a="'+(s===0?'col':'x')+'" data-c="'+c+'" style="display:flex;flex-direction:'+(s===0?'column-reverse':'column')+';gap:3px;padding:4px;border-radius:10px;background:rgba(255,255,255,'+(P.stage==='place'&&s===0&&a.length<ST.rows?.2:.08)+');min-height:'+(ST.rows*38+10)+'px;width:44px;align-items:center;'+(s===0?'justify-content:flex-start':'')+'">';
  var cnt={};a.forEach(function(v){cnt[v]=(cnt[v]||0)+1});a.forEach(function(v){h+=die(v,34,'sm'+(cnt[v]>1?' held':''))});return h+'</div><div style="font-size:12px;font-weight:800;text-align:center">'+cs(a)+'</div>'}
function render(){var h='<div id="kmsg">'+P.msg+'</div>';
  [1,0].forEach(function(s){h+='<div style="font-size:12px;font-weight:800;margin-top:4px">'+(s?'CPU':'You')+' — '+tot(P.g[s])+'</div><div style="display:flex;gap:6px;justify-content:center;align-items:'+(s?'flex-start':'flex-end')+'">';
    for(var c=0;c<ST.cols;c++)h+='<div>'+(s===1?colHtml(1,c):colHtml(0,c))+'</div>';h+='</div>'});
  h+='<div class="drow" style="margin-top:6px">'+(P.die?die(P.die,52,P.turn===0?'held':'red'):'')+'</div>';K_set(h);K_hud([['You',tot(P.g[0])],['CPU',tot(P.g[1])],['Turn',P.turn===0?'You':'CPU']]);K_ctl([['roll','🎲','Roll',P.turn!==0||P.stage!=='roll'||K.busy,1]])}
function roll(){if(K.over)return;var who=P.turn,n=0,e=K.ep;K.busy=true;var iv=setInterval(function(){if(e!==K.ep){clearInterval(iv);return}P.die=1+R(6);render();if(++n>=5){clearInterval(iv);K.busy=false;if(who===0){P.stage='place';P.msg='Choose a column';render()}else later(350,aiPlace)}},70)}
function place(s,c,v){var a=P.g[s][c];if(a.length>=ST.rows)return false;a.push(v);if(ST.smash){var o=P.g[1-s][c],k=o.length;P.g[1-s][c]=o.filter(function(x){return x!==v});if(k!==P.g[1-s][c].length)P.msg=(s?'CPU':'You')+' smashed '+(k-P.g[1-s][c].length)+' die'+(k-P.g[1-s][c].length>1?'s':'')+'!'}return true}
function after(){P.die=0;if(full(P.g[0])||full(P.g[1])){render();var a=tot(P.g[0]),b=tot(P.g[1]);K_end(a>b?'You win! 🦴':a===b?'Draw':'CPU wins','You '+a+' · CPU '+b,a>b,a,600,true);return}
  P.turn=1-P.turn;P.stage='roll';render();if(P.turn===1)later(700,roll)}
function aiPlace(){var v=P.die,best=-1e9,opts=[];for(var c=0;c<ST.cols;c++){if(P.g[1][c].length>=ST.rows)continue;var mine=cs(P.g[1][c].concat([v]))-cs(P.g[1][c]),sm=ST.smash?P.g[0][c].filter(function(x){return x===v}).length*v*P.g[0][c].filter(function(x){return x===v}).length:0,sc=ST.ai==='easy'?Math.random()*10:ST.ai==='norm'?mine+sm+Math.random():mine+sm*1.2+(P.g[1][c].length===ST.rows-1?-1:0)+(ST.smash?-0.3*P.g[1][c].filter(function(x){return x!==v}).length*0:0)+Math.random()*.3;opts.push([sc,c])}
  opts.sort(function(a,b){return b[0]-a[0]});P.msg='';place(1,opts[0][1],v);render();later(700,after)}
function act(d){if(K.busy||K.over)return;if(d.a==='roll'&&P.turn===0&&P.stage==='roll')roll();
  else if(d.a==='col'&&P.turn===0&&P.stage==='place'){P.msg='';if(!place(0,+d.c,P.die))return;P.stage='wait';render();later(700,after)}}
/* ---- on the 3D table: a wooden tray with a pocket for every die ---- */
function grid(s,side){var p=s.v?Math.min(.86/s.c,.52/s.r):Math.min(.345/s.c,.37/s.r),w=p*s.c,h=p*s.r;return s.v?{p:p,x:.5-w/2,y:side?.6-h:.93,w:w,h:h}:{p:p,x:side?.985-.345/2-w/2-.01:.025+.345/2-w/2,y:.225-h/2,w:w,h:h}}
function render(){var v=innerHeight>innerWidth?1:0,W=v?400:900,sp={c:ST.cols,r:ST.rows,v:v},mid=v?[.5,.765]:[.5,.225],h='',put=function(x,y,d){return '<div class="kd" style="left:'+x*W+'px;top:'+y*W+'px">'+d+'</div>'};
  [1,0].forEach(function(side){var q=grid(sp,side),sz=Math.round(q.p*W*.64);P.g[side].forEach(function(a,c){var can=side===0&&P.turn===0&&P.stage==='place'&&a.length<ST.rows,n={};a.forEach(function(x){n[x]=(n[x]||0)+1});
      h+='<div class="cl'+(can?' can':'')+'"'+(can?' data-a="col" data-c="'+c+'" role="button" title="Put it in column '+(c+1)+'"':'')+' style="left:'+(q.x+c*q.p)*100+'%;top:'+q.y*W+'px;width:'+q.p*100+'%;height:'+q.h*W+'px"></div>';
      a.forEach(function(x,i){var j=v&&side?ST.rows-1-i:i;h+=put(q.x+(c+.5)*q.p,q.y+(j+.5)*q.p,die(x,sz,'sm'+(n[x]>1?' lit':''),'data-in=".45"'))});
      h+='<b class="ks" style="left:'+(q.x+(c+.5)*q.p)*100+'%;top:'+(v&&side?q.y*W-13:(q.y+q.h)*W+13)+'px">'+cs(a)+'</b>'});
    h+='<div class="kt'+(v?' up':'')+(P.turn===side&&!K.over?' now':'')+'" style="left:'+(v?q.x*50:(q.x+q.w/2)*100)+'%;top:'+(v?(q.y+q.h/2)*W:q.y*W-24)+'px">'+(side?'Robo':'You')+'<b>'+tot(P.g[side])+'</b></div>'});
  if(P.die)h+=put(mid[0],mid[1],die(P.die,Math.round(W*(v?.125:.088)),P.turn===0&&P.stage==='place'?'lit':'','data-in=".3"'));
  K_set('<div id="kmsg">'+P.msg+'</div><div class="bd kn3" data-prop="board" data-k="tray" data-spec=\''+JSON.stringify(sp)+'\' style="width:'+W+'px;height:'+Math.round(W*(v?1.5:.48))+'px">'+h+'</div>');K_hud([['You',tot(P.g[0])],['Robo',tot(P.g[1])],['Turn',P.turn===0?'You':'Robo']]);K_ctl([['roll','','Roll',P.turn!==0||P.stage!=='roll'||K.busy||P.hold,1]])}
function start(){var g=[[],[]];for(var s=0;s<2;s++)for(var c=0;c<ST.cols;c++)g[s].push([]);var f=ST.first==='you'?0:ST.first==='cpu'?1:R(2);P={g:g,turn:f,die:0,hold:0,msg:f?'Robo starts':'Your turn, roll the die',stage:'roll'};render();if(f===1)later(900,roll)}
function roll(){if(K.over||P.hold)return;var who=P.turn,n=0,e=K.ep;K.busy=true;P.hold=1;P.msg=who?'Robo rolls':'You roll';var iv=setInterval(function(){if(e!==K.ep){clearInterval(iv);return}P.die=1+R(6);render();if(++n>=5){clearInterval(iv);K.busy=false;render();later(760,function(){if(who===0){P.hold=0;P.stage='place';P.msg='You rolled '+P.die+', choose a column';render()}else{P.msg='Robo rolled '+P.die;render();later(260,aiPlace)}})}},70)}
function place(s,c,v){var a=P.g[s][c];if(a.length>=ST.rows)return false;a.push(v);P.die=0;if(ST.smash){var o=P.g[1-s][c],k=o.length;P.g[1-s][c]=o.filter(function(x){return x!==v});k-=P.g[1-s][c].length;if(k)P.msg=(s?'Robo knocks out ':'You knock out ')+(k>1?k+' dice':'a die')}return true}
function after(){P.die=0;P.hold=0;if(full(P.g[0])||full(P.g[1])){render();var a=tot(P.g[0]),b=tot(P.g[1]);K_end(a>b?'You win!':a===b?'A draw':'Robo wins','You '+a+', Robo '+b,a>b,a,900,true);return}P.turn=1-P.turn;P.stage='roll';if(!/knock/.test(P.msg))P.msg=P.turn?'Robo is next':'Your turn, roll the die';render();if(P.turn===1)later(600,roll)}
function act(d){if(K.busy||K.over||P.hold)return;if(d.a==='roll'&&P.turn===0&&P.stage==='roll')roll();else if(d.a==='col'&&P.turn===0&&P.stage==='place'){P.msg='You put it in column '+(+d.c+1);if(!place(0,+d.c,P.die))return;P.stage='wait';P.hold=1;render();later(800,after)}}

K_run(G);
