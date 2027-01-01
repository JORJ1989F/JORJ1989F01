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
var COL=['#ff5d6c','#4aa3ff','#ffd75e','#4cd07a'],SLOT={2:[0,20],3:[0,13,26],4:[0,10,20,30]},LEN=40;
var G={id:'ludo',name:'Dice Race Ludo',emoji:'🏁',tag:'Race your tokens round the ring and home. Roll a six to start.',
 opts:[{g:'Variant',k:'opp',l:'Opponents',v:[[1,'1'],[2,'2'],[3,'3']],def:1},{g:'Variant',k:'toks',l:'Tokens each',v:[[2,'2'],[3,'3'],[4,'4']],def:3},{g:'Variant',k:'enter',l:'Leaving the yard',v:[[6,'Need a six'],[0,'Any roll']],def:6},{g:'Settings',k:'exact',l:'Finishing',v:[[true,'Exact roll'],[false,'Any roll']],def:true},{g:'Settings',k:'cap',l:'Capturing',v:[[true,'On'],[false,'Off']],def:true},{g:'Settings',k:'extra',l:'Six rolls again',v:[[true,'Yes'],[false,'No']],def:true}],
 key:function(s){return s.opp+'o '+s.toks+'t e'+s.enter+(s.exact?' ex':'')+(s.cap?' cap':'')+(s.extra?' x6':'')},unit:'turns',low:true,
 how:'<p>Race all your tokens once around the ring and up your home lane. Tokens wait in the yard until you roll a <b>six</b> (or any number in the easy variant). Tap a highlighted token to move it by the dice roll.</p><p>Land on an opponent token to send it back to its yard (not on start squares). A six gives another roll. To finish you need the exact number for the last step (variant). First to bring all tokens home wins — fewer turns is better.</p>',start:start,act:act};
function start(){var n=ST.opp+1,sl=SLOT[n],pl=[];for(var i=0;i<n;i++){var t=[];for(var k=0;k<ST.toks;k++)t.push(-1);pl.push({n:i?'CPU '+i:'You',s:sl[i],c:COL[i],t:t})}P={pl:pl,cur:0,d:0,roll:0,turns:1,legal:[],msg:'Your turn — roll!',stage:'roll'};render()}
function ang(i){return Math.PI/2+(i/LEN)*2*Math.PI}
function posOf(pl,p,S,k,cnt){var c=S/2,Rr=S*.4,a,r;if(p<LEN){a=ang(pl.s+p);r=Rr}else{a=ang(pl.s+LEN-1);r=Rr*(1-.15*(p-LEN+1))}return [c+r*Math.cos(a),c+r*Math.sin(a)]}
function moveFor(pl,ti,roll){var p=pl.t[ti];if(p<0){if(ST.enter===6&&roll!==6)return null;return 0}var np=p+roll;if(np>LEN+3){if(ST.exact)return null;np=LEN+3}return np}
function legal(pi,roll){var out=[];P.pl[pi].t.forEach(function(p,i){if(p>=LEN+3)return;var np=moveFor(P.pl[pi],i,roll);if(np!=null&&np!==p)out.push(i)});return out}
function render(){var t=$('table'),S=380,h='<div id="kmsg">'+P.msg+'</div><div style="display:flex;align-items:center;gap:12px">'+die(P.roll||0,44,'')+'</div><div style="position:relative;width:'+S+'px;height:'+S+'px;margin:4px 0">';
  for(var i=0;i<LEN;i++){var a=ang(i),x=S/2+S*.4*Math.cos(a),y=S/2+S*.4*Math.sin(a),st=P.pl.findIndex(function(p){return p.s===i});h+='<div style="position:absolute;left:'+(x-7)+'px;top:'+(y-7)+'px;width:14px;height:14px;border-radius:50%;background:'+(st>=0?P.pl[st].c:'rgba(255,255,255,.22)')+(st>=0?';box-shadow:0 0 0 3px rgba(255,255,255,.4)':'')+'"></div>'}
  P.pl.forEach(function(pl){for(var k=1;k<=4;k++){var q=posOf(pl,LEN+k-1,S);h+='<div style="position:absolute;left:'+(q[0]-8)+'px;top:'+(q[1]-8)+'px;width:16px;height:16px;border-radius:4px;background:'+pl.c+';opacity:.35"></div>'}});
  var seen={};P.pl.forEach(function(pl,pi){pl.t.forEach(function(p,ti){if(p<0||p>=LEN+3)return;var q=posOf(pl,p,S),key=Math.round(q[0])+','+Math.round(q[1]),o=seen[key]=(seen[key]||0)+1,isL=pi===0&&P.stage==='pick'&&P.legal.indexOf(ti)>=0;
    h+='<div data-a="tok" data-i="'+ti+'" data-p="'+pi+'" style="position:absolute;left:'+(q[0]-12+(o-1)*5)+'px;top:'+(q[1]-12-(o-1)*5)+'px;width:24px;height:24px;border-radius:50%;background:radial-gradient(circle at 36% 30%,rgba(255,255,255,.85) 0 9%,rgba(255,255,255,0) 42%),radial-gradient(circle,transparent 42%,rgba(0,0,0,.34) 70%),'+pl.c+';border:3px solid '+(isL?'#fff':'rgba(0,0,0,.35)')+';box-shadow:0 4px 5px rgba(0,0,0,.6);'+(isL?'animation:pzp .6s infinite;cursor:pointer;z-index:5':'')+'"></div>'})});
  h+='</div><div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center">';
  P.pl.forEach(function(pl,pi){var yard=pl.t.map(function(p,ti){return p===-1?ti:-1}).filter(function(x){return x>=0}),home=pl.t.filter(function(p){return p>=LEN+3}).length;h+='<div style="padding:5px 9px;border-radius:10px;background:rgba(255,255,255,.1);font-size:11px;font-weight:800;'+(P.cur===pi?'outline:2px solid #ffd75e':'')+'">'+pl.n+' · yard '+yard.map(function(ti){var isL=pi===0&&P.stage==='pick'&&P.legal.indexOf(ti)>=0;return '<span data-a="tok" data-i="'+ti+'" data-p="'+pi+'" style="display:inline-block;width:14px;height:14px;border-radius:50%;background:'+pl.c+';vertical-align:middle;margin:0 1px;'+(isL?'outline:3px solid #fff;cursor:pointer':'')+'"></span>'}).join('')+' · home '+home+'</div>'});
  K_set(h+'</div>');K_hud([['Turns',P.turns],['Your home',P.pl[0].t.filter(function(p){return p>=LEN+3}).length+'/'+ST.toks],['Roll',P.roll||'–']]);K_ctl([['roll','🎲','Roll',P.cur!==0||P.stage!=='roll'||K.busy,1]])}
