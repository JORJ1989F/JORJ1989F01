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
var G={id:'dice21',name:'Dice 21',emoji:'🂡',tag:'Blackjack with dice. Roll to the target without going over.',
 opts:[{g:'Variant',k:'tg',l:'Target',v:[[21,'21'],[31,'31'],[41,'41']],def:21},{g:'Variant',k:'per',l:'Dice per hit',v:[[1,'1'],[2,'2'],[3,'3']],def:1},{g:'Variant',k:'dealer',l:'Dealer stands at',v:[[-6,'Target −6 (soft)'],[-4,'Target −4'],[-2,'Target −2 (hard)']],def:-4},{g:'Settings',k:'hands',l:'Hands',v:[[5,'5'],[10,'10'],[20,'20']],def:10},{g:'Settings',k:'dbl',l:'Double down',v:[[1,'On'],[0,'Off']],def:1},{g:'Settings',k:'bet',l:'Bet',v:[[10,'10'],[20,'20'],[50,'50']],def:10}],
 key:function(s){return s.tg+' p'+s.per+' d'+s.dealer+' '+s.hands+'h b'+s.bet+' x'+s.dbl},unit:'points',
 how:'<p>Start each hand with two hit-rolls (a hit is 1–3 dice, depending on the variant) and see the dealer\'s first roll. <b>Hit</b> to add another roll, <b>Stand</b> to stop, or <b>Double</b> to double your bet for exactly one more roll.</p><p>Go over the target and you bust. The dealer then rolls until reaching their stand total. Hitting the target exactly pays 3:2 when you win; a tie returns your bet. End the match with more chips than you began with (100) to win.</p>',start:start,act:act};
function hit(){var a=[];for(var i=0;i<ST.per;i++)a.push(1+R(6));return a}
function sum(h){return h.reduce(function(s,r){return s+r.reduce(function(x,y){return x+y},0)},0)}
function start(){P={chips:100,h:0,stage:'bet',msg:'Place your bet: '+ST.bet,pl:[],dl:[],bet:ST.bet,done:false};render()}
function deal(){P.h++;P.pl=[hit(),hit()];P.dl=[hit()];P.bet=ST.bet;P.stage='play';P.dbld=false;P.msg='Hit or stand?';render();if(sum(P.pl)>ST.tg)later(400,function(){settle()});else if(sum(P.pl)===ST.tg)later(400,stand)}
function dice(h,sm){return h.map(function(r){return r.map(function(v){return die(v,sm?34:44,'sm')}).join('')}).join('<span style="width:8px"></span>')}
function render(){var h='<div id="kmsg">'+P.msg+'</div><div style="font-size:12px;font-weight:800">Dealer'+(P.dl.length?' — '+sum(P.dl):'')+'</div><div class="drow" style="flex-wrap:wrap;max-width:330px">'+dice(P.dl,1)+'</div><div style="font-size:12px;font-weight:800;margin-top:6px">You'+(P.pl.length?' — '+sum(P.pl)+' / '+ST.tg:'')+'</div><div class="drow" style="flex-wrap:wrap;max-width:330px">'+dice(P.pl)+'</div>';
  K_set(h);K_hud([['Hand',P.h+'/'+ST.hands],['Chips',P.chips],['Bet',P.bet]]);var pl=P.stage==='play'&&!K.busy;
  K_ctl(P.stage==='bet'?[['deal','🂠','Deal ('+ST.bet+')',P.chips<ST.bet,1]]:P.stage==='next'?[['next','▶️',P.h>=ST.hands?'Finish':'Next hand',0,1]]:[['hit','➕','Hit',!pl,1],['stand','✋','Stand',!pl],['dbl','','Double',!pl||!ST.dbl||P.pl.length>2||P.chips<P.bet*2]])}
