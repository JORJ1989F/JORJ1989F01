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
var G={id:'dbingo',name:'Dice Bingo',emoji:'🎰',tag:'Roll two dice, mark your card, race the CPU to complete lines.',
 opts:[{g:'Variant',k:'n',l:'Card size',v:[[3,'3×3'],[4,'4×4'],[5,'5×5']],def:4},{g:'Variant',k:'goal',l:'To win',v:[[1,'One line'],[2,'Two lines'],[9,'Blackout']],def:1},{g:'Variant',k:'mark',l:'A roll marks',v:[['sum','The total'],['any','Total or either die']],def:'sum'},{g:'Settings',k:'free',l:'Free centre',v:[[0,'No'],[1,'Yes']],def:0},{g:'Settings',k:'diag',l:'Diagonals count',v:[[1,'Yes'],[0,'No']],def:1}],
 key:function(s){return s.n+'x'+s.n+' g'+s.goal+' '+s.mark+' f'+s.free+' d'+s.diag},unit:'turns',low:true,
 how:'<p>Both cards have numbers from 2 to 12. Each turn two dice are rolled for everyone: the <b>total</b> (or, in the variant, either die) lets you mark <b>one</b> matching number on your card. If several match, you choose.</p><p>Complete the required lines (rows, columns and optionally diagonals) before the CPU. If you both finish on the same roll it\'s a draw. Fewer rolls is a better record.</p>',start:start,act:act};
function card(){var n=ST.n,a=[];for(var i=0;i<n*n;i++)a.push({v:2+R(11),m:false});if(ST.free&&n%2){a[(n*n-1)/2].m=true;a[(n*n-1)/2].f=true}return a}
function lines(){var n=ST.n,L=[];for(var i=0;i<n;i++){var r=[],c=[];for(var j=0;j<n;j++){r.push(i*n+j);c.push(j*n+i)}L.push(r,c)}if(ST.diag){var d1=[],d2=[];for(i=0;i<n;i++){d1.push(i*n+i);d2.push(i*n+n-1-i)}L.push(d1,d2)}return L}
function nlines(c){return ST.goal===9?(c.every(function(x){return x.m})?9:0):lines().filter(function(l){return l.every(function(i){return c[i].m})}).length}
function start(){P={c:[card(),card()],d:[0,0],t:0,stage:'roll',msg:'Roll the dice!',cand:[]};render()}
function vals(){var s=P.d[0]+P.d[1],v=[s];if(ST.mark==='any'){v.push(P.d[0],P.d[1])}return v}
function render(){var n=ST.n,s=Math.min(54,Math.floor(300/n)-4),h='<div id="kmsg">'+P.msg+'</div><div class="drow">'+die(P.d[0],46,'sm')+die(P.d[1],46,'sm')+'</div>';
  [1,0].forEach(function(w){var big=w===0,sz=big?s:Math.floor(s*.55);h+='<div style="font-size:12px;font-weight:800;margin-top:4px">'+(w?'CPU':'You')+' — '+nlines(P.c[w])+'/'+(ST.goal===9?1:ST.goal)+'</div><div style="display:grid;grid-template-columns:repeat('+n+','+sz+'px);gap:3px">';
    P.c[w].forEach(function(x,i){var cand=big&&P.stage==='pick'&&!x.m&&P.cand.indexOf(x.v)>=0;h+='<div '+(cand?'data-a="m" data-i="'+i+'" ':'')+'style="width:'+sz+'px;height:'+sz+'px;border-radius:8px;display:flex;align-items:center;justify-content:center;font:900 '+Math.round(sz*.46)+'px Arial;'+(x.m?'background:'+(big?'#ffd75e':'#ff8a8a')+';color:#1d1a33':'background:rgba(255,255,255,.12)')+';'+(cand?'outline:3px solid #7dffb0;cursor:pointer':'')+'">'+(x.f?'★':x.v)+'</div>'});h+='</div>'});
  K_set(h);K_hud([['Roll',P.t],['Your lines',nlines(P.c[0])],['CPU lines',nlines(P.c[1])]]);K_ctl([['roll','🎲','Roll',P.stage!=='roll'||K.busy,1]])}