function doRoll(){var who=P.cur;P.seq=(P.seq||0)+1;P.stage='rolling';var a=[1];tumble(a,true,function(){P.roll=a[0];render()},function(){P.roll=a[0];P.legal=legal(who,P.roll);
  if(!P.legal.length){P.msg=P.pl[who].n+' rolled '+P.roll+' — no move';render();later(900,pass);return}
  if(who===0){if(P.legal.length===1){P.msg='Rolled '+P.roll;P.stage='pick';render();later(500,function(){apply(0,P.legal[0])})}else{P.stage='pick';P.msg='Rolled '+P.roll+' — tap a token to move';render()}}
  else{P.stage='ai';render();later(800,function(){apply(who,aiPick(who))})}})}
function aiPick(pi){var pl=P.pl[pi],best=null,bs=-1e9;P.legal.forEach(function(ti){var np=moveFor(pl,ti,P.roll),s=pl.t[ti]<0?30:pl.t[ti]/10;if(np>=LEN+3)s+=100;
  if(np<LEN&&ST.cap){var ab=(pl.s+np)%LEN;P.pl.forEach(function(o,oi){if(oi!==pi)o.t.forEach(function(q){if(q>=0&&q<LEN&&(o.s+q)%LEN===ab&&!P.pl.some(function(z){return z.s===ab}))s+=60})})}
  s+=Math.random();if(s>bs){bs=s;best=ti}});return best}
function apply(pi,ti){if(P.done===P.seq)return;P.done=P.seq;var pl=P.pl[pi],np=moveFor(pl,ti,P.roll);pl.t[ti]=np;var msg=pl.n+' moves';
  if(np<LEN&&ST.cap){var ab=(pl.s+np)%LEN;if(!P.pl.some(function(z){return z.s===ab})){P.pl.forEach(function(o,oi){if(oi===pi)return;o.t.forEach(function(q,k){if(q>=0&&q<LEN&&(o.s+q)%LEN===ab){o.t[k]=-1;msg+=' and captures '+o.n+'!'}})})}}
  P.msg=msg;P.stage='wait';render();
  if(pl.t.every(function(p){return p>=LEN+3})){K_end(pi===0?'You win! 🏁':pl.n+' wins',pi===0?'You finished in '+P.turns+' turns.':'They got home first.',pi===0,pi===0?P.turns:null,800);return}
  if(P.roll===6&&ST.extra){P.msg+=' · rolls again';later(900,function(){P.stage='roll';render();if(pi!==0)doRoll()});return}later(900,pass)}