function dealer(){var lim=ST.tg+ST.dealer;while(sum(P.dl)<lim)P.dl.push(hit());}
function stand(){if(P.stage!=='play')return;P.stage='dealer';P.dl=[P.dl[0]];render();var i=0,e=K.ep,lim=ST.tg+ST.dealer;var iv=setInterval(function(){if(e!==K.ep){clearInterval(iv);return}if(sum(P.dl)<lim){P.dl.push(hit());render()}else{clearInterval(iv);settle()}},650)}
function settle(){var p=sum(P.pl),d=sum(P.dl),t=ST.tg,pay=0,m;
  if(p>t){pay=-P.bet;m='Bust! −'+P.bet}else if(d>t){pay=P.bet+(p===t?Math.floor(P.bet/2):0);m='Dealer busts ('+d+')! +'+pay}else if(p>d){pay=P.bet+(p===t?Math.floor(P.bet/2):0);m='You win '+p+' to '+d+'! +'+pay}else if(p===d){m='Push ('+p+')'}else{pay=-P.bet;m='Dealer wins '+d+' to '+p+'. −'+P.bet}
  P.chips+=pay;P.msg=m;P.stage='next';render();if(P.chips<ST.bet)later(900,end)}
function end(){var w=P.chips>100;K_end(w?'You win! 🂡':P.chips===100?'Even':'House wins','Final chips: '+P.chips+' (started with 100).',w,P.chips,300,true)}
function act(d){if(K.busy||K.over)return;
  if(d.a==='deal'&&P.stage==='bet')deal();
  else if(d.a==='next'){if(P.h>=ST.hands||P.chips<ST.bet){end();return}P.stage='bet';P.pl=[];P.dl=[];P.msg='Place your bet: '+ST.bet;render()}
  else if(P.stage==='play'){if(d.a==='hit'){P.pl.push(hit());render();var s=sum(P.pl);if(s>ST.tg)later(500,settle);else if(s===ST.tg){P.msg='Exactly '+ST.tg+'!';later(500,stand)}}
    else if(d.a==='stand')stand();else if(d.a==='dbl'){P.bet*=2;P.pl.push(hit());render();later(500,function(){sum(P.pl)>ST.tg?settle():stand()})}}}