function aiMark(){var c=P.c[1],v=vals(),best=null,bs=-1;c.forEach(function(x,i){if(x.m||v.indexOf(x.v)<0)return;x.m=true;var sc=nlines(c)*100+c.filter(function(y){return y.m}).length+Math.random();x.m=false;if(sc>bs){bs=sc;best=i}});if(best!==null)c[best].m=true}
function finish(){var a=nlines(P.c[0])>=(ST.goal===9?9:ST.goal),b=nlines(P.c[1])>=(ST.goal===9?9:ST.goal);render();
  if(a||b){K_end(a&&b?'Draw':a?'BINGO! 🎰':'CPU wins','Finished after '+P.t+' rolls.',a&&!b,P.t,500,false);return}P.stage='roll';P.msg='Roll again';render()}
function act(d){if(K.busy||K.over)return;
  if(d.a==='roll'&&P.stage==='roll'){P.t++;P.d=[1,1];P.stage='rolling';tumble(P.d,true,render,function(){var v=vals();P.cand=v;var opts=P.c[0].filter(function(x){return !x.m&&v.indexOf(x.v)>=0});P.msg='Total '+(P.d[0]+P.d[1]);
    if(!opts.length){P.msg+=' — no match';aiMark();later(500,finish)}else if(opts.length===1||opts.every(function(x){return x.v===opts[0].v})&&false){opts[0].m=true;aiMark();later(300,finish)}else{P.stage='pick';P.msg+=' — pick a square';render()}})}
  else if(d.a==='m'&&P.stage==='pick'){var x=P.c[0][+d.i];if(!x||x.m)return;x.m=true;P.stage='wait';aiMark();later(250,finish)}}
/* ---- on the 3D table: two paper cards, two dice and a dabber for each player ---- */
function sheetB(s,k){var a=s.v?k?[.01,0,.5,.075]:[.08,.62,.84,.095]:k?[.69,.085,.3,.06]:[.005,0,.455,.08],m=a[2]*.035,q=(a[2]-m*2)/s.n;return {x:a[0],y:a[1],w:a[2],hd:a[3],m:m,q:q}}
function start(){P={c:[card(),card()],d:[0,0],t:0,id:(P&&P.id||0)+1,hold:0,stage:'roll',msg:'Roll the dice',cand:[]};render()}
function render(){var n=ST.n,v=innerHeight>innerWidth?1:0,W=v?400:900,sp={n:n,v:v,f:ST.free&&n%2?1:0,c:P.c.map(function(c){return c.map(function(x){return x.v})})},h='',mk='',at=function(x,y,t){return '<div class="kd" style="left:'+x*W+'px;top:'+y*W+'px">'+t+'</div>'},sum=P.d[0]+P.d[1],show=P.stage!=='roll'&&P.stage!=='rolling'&&sum;
  P.c.forEach(function(c,k){var S=sheetB(sp,k),x0=(S.x+S.m)*W,y0=(S.y+S.hd+S.m*.5)*W,q=S.q*W;c.forEach(function(x,i){if(x.m&&!x.f)mk+='<i data-prop="mark" data-t="dab" data-c="'+k+'" data-by="d'+k+'" data-k="'+P.id+'_'+(k*100+i)+'" data-at="'+(k*100+i)+'"></i>';
      if(!k&&P.stage==='pick'&&!x.m&&P.cand.indexOf(x.v)>=0)h+='<div class="cl can qc" role="button" title="Mark '+x.v+'" data-a="m" data-i="'+i+'" style="left:'+(x0+i%n*q)+'px;top:'+(y0+Math.floor(i/n)*q)+'px;width:'+q+'px;height:'+q+'px"></div>'});
    if(ST.goal!==9&&!P.hold)lines().forEach(function(l){if(!l.every(function(i){return c[i].m}))return;var a=l[0],b=l[n-1],X=function(i){return x0+(i%n+.5)*q},Y=function(i){return y0+(Math.floor(i/n)+.5)*q},dx=X(b)-X(a),dy=Y(b)-Y(a),len=Math.sqrt(dx*dx+dy*dy)+q*.8;h+='<div class="bline" style="left:'+(X(a)+X(b))/2+'px;top:'+(Y(a)+Y(b))/2+'px;width:'+len+'px;height:'+q*.78+'px;transform:translate(-50%,-50%) rotate('+Math.atan2(dy,dx)+'rad)"></div>'})});
  var tool=function(k,l,yaw){return '<i class="btool" data-prop="tool" data-kind="dabber" data-k="d'+k+'" data-c="'+k+'" data-yaw="'+yaw+'" style="width:'+l+'px"></i>'},two='<div class="drow">'+die(P.d[0],v?64:66,'')+die(P.d[1],v?64:66,'')+'</div>',say=show?'<div class="btot"><b>'+sum+'</b></div>':'';
  K_set('<div id="kmsg">'+P.msg+'</div><div class="dbw" style="width:'+W+'px;height:'+Math.round(W*(v?1.56:.54))+'px"><div class="bd" data-prop="board" data-k="dbingo" data-spec=\''+JSON.stringify(sp)+'\' style="position:absolute;inset:0;cursor:default">'+h+'</div>'+(v?at(.755,.1,two)+at(.755,.238,say)+at(.755,.365,tool(1,122,.22))+at(.755,.508,tool(0,122,-.16)):at(.5755,.12,two)+at(.5755,.25,say)+at(.5755,.42,tool(0,150,-.28))+at(.84,.495,tool(1,140,.08)))+'</div><div hidden>'+mk+'</div>');
  K_hud([['Rolls',P.t],['Your lines',nlines(P.c[0])],['Robo',nlines(P.c[1])]]);K_ctl([['roll','','Roll',P.stage!=='roll'||P.hold||K.busy||K.over,1]])}