function pass(){P.cur=(P.cur+1)%P.pl.length;if(P.cur===0)P.turns++;P.stage='roll';P.roll=0;P.legal=[];P.msg=P.cur===0?'Your turn — roll!':P.pl[P.cur].n+' rolls…';render();if(P.cur!==0)later(600,doRoll)}
function act(d){if(K.busy)return;if(d.a==='roll'&&P.cur===0&&P.stage==='roll')doRoll();else if(d.a==='tok'&&P.stage==='pick'&&+d.p===0&&P.legal.indexOf(+d.i)>=0){P.stage='wait';apply(0,+d.i)}}
/* ---- on the 3D table: a wooden board and real pawns that walk space by space ---- */
var MC=['#d5182a','#2c62cf','#efb324','#27a04f'],CP=['You','Robo','Pixel','Turbo'];
function start(){var n=ST.opp+1,sl=SLOT[n],pl=[];for(var i=0;i<n;i++){var t=[],w=[],g=[];for(var k=0;k<ST.toks;k++){t.push(-1);w.push('');g.push(0)}pl.push({n:CP[i],s:sl[i],c:MC[i],t:t,way:w,go:g})}P={pl:pl,cur:0,d:0,roll:0,turns:1,legal:[],msg:'Your turn, roll the die',stage:'roll',seq:0,done:-1};render()}
function spot(pi,p,ti){return p<0?200+pi*10+ti:p<LEN?(P.pl[pi].s+p)%LEN:p<LEN+3?100+pi*10+p-LEN:300+pi*10+ti}
/* the same places as on the board, for the finger */
function xy(id){var k=Math.floor(id%100/10),j=id%10,a=Math.PI/2+(id<100?id:P.pl[k].s+39)/40*2*Math.PI,r=id<100?.385:.385-(j+1)*.058;return [.5+Math.cos(a)*r,.5+Math.sin(a)*r]}
function yardXY(pi){var a=Math.PI/2+P.pl[pi].s/40*2*Math.PI,t=Math.floor((a+1e-6)/(Math.PI/2))*Math.PI/2+Math.PI/4,n=[t-Math.PI/2,t,t+Math.PI/2].sort(function(x,y){return Math.abs(x-a-1e-4)-Math.abs(y-a-1e-4)})[0];return [.5+(Math.cos(n)>0?1:-1)*.372,.5+(Math.sin(n)>0?1:-1)*.372]}
function render(){var W=440,same={},seen={},men='',hit='',pick=P.cur===0&&P.stage==='pick';
  P.pl.forEach(function(pl,pi){pl.t.forEach(function(p,ti){var id=spot(pi,p,ti);same[id]=(same[id]||0)+1})});
  P.pl.forEach(function(pl,pi){pl.t.forEach(function(p,ti){var id=spot(pi,p,ti),k=seen[id]=(seen[id]||0)+1,can=pick&&pi===0&&P.legal.indexOf(ti)>=0,q;men+='<i data-prop="man" data-k="p'+pi+'_'+ti+'" data-c="'+pi+'" data-at="'+id+'" data-slot="'+(k-1)+'" data-of="'+same[id]+'" data-way="'+pl.way[ti]+'" data-go="'+pl.go[ti]+'"'+(can?' data-on="1"':'')+'></i>';
    if(can){q=p<0?yardXY(0):xy(id);var s=p<0?.1:.085;hit+='<div class="cl" role="button" title="Move this pawn" data-a="tok" data-i="'+ti+'" data-p="0" style="left:'+(q[0]-s/2)*100+'%;top:'+(q[1]-s/2)*100+'%;width:'+s*100+'%;height:'+s*100+'%"></div>'}})});
  K_set('<div id="kmsg">'+P.msg+'</div><div class="bgame lu"><div class="bd" data-prop="board" data-k="ludo" data-spec=\''+JSON.stringify({s:P.pl.map(function(p){return p.s})})+'\' style="width:'+W+'px;height:'+W+'px">'+hit+'</div><div class="bside"><div class="drow">'+die(P.roll||0,72,'')+'</div><div class="pls">'+P.pl.map(function(pl,pi){var y=pl.t.filter(function(p){return p<0}).length,h=pl.t.filter(function(p){return p>=LEN+3}).length;return '<div class="pl'+(P.cur===pi&&!K.over?' now':'')+'" style="--c:'+MC[pi]+'"><b>'+pl.n+'<span>'+(y?y+' waiting, ':'')+(pl.t.length-y-h)+' on the way</span></b><em>'+h+'/'+pl.t.length+'</em></div>'}).join('')+'</div></div></div><div hidden>'+men+'</div>');
  K_hud([['Turns',P.turns],['Your home',P.pl[0].t.filter(function(p){return p>=LEN+3}).length+'/'+ST.toks],['Roll',P.roll||'-']]);K_ctl([['roll','','Roll',P.cur!==0||P.stage!=='roll'||K.busy,1]])}