/* ---- on the 3D table: leather dice trays, a score board with beads on brass rails, real chips ---- */
var NAMES=['You','Robo','Pixel','Turbo'];
function tall(){return innerHeight>innerWidth?1:0}
function put(W,x,y,t,c){return '<div class="kd '+(c||'')+'" style="left:'+x*W+'px;top:'+y*W+'px">'+t+'</div>'}
function row(W,x,y,n,gap,f){var h='';for(var i=0;i<n;i++)h+=put(W,x+(i-(n-1)/2)*gap,y,f(i));return h}
function scene(W,r,items,html,hid){return '<div id="kmsg">'+P.msg+'</div><div class="dk" style="width:'+W+'px;height:'+Math.round(W*r)+'px"><div class="bd" data-prop="board" data-k="set" data-lift=".003" data-spec=\''+JSON.stringify({r:r,i:items})+'\' style="position:absolute;inset:0;cursor:default">'+html+'</div></div>'+(hid?'<div hidden>'+hid+'</div>':'')}
/* the score board: one rail for each player, the small brass bead shows where this turn would end */
function rails(W,y,m,st,pl,cur){var v=tall(),n=pl.length,lh=v?.12:.064,lab=v?.3:.2,top=v?.085:.048,h='',hid='';pl.forEach(function(p,i){h+='<div class="rl'+(cur===i&&!K.over?' now':'')+'" style="left:'+.014*W+'px;top:'+(y+top+i*lh)*W+'px;width:'+(lab-.02)*W+'px;height:'+lh*W+'px"><span>'+p.n+(p.x?'<small>'+p.x+'</small>':'')+'</span><b>'+p.s+'</b></div>';hid+='<i data-prop="bead" data-k="'+i+'" data-v="'+p.s+'" data-t="'+(p.s+(p.add||0))+'"></i>'});return {it:['r',0,y,1,top+n*lh+.014,n,m,st,lab,top,lh],h:h,hid:hid,end:y+top+n*lh+.014}}
/* throw the dice, and go on when they lie still */
function toss(d,m,then){P.hold=1;tumble(d,m,render,function(){render();later(720,function(){P.hold=0;then()})})}
function players(f){var a=[];for(var i=0;i<=ST.opp;i++){var p=f(i);p.n=NAMES[i];a.push(p)}return a}
function best(k){return Math.max.apply(null,P.pl.map(function(p){return p[k]}))}
function lead(k){var b=best(k);return P.pl.filter(function(p){return p[k]===b})}
function sums(k){return P.pl.map(function(p){return p.n+' '+p[k]}).join(', ')+'.'}
function does(p,a,b){return p===P.pl[0]?'You '+a:p.n+' '+(b||a+'s')}
function big(n,t,c){return '<div class="big '+(c||'')+'"><b>'+n+'</b><span>'+t+'</span></div>'}
function chip(k,v,c,o){return v>0?'<i class="'+(c||'pc')+'" data-prop="chip" data-set="'+(o&&o.set||'a')+'" data-k="'+k+'" data-v="'+v+'"'+(o&&o.to?' data-to="'+o.to+'"':'')+(o&&o.from?' data-from="'+o.from+'"':'')+(o&&o.take?' data-take="1"':'')+'></i>':''}
function free(){return !K.busy&&!P.hold&&!K.over}
function start(){P={chips:100,h:0,stage:'bet',msg:'The bet is '+ST.bet,pl:[],dl:[],bet:ST.bet,hold:0,pay:0,to:'bank'};render()}
function flat21(h){return h.reduce(function(a,r){return a.concat(r)},[])}
function render(){var v=tall(),W=v?400:900,a=flat21(P.dl),b=flat21(P.pl),h='<i data-prop="hint" data-v="'+P.to+'"></i>',w=v?.96:.72,x0=v?.5:.36,c=v?6:9,live=P.stage!=='bet',res=P.stage==='next',stake=live&&!(res&&P.pay<0)?P.bet:0,lay=function(l,y,th,sz,cls){var m=l.length,rows=Math.ceil(m/c)||1,gx=Math.min(v?.152:.077,(w-.07)/Math.min(c,Math.max(1,m))),gy=v?.165:.072;return l.map(function(x,i){var r=Math.floor(i/c),q=Math.min(c,m-r*c);return put(W,x0+(i%c-(q-1)/2)*gx,y+th/2+(r-(rows-1)/2)*gy,die(x,sz,cls))}).join('')},y2=v?.56:.285,th=v?.38:.195,sz=v?54:60;
  h+=put(W,x0,v?.04:.02,'<div class="dt'+(res&&P.pay<0?' gold':'')+'">Dealer'+(a.length?' <b>'+sum(P.dl)+'</b>':'')+'</div>')+put(W,x0,y2-(v?.045:.022),'<div class="dt'+(res&&P.pay>0?' gold':'')+'">You'+(b.length?' <b>'+sum(P.pl)+'</b> of '+ST.tg:'')+'</div>')+lay(a,v?.09:.045,th,sz,res&&P.pay<0?'lit':'')+lay(b,y2,th,sz,res&&P.pay>0?'lit':'');
  var bx=v?.25:.865,by=v?1.13:.135,cx=v?.75:.865,cy=v?1.13:.365,left=P.chips-(res?Math.max(0,P.pay):stake?P.bet:0)-(res&&stake?P.bet:0);
  h+=put(W,bx,by,'<div class="rg" data-ink="-" data-shape="ring" data-t="'+(stake?'':'Bet')+'" data-f="17">'+chip('bet'+P.h,stake,'stake',{set:'a',take:1})+(res&&P.pay>0?chip('pay'+P.h,P.pay,'stake pay',{set:'a',from:'bank'}):'')+'</div>')+put(W,bx,by+(v?.155:.07),'<div class="dt">'+(stake?'Bet <b>'+P.bet+'</b>':'')+'</div>')+put(W,cx,cy,chip('mine',Math.max(0,left),'stake3',{set:'a',take:1}))+put(W,cx,cy+(v?.155:.07),'<div class="dt">You have <b>'+P.chips+'</b></div>');
  K_set(scene(W,v?1.34:.485,[['t',x0-w/2,v?.09:.045,w,th,3],['t',x0-w/2,y2,w,th,0]],h));K_hud([['Hand',P.h+'/'+ST.hands],['Chips',P.chips],['Bet',P.bet]]);var go=P.stage==='play'&&free();
  K_ctl(P.stage==='bet'?[['deal','','Roll for '+ST.bet,P.chips<ST.bet||!free(),1]]:res?[['next','',P.h>=ST.hands||P.chips<ST.bet?'Finish':'Next hand',!free(),1]]:[['hit','','Hit',!go,1],['stand','','Stand',!go],['dbl','','Double',!go||!ST.dbl||P.pl.length>2||P.chips<P.bet*2]])}