function finish(){P.hold=0;var g=ST.goal===9?9:ST.goal,a=nlines(P.c[0])>=g,b=nlines(P.c[1])>=g;if(a||b){P.stage='over';P.msg=a&&b?'Both cards are complete':a?'Bingo!':'Robo has bingo';K_end(a&&b?'A draw':a?'You win, bingo!':'Robo wins','Finished after '+P.t+(P.t===1?' roll.':' rolls.'),a&&!b,P.t,1500,false);render();return}P.stage='roll';P.msg='Roll again';render()}
function orList(l){return l.length<2?String(l[0]):l.slice(0,-1).join(', ')+' or '+l[l.length-1]}
function act(d){if(K.busy||K.over||P.hold)return;
  if(d.a==='roll'&&P.stage==='roll'){P.t++;P.d=[1,1];P.stage='rolling';P.msg='The dice are rolling';P.hold=1;tumble(P.d,true,render,function(){render();later(780,function(){var v=vals().filter(function(x,i,l){return l.indexOf(x)===i});P.cand=v;var o=P.c[0].filter(function(x){return !x.m&&v.indexOf(x.v)>=0});
    if(!o.length){P.stage='wait';P.msg='No '+orList(v)+' left on your card';aiMark();render();later(900,finish)}else if(o.length===1){P.stage='wait';o[0].m=true;P.msg='You mark '+o[0].v;aiMark();render();later(900,finish)}else{P.stage='pick';P.hold=0;P.msg='Mark '+orList(v.filter(function(x){return o.some(function(y){return y.v===x})}))+', choose a square';render()}})})}
  else if(d.a==='m'&&P.stage==='pick'){var x=P.c[0][+d.i];if(!x||x.m||P.cand.indexOf(x.v)<0)return;x.m=true;P.stage='wait';P.hold=1;P.msg='You mark '+x.v;aiMark();render();later(900,finish)}}

K_run(G);