function rolled(who){return (who?P.pl[who].n:'You')+' rolled '+P.roll}
function doRoll(){var who=P.cur;P.seq++;P.stage='rolling';P.msg=who?P.pl[who].n+' rolls':'You roll';var a=[1];tumble(a,true,function(){P.roll=a[0];render()},function(){P.roll=a[0];render();later(760,function(){P.legal=legal(who,P.roll);
  if(!P.legal.length){P.msg=rolled(who)+', no move';render();later(950,pass);return}
  P.msg=rolled(who);if(who===0){P.stage='pick';if(P.legal.length===1||P.legal.every(function(i){return P.pl[0].t[i]===P.pl[0].t[P.legal[0]]})){render();later(260,function(){apply(0,P.legal[0])})}else{P.msg+=', tap a glowing pawn to move it';render()}}
  else{P.stage='ai';render();later(420,function(){apply(who,aiPick(who))})}})})}
function apply(pi,ti){if(P.done===P.seq)return;P.done=P.seq;var pl=P.pl[pi],from=pl.t[ti],np=moveFor(pl,ti,P.roll),way=[],i,T;
  if(from<0)way.push('j'+spot(pi,np,ti));else for(i=from+1;i<=np;i++)way.push('h'+spot(pi,i,ti));T=(from<0?640:way.length*170)+190;pl.t[ti]=np;pl.way[ti]=way.join(',');pl.go[ti]++;P.stage='wait';P.msg=rolled(pi)+(from<0?' and '+(pi?'starts':'start')+' a pawn':'');render();
  later(T,function(){var hitN='';if(np<LEN&&ST.cap){var ab=(pl.s+np)%LEN;if(!P.pl.some(function(z){return z.s===ab}))P.pl.forEach(function(o,oi){if(oi===pi)return;o.t.forEach(function(q,k){if(q>=0&&q<LEN&&(o.s+q)%LEN===ab){o.t[k]=-1;o.way[k]='';hitN=o.n}})})}
    if(hitN)P.msg=(pi?pl.n+' sends ':'You send ')+(hitN==='You'?'your pawn':hitN)+' back to the yard!';else if(np>=LEN+3)P.msg=(pi?pl.n+' brings':'You bring')+' a pawn home';render();
    if(pl.t.every(function(p){return p>=LEN+3})){K_end(pi===0?'You win!':pl.n+' wins',pi===0?'You finished in '+P.turns+' turns.':'They got home first.',pi===0,pi===0?P.turns:null,1100);return}
    var wait=hitN?1000:np>=LEN+3?800:330;if(P.roll===6&&ST.extra){later(wait,function(){P.stage='roll';P.msg=(pi?pl.n+' rolls':'You roll')+' again after a six';render();if(pi!==0)later(500,doRoll)});return}later(wait,pass)})}
function pass(){P.cur=(P.cur+1)%P.pl.length;if(P.cur===0)P.turns++;P.stage='roll';P.legal=[];P.msg=P.cur===0?'Your turn, roll the die':P.pl[P.cur].n+' rolls';render();if(P.cur!==0)later(450,doRoll)}
function act(d){if(K.busy)return;if(d.a==='roll'&&P.cur===0&&P.stage==='roll')doRoll();else if(d.a==='tok'&&P.stage==='pick'&&+d.p===0&&P.legal.indexOf(+d.i)>=0){P.stage='wait';apply(0,+d.i)}}

K_run(G);