function show21(f){P.hold=1;render();later(900,function(){P.hold=0;f()})}
function deal(){P.h++;P.pl=[hit(),hit()];P.dl=[hit()];P.bet=ST.bet;P.stage='play';P.msg='The dice are rolling';show21(function(){var s=sum(P.pl);if(s>ST.tg)settle();else if(s===ST.tg){P.msg='Exactly '+ST.tg;stand()}else{P.msg='You have '+s+', hit or stand?';render()}})}
function stand(){if(P.stage!=='play')return;P.stage='dealer';var lim=ST.tg+ST.dealer;(function more(){if(sum(P.dl)<lim){P.dl.push(hit());P.msg='The dealer rolls';show21(more)}else settle()})()}
function settle(){var p=sum(P.pl),d=sum(P.dl),t=ST.tg,pay=0,m;
  if(p>t){pay=-P.bet;m=p+' is over '+t+', you lose '+P.bet}else if(d>t){pay=P.bet+(p===t?Math.floor(P.bet/2):0);m='The dealer goes over with '+d+', you win '+pay}else if(p>d){pay=P.bet+(p===t?Math.floor(P.bet/2):0);m='You win '+pay+', '+p+' against '+d}else if(p===d)m='Both have '+p+', the bet goes back';else{pay=-P.bet;m='The dealer wins with '+d+', you lose '+P.bet}
  P.chips+=pay;P.pay=pay;P.to=pay<0?'bank':'me';P.msg=m;P.stage='next';if(P.chips<ST.bet){P.hold=1;render();later(1500,end);return}render()}
function end(){var w=P.chips>100;K_end(w?'You win!':P.chips===100?'You end as you began':'The house wins','You have '+P.chips+' chips, you began with 100.',w,P.chips,300,true);render()}
function act(d){if(!free())return;
  if(d.a==='deal'&&P.stage==='bet'&&P.chips>=ST.bet)deal();
  else if(d.a==='next'&&P.stage==='next'){if(P.h>=ST.hands||P.chips<ST.bet){end();return}P.stage='bet';P.pl=[];P.dl=[];P.pay=0;P.bet=ST.bet;P.to='me';P.msg='The bet is '+ST.bet;render()}
  else if(P.stage==='play'){if(d.a==='hit'){P.pl.push(hit());P.msg='You roll';show21(function(){var s=sum(P.pl);if(s>ST.tg)settle();else if(s===ST.tg){P.msg='Exactly '+ST.tg;stand()}else{P.msg='You have '+s+', hit or stand?';render()}})}
    else if(d.a==='stand')stand();else if(d.a==='dbl'&&ST.dbl&&P.pl.length<=2&&P.chips>=P.bet*2){P.bet*=2;P.pl.push(hit());P.msg='You double to '+P.bet+' and roll once';show21(function(){sum(P.pl)>ST.tg?settle():stand()})}}}

K_run(G);
