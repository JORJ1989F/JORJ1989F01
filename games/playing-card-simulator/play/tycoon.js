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

/* shared card-game kit */
function fanH(n,w,d){var h='<div class="fan">';for(var i=0;i<n;i++)h+=cardH(0,{back:1,st:'--w:'+w+'px',d:d||''});return h+'</div>'}
var K={G:null,stats:{p:0,w:0,best:0}};
function cardH(c,o){o=o||{};var red=c&&(c.s===1||c.s===2);return '<div class="cd'+(red?' red':'')+(o.back?' back':'')+(o.sel?' sel':'')+(o.dim?' dim':'')+(o.cls?' '+o.cls:'')+'" '+(o.n>1?'data-n="'+o.n+'" ':'')+(o.d||'')+(o.st?' style="'+o.st+'"':'')+'>'+(o.back||!c?'':'<b>'+RK[c.r]+'</b><i>'+SU[c.s]+'</i>')+'</div>'}
function newDeck(jok){var d=[];for(var s=0;s<4;s++)for(var r=1;r<=13;r++)d.push({r:r,s:s,id:s*13+r});return d}
function K_hud(a){var h=a.map(function(x){return '<div class="cell"><small>'+x[0]+'</small><b>'+x[1]+'</b></div>'}).join(''),e=$('hud');if(e.__h===h&&e.firstChild)return;var l=a.map(function(x){return x[0]}).join('|'),q=e.querySelectorAll('.cell>b'),i,t,k=e.__l===l&&q.length===a.length;e.__h=h;e.__l=l;for(i=0;k&&i<a.length;i++){t=q[i].firstChild;if(!t||t.nodeType!==3||t.nextSibling||/[<&]/.test(a[i][1]))k=false}if(!k){e.innerHTML=h;return}for(i=0;i<a.length;i++){t=q[i].firstChild;if(t.data!==String(a[i][1]))t.data=String(a[i][1])}}
function K_set(h){var t=$('table'),sc=t.scrollTop;t.innerHTML=h;t.scrollTop=sc}
function K_msg(t){var m=$('kmsg');if(m)m.textContent=t}
function K_ctl(list){var h=list.map(function(b){return '<button data-c="'+b[0]+'"'+(b[3]?' disabled':'')+(b[4]?' class="pri"':'')+'><span>'+b[1]+'</span>'+b[2]+'</button>'}).join('');$('ctl').innerHTML=h+'<button id="bNew"><span>🔄</span>New</button><button id="bMenu"><span>☰</span>Menu</button>';$('bNew').onclick=function(){K_start()};$('bMenu').onclick=K_menu}
function K_load(){try{var a=JSON.parse(localStorage.getItem(GKEY+'.stats')||'null');if(a)K.stats=Object.assign(K.stats,a)}catch(e){}}
function K_save(){try{localStorage.setItem(GKEY+'.stats',JSON.stringify(K.stats))}catch(e){}}
function K_end(title,sub,win){K.over=true;K.stats.p++;if(win)K.stats.w++;K_save();setTimeout(function(){modal(title,sub,[{l:'Play again',p:1,f:K_start},{l:'Menu',f:K_menu}])},500)}
function K_start(){K.over=false;menuOpen=false;$('menu').classList.remove('on');closeModal();K.busy=false;var tb=$('table');tb.classList.add('cdeal');clearTimeout(K.dt);K.dt=setTimeout(function(){tb.classList.remove('cdeal')},900);K.G.start();}
function K_menu(){var G=K.G;menuOpen=true;var h='<div class="mscroll"><h1>'+G.emoji+' '+G.name+'</h1><p class="tag">'+G.tag+'</p>';
  if(K.started&&!K.over)h+='<div class="seg" style="margin-bottom:8px"><button id="mResume" class="sel" style="flex:1">▶ Resume</button></div>';
  G.opts.forEach(function(o){h+=seg(o.k,o.l,o.h||'',o.v)});
  h+='<div class="stats"><b>🏆 Record</b><span>Played '+K.stats.p+'</span><span>Wins '+K.stats.w+'</span>'+(G.best?'<span>'+G.best+' '+(K.stats.best||0)+'</span>':'')+'</div>';
  h+='<div class="how">'+G.how+'</div><div style="height:12px"></div></div><div class="startbar"><button id="mStart">'+(K.started&&!K.over?'New game':'Play')+'</button></div>';
  $('menu').innerHTML=h;$('menu').classList.add('on')}
function K_run(G){K.G=G;GKEY='cg_'+G.id;var def={};G.opts.forEach(function(o){def[o.k]=o.def});loadST(def);K_load();
  $('menu').addEventListener('click',function(e){var t=e.target.closest('button');if(!t)return;if(t.id==='mStart'){K.started=true;K_start();return}if(t.id==='mResume'){menuOpen=false;$('menu').classList.remove('on');return}
    var sg=t.closest('.seg');if(sg&&sg.dataset.k){var v=t.dataset.v;ST[sg.dataset.k]=(v==='true'?true:v==='false'?false:(isNaN(+v)||v===''?v:+v));saveST();[].forEach.call(sg.children,function(b){b.classList.toggle('sel',b===t)})}});
  $('table').addEventListener('click',function(e){if(menuOpen||modalOpen||K.over)return;var t=e.target.closest('[data-a]');if(!t)return;G.act(t.dataset,t)});
  $('ctl').addEventListener('click',function(e){if(menuOpen||modalOpen)return;var t=e.target.closest('button[data-c]');if(!t||t.disabled)return;G.act({a:t.dataset.c},t)});
  K_ctl([]);K_menu();
  if(location.hash==='#test')window.__K=K}
var BANKOPT={k:'bank',l:'Starting chips',h:'',v:[[500,'500'],[1000,'1000'],[5000,'5000']],def:1000};
function B_init(S0,min){return(S0.bank!=null&&S0.keep&&S0.bank>=min)?S0.bank:ST.bank}
function B_pay(S,net){S.bank+=net;K.stats.p++;if(net>0)K.stats.w++;if(S.bank>(K.stats.best||0))K.stats.best=S.bank;K_save()}
function B_broke(S,min){if(S.bank<min){setTimeout(function(){modal('Out of chips','Start fresh?',[{l:'Restart',p:1,f:function(){S.keep=0;K_start()}}])},900);return true}return false}
function chipsH(S,list){return '<div class="tray">'+list.map(function(c){return '<span class="pchip" role="button" title="Chips of '+c+'" data-a="chip" data-c="'+c+'" data-prop="chip" data-face="1" data-k="sel'+c+'" data-v="'+c+'"'+(S.chip===c?' data-on="1"':'')+'></span>'}).join('')+'</div>'}
var DIE=['','⚀','⚁','⚂','⚃','⚄','⚅'];
function ev5(h){var r=h.map(function(c){return c.r===1?14:c.r}).sort(function(a,b){return b-a}),fl=h.every(function(c){return c.s===h[0].s}),cnt={};r.forEach(function(x){cnt[x]=(cnt[x]||0)+1});
  var g=Object.keys(cnt).map(function(k){return[cnt[k],+k]}).sort(function(a,b){return b[0]-a[0]||b[1]-a[1]}),tb=[];g.forEach(function(x){tb.push(x[1])});
  var st=g.length===5&&(r[0]-r[4]===4||r.join()==='14,5,4,3,2');if(st&&r.join()==='14,5,4,3,2')tb=[5,4,3,2,1];
  var cat=st&&fl?(r[0]===14&&r[4]===10?9:8):g[0][0]===4?7:(g[0][0]===3&&g[1][0]===2)?6:fl?5:st?4:g[0][0]===3?3:(g[0][0]===2&&g[1][0]===2)?2:g[0][0]===2?1:0;return[cat].concat(tb)}
function cmpL(a,b){for(var i=0;i<Math.max(a.length,b.length);i++){if((a[i]||0)!==(b[i]||0))return(a[i]||0)>(b[i]||0)?1:-1}return 0}
var H5=['High card','Pair','Two pair','Three of a kind','Straight','Flush','Full house','Four of a kind','Straight flush','Royal flush'];

var S={},gid=0,TC=['#ff5a5a','#5aa9ff','#ffd75e','#7dffb0'],TE=['🚗','🎩','🐶','🚢'],NM=['You','Robo','Pixel','Turbo'];
var GC=['#8b5a2b','#7ec8e3','#e86fb5','#f39c34','#d6372f','#f1d52b','#2f9e4f','#2f4fd0'],GH=[50,50,100,100,150,150,200,200],RM=[1,5,15,45,80,125];
var SP=[['go','GO'],['p','Old Mill Rd',60,0,2],['cc','Town chest'],['p','Cobble Ln',60,0,4],['tax','Income Tax',200],['s','North Rail'],['p','Harbor St',100,1,6],['ch','Chance'],['p','Pier Ave',100,1,6],['p','Lighthouse Way',120,1,8],['jail','Jail'],['p','Maple Ct',140,2,10],['u','Power Co'],['p','Elm St',140,2,10],['p','Birch Ave',160,2,12],['s','East Rail'],['p','Cedar Blvd',180,3,14],['cc','Town chest'],['p','Pine Row',180,3,14],['p','Oak Plaza',200,3,16],['park','Free Parking'],['p','Rose Sq',220,4,18],['ch','Chance'],['p','Tulip Ln',220,4,18],['p','Lily Rd',240,4,20],['s','South Rail'],['p','Sun Ave',260,5,22],['p','Moon St',260,5,22],['u','Water Works'],['p','Star Walk',280,5,24],['gtj','Go To Jail'],['p','Park Pl',300,6,26],['p','Garden Ave',300,6,26],['cc','Town chest'],['p','Plaza Blvd',320,6,28],['s','West Rail'],['ch','Chance'],['p','Skyline Dr',350,7,35],['tax','Luxury Tax',100],['p','Crown Ave',400,7,50]];
var B=SP.map(function(x){var o={t:x[0],n:x[1]};if(x[0]==='p'){o.pr=x[2];o.g=x[3];o.r=x[4]}else if(x[0]==='s')o.pr=200;else if(x[0]==='u')o.pr=150;else if(x[0]==='tax')o.amt=x[2];return o});
var CARDS=[['Bank error in your favour: collect $200',['cash',200]],['Doctor\'s fee: pay $50',['cash',-50]],['Advance to GO and collect $200',['go',0]],['Go directly to jail',['jail']],['Birthday! Collect $50 from every player',['bday',50]],['You inherit $100',['cash',100]],['Take a trip to East Rail',['to',15]],['Advance to Skyline Dr',['to',37]],['Go back three spaces',['back',3]],['Pay school fees: $75',['cash',-75]],['Street repairs: pay $25 per house',['rep',25]],['You won a crossword: collect $100',['cash',100]],['Speeding fine: pay $15',['cash',-15]],['Stock dividend: collect $50',['cash',50]]];
var PIECES=[0,1,2,3,4,5,6,7],PCOL=['#ff5a5a','#5aa9ff','#ffd75e','#7dffb0'];
var G={id:'tycoon',name:'Property Tycoon',emoji:'🏙️',tag:'Buy streets, build houses and bankrupt the computer players.',best:'Best net worth',
opts:[{k:'piece',l:'Your piece',h:'Pick your token',v:[[0,'Car'],[1,'Hat'],[2,'Dog'],[3,'Ship'],[4,'Shoe'],[5,'Cat'],[6,'Rocket'],[7,'Duck']],def:0},{k:'opp',l:'Opponents',h:'Computer players',v:[[1,'1'],[2,'2'],[3,'3']],def:2},{k:'cash',l:'Starting cash',h:'',v:[[1000,'$1000'],[1500,'$1500'],[2500,'$2500']],def:1500},{k:'go',l:'Passing GO pays',h:'',v:[[200,'$200'],[300,'$300'],[400,'$400']],def:200},{k:'ai',l:'Computer style',h:'How boldly Robo and friends buy',v:[[0,'Cautious'],[1,'Balanced'],[2,'Aggressive']],def:1},{k:'parking',l:'Free Parking jackpot',h:'Taxes and fines go to the pot',v:[[0,'Off'],[1,'On']],def:0},{k:'rent2',l:'Full-set double rent',h:'',v:[[1,'On'],[0,'Off']],def:1},{k:'rounds',l:'Game length',h:'Richest wins at the limit',v:[[0,'Until bankrupt'],[30,'30 rounds'],[60,'60 rounds']],def:0}],
how:'<p>A property-trading game. Roll, move and buy unowned streets, stations and utilities. Pay rent when you land on someone else\'s. Own every street of a colour to double the rent and <b>build houses</b>. Pass GO for a bonus. Jail: pay $50 or roll doubles. Last player not bankrupt wins.</p><p><b>Tap any space</b> on the board to see its deed and to build, sell or mortgage your own properties. House rules (Free Parking jackpot, GO bonus, computer style) are in the menu.</p>',start:start,act:act};
function start(){gid++;var n=ST.opp+1,rest=PIECES.map(function(x,i){return i}).filter(function(i){return i!==ST.piece});shuf(rest);S={id:gid,pl:[],own:{},turn:0,phase:'roll',msg:'Your turn, roll the dice',d:[0,0],dbl:0,round:1,cc:shuf(CARDS.slice()),busy:false,log:[],pot:0,rolling:false};
  for(var i=0;i<n;i++)S.pl.push({cash:ST.cash,pos:0,jail:0,out:0,cpu:i>0,tok:PIECES[i===0?ST.piece:rest[i-1]],fl:'',ft:0});render()}
function pos(i){if(i<=10)return[11-i,11];if(i<20)return[1,21-i];if(i<=30)return[1+(i-20),1];return[11,1+(i-30)]}
function own(i){return S.own[i]}
function groupIdx(g){var a=[];B.forEach(function(b,i){if(b.t==='p'&&b.g===g)a.push(i)});return a}
function mono(p,g){return groupIdx(g).every(function(i){return S.own[i]&&S.own[i].o===p})}
function cnt(p,t){var c=0;B.forEach(function(b,i){if(b.t===t&&S.own[i]&&S.own[i].o===p)c++});return c}
function rent(i,dice){var b=B[i],o=S.own[i];if(!o||o.m)return 0;if(b.t==='s')return 25*Math.pow(2,cnt(o.o,'s')-1);if(b.t==='u')return(cnt(o.o,'u')===2?10:4)*dice;
  if(o.h)return b.r*RM[o.h];return(mono(o.o,b.g)&&ST.rent2)?b.r*2:b.r}
function worth(p){var w=S.pl[p].cash;for(var i in S.own){var o=S.own[i];if(o.o===p){w+=o.m?B[i].pr/2:B[i].pr;if(o.h)w+=o.h*GH[B[i].g]}}return w}
function render(){var s=Math.max(28,Math.floor((innerWidth-6)/11)),W=s*11,h='<div style="margin:2px auto;width:'+W+'px;padding:3px;box-sizing:content-box;background:linear-gradient(145deg,#e8c36a,#a8782a);border-radius:10px;box-shadow:0 6px 18px rgba(0,0,0,.6)"><div id="board" style="display:grid;grid-template-columns:repeat(11,'+s+'px);grid-template-rows:repeat(11,'+s+'px);background:radial-gradient(circle at 50% 40%,#2f8f5a,#14573a 70%);width:'+W+'px;border-radius:6px;overflow:hidden">';
  for(var i=0;i<40;i++)h+=cellH(i,s);
  var cur=S.pl[S.turn],now=Date.now();
  h+='<div style="grid-column:2/11;grid-row:2/11;padding:5px;display:flex;flex-direction:column;align-items:center;justify-content:space-between;text-align:center;background:repeating-linear-gradient(45deg,rgba(255,255,255,.03) 0 6px,transparent 6px 12px)"><div style="font:900 '+Math.round(s*.46)+'px Georgia,serif;letter-spacing:.12em;color:#ffe08a;text-shadow:0 2px 0 #7a4b00,0 0 14px rgba(255,215,94,.5);margin-top:2px">PROPERTY TYCOON</div>';
  h+='<div style="font-weight:800;font-size:'+Math.max(11,Math.round(s*.36))+'px;line-height:1.2;background:rgba(0,0,0,.35);border-radius:10px;padding:3px 8px;min-height:2.4em;display:flex;align-items:center;justify-content:center;width:94%">'+S.msg+'</div>';
  h+='<div style="display:flex;gap:10px;margin:2px">'+[0,1].map(function(k){var v=S.d[k];return '<div class="ty-die'+(S.rolling?' ty-roll':'')+'" style="width:'+s*1.25+'px;height:'+s*1.25+'px;font-size:'+s*1.05+'px">'+(v?DIE[v]:'⚀')+'</div>'}).join('')+'</div>';
  h+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:3px;width:100%">'+S.pl.map(function(p,k){var props=0,sets=[];for(var q in S.own)if(S.own[q].o===k){props++;if(B[q].t==='p'&&sets.indexOf(B[q].g)<0)sets.push(B[q].g)}
    return '<div style="position:relative;background:'+(S.turn===k?'linear-gradient(135deg,rgba(255,215,94,.35),rgba(255,215,94,.1))':'rgba(0,0,0,.3)')+';border:2px solid '+(S.turn===k?'#ffd75e':PCOL[k]+'88')+';border-radius:8px;padding:2px 4px;text-align:left;'+(p.out?'opacity:.4;filter:grayscale(1)':'')+'"><div style="display:flex;align-items:center;gap:3px;font-size:'+Math.max(9,s*.3)+'px;font-weight:800"><span style="font-size:'+s*.5+'px;filter:drop-shadow(0 1px 1px #000)">'+p.tok+'</span><span style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+NM[k]+(p.jail?' ⛓':'')+'</span></div><div style="font:900 '+Math.max(12,s*.42)+'px Roboto,sans-serif;color:#9dffb8">$'+p.cash+'</div><div style="font-size:'+Math.max(8,s*.26)+'px;opacity:.9">'+props+' props '+sets.map(function(g){return '<i style="display:inline-block;width:7px;height:7px;background:'+GC[g]+';border-radius:2px;margin-left:1px"></i>'}).join('')+'</div>'+((p.ft&&now-p.ft<1600)?'<b class="ty-fl" style="color:'+(p.fl[0]==='+'?'#7dffb0':'#ff7b7b')+'">'+p.fl+'</b>':'')+'</div>'}).join('')+'</div>';
  h+='<div style="font-size:'+Math.max(8,s*.27)+'px;opacity:.85;width:96%;text-align:left;line-height:1.25;min-height:3.7em;overflow:hidden">'+S.log.slice(-3).map(function(l){return '• '+l}).join('<br>')+(ST.parking?'<br>🅿️ Jackpot $'+S.pot:'')+'</div></div></div></div>';
  K_set(h);K_hud([['Cash','$'+S.pl[0].cash],['Worth','$'+worth(0)],['Round',S.round+(ST.rounds?'/'+ST.rounds:'')]]);
  var t=S.turn===0&&!S.busy&&!S.pl[0].out,c=[];
  if(t&&S.phase==='roll'){c.push(['roll','🎲',S.dbl?'Roll again':'Roll',false,1]);if(S.pl[0].jail)c.push(['pay','💵','Pay $50'])}
  else if(t&&S.phase==='buy'){c.push(['buy','🏠','Buy $'+B[S.pl[0].pos].pr,S.pl[0].cash<B[S.pl[0].pos].pr,1]);c.push(['skip','⏭','Skip'])}
  else if(t&&S.phase==='end')c.push(['end','✅','End turn',false,1]);K_ctl(c)}
function cellH(i,s){var b=B[i],p=pos(i),o=S.own[i],side=i<10&&i>0?'t':i>10&&i<20?'r':i>20&&i<30?'b':i>30?'l':'',
  band=b.t==='p'?'<div style="position:absolute;'+({t:'left:0;right:0;top:0;height:28%',r:'top:0;bottom:0;right:0;width:28%',b:'left:0;right:0;bottom:0;height:28%',l:'top:0;bottom:0;left:0;width:28%'}[side])+';background:linear-gradient(rgba(255,255,255,.35),rgba(0,0,0,.15)),'+GC[b.g]+';box-shadow:0 0 0 .5px #0006"></div>':'',
  em={go:'🏁',jail:'⛓️',park:'🅿️',gtj:'👮',cc:'📦',ch:'❓',tax:'💸',s:'🚂',u:b.n==='Power Co'?'💡':'🚰'}[b.t],
  nm=b.t==='p'?b.n.split(' ')[0]:{go:'GO',jail:'JAIL',park:'PARK',gtj:'GO JAIL',cc:'CHEST',ch:'CHANCE',tax:b.amt?'$'+b.amt:'TAX',s:b.n.split(' ')[0],u:b.n.split(' ')[0]}[b.t],
  pad={t:'padding-top:28%',r:'padding-right:28%',b:'padding-bottom:28%',l:'padding-left:28%'}[side]||'',
  toks=S.pl.map(function(q,k){return q.pos===i&&!q.out?'<span style="display:inline-block;margin:0 -2px;font-size:'+(s*.46)+'px;filter:drop-shadow(0 0 2px '+PCOL[k]+') drop-shadow(0 1px 1px #000)'+(k===S.turn?';animation:tybob .6s ease-in-out infinite':'')+'">'+q.tok+'</span>':''}).join(''),
  ow=o?'<div style="position:absolute;'+({t:'left:0;right:0;bottom:0;height:4px',r:'top:0;bottom:0;left:0;width:4px',b:'left:0;right:0;top:0;height:4px',l:'top:0;bottom:0;right:0;width:4px'}[side]||'left:0;right:0;bottom:0;height:4px')+';background:'+PCOL[o.o]+'"></div>':'',
  hs=o&&o.h?'<div style="position:absolute;'+({t:'left:2px;top:'+(s*.3)+'px',r:'right:'+(s*.3)+'px;top:2px',b:'left:2px;bottom:'+(s*.3)+'px',l:'left:'+(s*.3)+'px;top:2px'}[side]||'left:2px;top:2px')+';display:flex;gap:1px">'+(o.h>4?'<i style="width:8px;height:6px;background:#d6372f;border-radius:1px;box-shadow:0 0 0 .5px #000"></i>':Array(o.h+1).join('<i style="width:5px;height:5px;background:#2fbf4f;border-radius:1px;box-shadow:0 0 0 .5px #000"></i>'))+'</div>':'';
  return '<div data-a="cell" data-i="'+i+'" style="grid-column:'+p[0]+';grid-row:'+p[1]+';background:linear-gradient(160deg,#fbf4e0,#e6dcc0);color:#222;border:.5px solid #5b4a22;position:relative;overflow:hidden;display:flex;flex-direction:column;align-items:center;justify-content:center;'+pad+';box-shadow:inset 0 0 0 .5px rgba(255,255,255,.6)">'+band+ow+hs+'<div style="font-size:'+(b.t==='p'?s*.17:s*.17)+'px;font-weight:900;line-height:1;text-align:center;max-width:100%;overflow:hidden;white-space:nowrap;text-transform:uppercase;letter-spacing:-.02em">'+nm+'</div>'+(b.t==='p'?'<div style="font-size:'+s*.24+'px;font-weight:900;line-height:1.1">$'+b.pr+'</div>':'<div style="font-size:'+s*.38+'px;line-height:1">'+em+'</div>')+(o&&o.m?'<div style="position:absolute;inset:0;background:repeating-linear-gradient(45deg,rgba(0,0,0,.45) 0 3px,rgba(0,0,0,.2) 3px 6px)"></div>':'')+'<div style="position:absolute;left:0;right:0;bottom:1px;text-align:center;line-height:1;white-space:nowrap">'+toks+'</div></div>'}
function flo(p,txt){var q=S.pl[p];q.fl=txt;q.ft=Date.now();setTimeout(function(){if(S.id)render()},1700)}
function msg(t){S.msg=t;render()}
function say(t){S.msg=t;S.log.push(t);if(S.log.length>8)S.log.shift()}
function gain(p,a){S.pl[p].cash+=a;if(a)flo(p,'+$'+a)}
function liquidate(p,need){var pl=S.pl[p];while(pl.cash<need){var best=-1;for(var i in S.own){var o=S.own[i];if(o.o===p&&o.h&&(best<0||o.h>S.own[best].h))best=+i}
    if(best>=0){S.own[best].h--;pl.cash+=GH[B[best].g]/2;continue}var m=-1;for(var j in S.own){var q=S.own[j];if(q.o===p&&!q.m&&!q.h){m=+j;break}}if(m<0)return;S.own[m].m=1;pl.cash+=B[m].pr/2}}
function pay(p,a,to,pot){var pl=S.pl[p];if(pl.cash<a)liquidate(p,a);if(pl.cash>=a){pl.cash-=a;flo(p,'-$'+a);if(to>=0){S.pl[to].cash+=a;flo(to,'+$'+a)}else if(pot&&ST.parking)S.pot+=a;return true}
  if(to>=0)S.pl[to].cash+=pl.cash;pl.cash=0;bank(p,to);return false}
function bank(p,to){var pl=S.pl[p];pl.out=1;for(var i in S.own){var o=S.own[i];if(o.o===p){if(to>=0){o.o=to;o.h=0}else delete S.own[i]}}S.msg=NM[p]+(p?' is':' are')+' bankrupt!';var al=S.pl.filter(function(x){return!x.out}).length;
  if(p===0){render();setTimeout(function(){K_end('Bankrupt 💸','You ran out of money',false)},500)}else if(al===1&&!S.pl[0].out){render();K.stats.best=Math.max(K.stats.best||0,worth(0));setTimeout(function(){K_end('You win! 🏙️','Everyone else is bankrupt',true)},500)}}
function moveTo(p,idx,collect){var pl=S.pl[p];if(collect&&idx<pl.pos){gain(p,ST.go)}pl.pos=idx}
function jail(p){var pl=S.pl[p];pl.pos=10;pl.jail=3;S.dbl=0}
async function land(p){var pl=S.pl[p],b=B[pl.pos],t=b.t,dice=S.d[0]+S.d[1];
  if(t==='p'||t==='s'||t==='u'){var o=S.own[pl.pos];if(!o){if(pl.cpu){if(pl.cash-b.pr>=(b.t==='p'&&groupIdx(b.g).some(function(i){return S.own[i]&&S.own[i].o===p})?0:[300,150,50][ST.ai])){S.own[pl.pos]={o:p,h:0,m:0};pl.cash-=b.pr;say(NM[p]+' bought '+b.n)}}else{S.phase='buy';say(b.n+' is for sale: $'+b.pr);return}}
    else if(o.o!==p){var r=rent(pl.pos,dice);if(r){say(NM[p]+(p?' pays':' pay')+' $'+r+' rent to '+NM[o.o]);pay(p,r,o.o)}}}
  else if(t==='tax'){say(NM[p]+(p?' pays':' pay')+' $'+b.amt+' tax');pay(p,b.amt,-1,1)}else if(t==='park'&&ST.parking&&S.pot){say(NM[p]+' wins the $'+S.pot+' jackpot!');gain(p,S.pot);S.pot=0}
  else if(t==='gtj'){jail(p);say(NM[p]+(p?' goes':' go')+' to jail!')}
  else if(t==='cc'||t==='ch'){var c=S.cc.pop();S.cc.unshift(c);var a=c[1];say(NM[p]+': '+c[0]);
    if(a[0]==='cash'){if(a[1]>0)gain(p,a[1]);else pay(p,-a[1],-1,1)}else if(a[0]==='go'){moveTo(p,0,true);S.pl[p].pos=0;gain(p,0)}else if(a[0]==='jail')jail(p);else if(a[0]==='bday'){S.pl.forEach(function(q,k){if(k!==p&&!q.out){pay(k,50,p)}})}
    else if(a[0]==='to'){var old=pl.pos;moveTo(p,a[1],true);S.msg+=' ';if(a[1]!==old){render();await sleep(500);await land(p)}}else if(a[0]==='back'){pl.pos=(pl.pos+37)%40;render();await sleep(400);await land(p)}
    else if(a[0]==='rep'){var hs=0;for(var i in S.own)if(S.own[i].o===p)hs+=S.own[i].h;if(hs)pay(p,hs*25,-1)}}
  S.phase='end'}
function pass(p){}
async function roll(p){var pl=S.pl[p];S.busy=true;S.rolling=true;for(var i=0;i<6;i++){S.d=[1+Math.floor(Math.random()*6),1+Math.floor(Math.random()*6)];render();await sleep(70)}S.rolling=false;var d=S.d,dbl=d[0]===d[1];
  if(pl.jail){if(dbl){pl.jail=0;say(NM[p]+' rolled doubles and left jail')}else{pl.jail--;if(pl.jail===0){pay(p,50,-1);say(NM[p]+' paid $50 to leave jail')}else{say(NM[p]+(p?' stays':' stay')+' in jail');S.phase='end';S.dbl=0;S.busy=false;render();return}}dbl=false}
  else if(dbl){S.dbl++;if(S.dbl>=3){jail(p);say(NM[p]+' rolled 3 doubles - jail!');S.phase='end';S.busy=false;render();return}}else S.dbl=0;
  var n=d[0]+d[1],np=pl.pos+n;if(np>=40){gain(p,ST.go)}for(var s=0;s<n;s++){pl.pos=(pl.pos+1)%40;if(s%2===0||s===n-1){render();await sleep(70)}}
  await land(p);S.busy=false;render()}
function act(d){if(d.a==='cell'){info(+d.i);return}if(S.turn!==0||S.busy||S.pl[0].out)return;
  if(d.a==='roll'&&S.phase==='roll'){roll(0).then(afterHuman)}
  else if(d.a==='pay'&&S.pl[0].jail){S.pl[0].jail=0;pay(0,50,-1);msg('You paid $50 to leave jail')}
  else if(d.a==='buy'&&S.phase==='buy'){var b=B[S.pl[0].pos];S.own[S.pl[0].pos]={o:0,h:0,m:0};S.pl[0].cash-=b.pr;S.phase='end';afterHuman(' You bought '+b.n)}
  else if(d.a==='skip'){S.phase='end';afterHuman('')}
  else if(d.a==='end')endTurn()}
function afterHuman(x){if(S.turn!==0)return;if(S.phase==='end'&&S.dbl&&!S.pl[0].jail&&!S.pl[0].out){S.phase='roll';S.msg+='. Doubles, roll again'}render()}
function endTurn(){var my=S.id;S.dbl=0;var n=S.pl.length,k=S.turn;do{k=(k+1)%n;if(k===0)S.round++}while(S.pl[k].out);S.turn=k;S.phase='roll';
  if(ST.rounds&&S.round>ST.rounds){var best=0,bw=-1;S.pl.forEach(function(q,i){if(!q.out&&worth(i)>bw){bw=worth(i);best=i}});K.stats.best=Math.max(K.stats.best||0,worth(0));K_end(best===0?'You win! 🏙️':NM[best]+' wins','Net worth $'+bw,best===0);return}
  if(S.pl[0].out)return;S.msg=k===0?'Your turn, roll the dice':NM[k]+' is playing...';render();if(k!==0)cpuTurn(my)}
async function cpuTurn(my){var p=S.turn;S.busy=true;render();await sleep(600);
  for(var guard=0;guard<4;guard++){if(my!==S.id||S.pl[p].out)return;var pl=S.pl[p];if(pl.jail&&pl.cash>400&&pl.jail===3){pl.jail=0;pay(p,50,-1)}
    await roll(p);S.busy=true;if(my!==S.id)return;if(S.pl[p].out)break;await sleep(600);build(p);render();if(!(S.dbl&&!S.pl[p].jail))break;S.msg=NM[p]+' rolled doubles';render();await sleep(500)}
  if(my!==S.id)return;S.busy=false;if(!S.pl[p].out||S.pl.filter(function(x){return!x.out}).length>1)endTurn()}
function build(p){var pl=S.pl[p];for(var i in S.own){var o=S.own[i];if(o.m&&o.o===p&&pl.cash>B[i].pr*.55+300){o.m=0;pl.cash-=Math.ceil(B[i].pr*.55)}}
  for(var g=7;g>=0;g--){if(!mono(p,g))continue;var ids=groupIdx(g);var guardN=0;while(guardN++<5&&pl.cash>GH[g]+[450,350,200][ST.ai]){var lo=ids.slice().sort(function(a,b){return S.own[a].h-S.own[b].h})[0];if(S.own[lo].h>=5||ids.some(function(x){return S.own[x].m}))break;S.own[lo].h++;pl.cash-=GH[g]}}}
function canBuild(i){var o=S.own[i],b=B[i];if(!o||o.o!==0||b.t!=='p'||o.m||!mono(0,b.g))return false;var ids=groupIdx(b.g);if(ids.some(function(x){return S.own[x].m}))return false;return o.h<5&&o.h===Math.min.apply(0,ids.map(function(x){return S.own[x].h}))&&S.pl[0].cash>=GH[b.g]}
function canSell(i){var o=S.own[i],b=B[i];if(!o||o.o!==0||b.t!=='p'||!o.h)return false;return o.h===Math.max.apply(0,groupIdx(b.g).map(function(x){return S.own[x].h}))}
function info(i){var b=B[i],o=S.own[i],bt=[],hd='<div style="text-align:left;font-size:16px;line-height:1.45">';
  if(b.t==='p'){hd='<div style="border:2px solid #222;background:#fbf4e0;color:#222;overflow:hidden;text-align:left;font-size:14px"><div style="background:'+GC[b.g]+';padding:6px;text-align:center;font:700 17px Rokkitt,Georgia,serif;color:#fff;text-shadow:0 1px 2px #000">Title deed</div><div style="padding:6px 10px;line-height:1.55"><div style="display:flex;justify-content:space-between"><span>Rent</span><b>$'+b.r+'</b></div><div style="display:flex;justify-content:space-between"><span>With full set</span><b>$'+b.r*2+'</b></div>'+[1,2,3,4].map(function(n){return '<div style="display:flex;justify-content:space-between"><span>With '+n+' house'+(n>1?'s':'')+'</span><b>$'+b.r*RM[n]+'</b></div>'}).join('')+'<div style="display:flex;justify-content:space-between"><span>With hotel</span><b>$'+b.r*RM[5]+'</b></div><hr style="border:0;border-top:1px solid #0003"><div style="display:flex;justify-content:space-between"><span>Price</span><b>$'+b.pr+'</b></div><div style="display:flex;justify-content:space-between"><span>House cost</span><b>$'+GH[b.g]+'</b></div><div style="display:flex;justify-content:space-between"><span>Mortgage value</span><b>$'+b.pr/2+'</b></div></div></div>'}
  else if(b.t==='s')hd+='<b>'+b.n+'</b><br>Price $200<br>Rent: $25 with one station, $50 with two, $100 with three, $200 with all four.';
  else if(b.t==='u')hd+='<b>'+b.n+'</b><br>Price $150<br>Rent: 4× the dice roll with one utility, 10× with both.';
  else hd+='<b>'+b.n+'</b>'+(b.amt?'<br>Pay $'+b.amt:'')+(b.t==='go'?'<br>Collect $'+ST.go+' each time you pass.':'')+(b.t==='park'&&ST.parking?'<br>Jackpot: $'+S.pot:'');
  if(b.t!=='p')hd+='</div>';if(o)hd+='<div style="margin-top:8px;font-weight:800">Owner: '+NM[o.o]+(o.h?', '+(o.h>4?'hotel':o.h+' house'+(o.h>1?'s':'')):'')+(o.m?', mortgaged':'')+'</div>';
  if(o&&o.o===0&&S.turn===0&&!S.busy){if(canBuild(i))bt.push({l:'Build house $'+GH[b.g],f:function(){S.pl[0].cash-=GH[b.g];o.h++;render();info(i)}});if(canSell(i))bt.push({l:'Sell house +$'+GH[b.g]/2,f:function(){S.pl[0].cash+=GH[b.g]/2;o.h--;render();info(i)}});
    if(!o.m&&!o.h)bt.push({l:'Mortgage +$'+b.pr/2,f:function(){o.m=1;S.pl[0].cash+=b.pr/2;render()}});if(o.m&&S.pl[0].cash>=Math.ceil(b.pr*.55))bt.push({l:'Unmortgage $'+Math.ceil(b.pr*.55),f:function(){o.m=0;S.pl[0].cash-=Math.ceil(b.pr*.55);render()}})}
  bt.push({l:'Close',p:1});modal(b.n,hd,bt)}
/* ---- on the 3D table: a printed board, enamel pieces that walk, wooden houses and real dice ---- */
var MC=['#d5182a','#2c62cf','#efb324','#27a04f'],DP=[[],[5],[1,9],[1,5,9],[1,3,7,9],[1,3,5,7,9],[1,3,4,6,7,9]];
function dieT(v,s){var h='<div class="die" style="--d:'+s+'px;width:'+s+'px;height:'+s+'px" data-v="'+v+'">';for(var i=1;i<10;i++)h+='<i'+(DP[v].indexOf(i)>=0?' class="p"':'')+'></i>';return h+'</div>'}
function area(i){var q=i===0?[11,11,2,2]:i<10?[11-i,11,1,2]:i===10?[0,11,2,2]:i<20?[0,21-i,2,1]:i===20?[0,0,2,2]:i<30?[i-19,0,1,2]:i===30?[11,0,2,2]:[11,i-29,2,1],u=(1-.028)/13;return 'left:'+(1.4+q[0]*u*100)+'%;top:'+(1.4+q[1]*u*100)+'%;width:'+q[2]*u*100+'%;height:'+q[3]*u*100+'%'}
function render(){var i,same={},seen={},now=Date.now(),W=448,h='<div id="kmsg">'+S.msg+'</div><div class="bgame ty"><div class="bd" data-prop="board" data-k="tycoon" data-spec=\''+JSON.stringify({b:SP,go:ST.go})+'\' style="width:'+W+'px;height:'+W+'px">';
  for(i=0;i<40;i++)h+='<div class="cl" data-a="cell" data-i="'+i+'" role="button" title="'+B[i].n+'" style="'+area(i)+'"></div>';
  h+='<div class="bdice">'+dieT(S.d[0],46)+dieT(S.d[1],46)+'</div></div><div class="bside"><div class="pls">'+S.pl.map(function(p,k){var n=0,g=[];for(var q in S.own)if(S.own[q].o===k){n++;if(B[q].t==='p'&&g.indexOf(B[q].g)<0)g.push(B[q].g)}g.sort();
    return '<div class="pl'+(S.turn===k?' now':'')+(p.out?' out':'')+'" style="--c:'+MC[k]+'"><b>'+NM[k]+(p.jail?' <small>in jail</small>':'')+'<span>'+(p.out?'Bankrupt':n+(n===1?' place':' places'))+g.map(function(x){return '<i class="gd'+(mono(k,x)?' all':'')+'" style="background:'+GC[x]+'"></i>'}).join('')+'</span></b><em>'+(p.ft&&now-p.ft<1600?'<u class="'+(p.fl.charAt(0)==='+'?'up':'dn')+'">'+p.fl+'</u>':'')+'$'+p.cash.toLocaleString('en-US')+'</em></div>'}).join('')+'</div><div class="logs">'+(ST.parking?'<div>Free Parking holds $'+S.pot+'</div>':'')+(S.log.length?S.log.slice(-4):['Tap a space on the board to see its deed.']).map(function(l){return '<div>'+l+'</div>'}).join('')+'</div></div></div><div hidden>';
  S.pl.forEach(function(p){if(!p.out)same[p.pos]=(same[p.pos]||0)+1});
  S.pl.forEach(function(p,k){var j=seen[p.pos]=(seen[p.pos]||0)+(p.out?0:1);h+='<i data-prop="man" data-kind="token" data-k="t'+k+'" data-c="'+k+'" data-face="'+p.tok+'" data-at="'+p.pos+'" data-slot="'+Math.max(0,j-1)+'" data-of="'+(same[p.pos]||1)+'" data-way="'+(p.way||'')+'" data-go="'+(p.go||0)+'"'+(S.turn===k?' data-on="1"':'')+(p.out?' data-gone="1"':'')+'></i>'});
  for(i in S.own)h+='<i data-prop="plot" data-at="'+i+'" data-o="'+S.own[i].o+'" data-n="'+(S.own[i].h||0)+'" data-m="'+(S.own[i].m?1:0)+'"></i>';
  K_set(h+'</div>');K_hud([['Cash','$'+S.pl[0].cash],['Worth','$'+worth(0)],['Round',S.round+(ST.rounds?'/'+ST.rounds:'')]]);
  var t=S.turn===0&&!S.busy&&!S.pl[0].out,c=[];
  if(t&&S.phase==='buy'){c.push(['buy','','Buy for $'+B[S.pl[0].pos].pr,S.pl[0].cash<B[S.pl[0].pos].pr,1]);c.push(['skip','','Leave it'])}
  else if(t&&S.phase==='end')c.push(['end','','End turn',false,1]);
  else{c.push(['roll','',t&&S.dbl?'Roll again':'Roll',!(t&&S.phase==='roll'),1]);if(t&&S.pl[0].jail)c.push(['pay','','Pay $50'])}K_ctl(c)}
function dSix(){return 1+Math.floor(Math.random()*6)}
async function roll(p){var pl=S.pl[p],my=S.id,i;S.busy=true;S.rolling=true;S.msg=NM[p]+(p?' rolls':' roll');for(i=0;i<6;i++){S.d=[dSix(),dSix()];render();await sleep(70);if(my!==S.id)return}S.rolling=false;render();await sleep(800);if(my!==S.id)return;var d=S.d,dbl=d[0]===d[1],n=d[0]+d[1],way=[],over;
  if(pl.jail){if(dbl){pl.jail=0;say(NM[p]+' rolled doubles and left jail')}else{pl.jail--;if(pl.jail===0){pay(p,50,-1);say(NM[p]+' paid $50 to leave jail')}else{say(NM[p]+(p?' stays':' stay')+' in jail');S.phase='end';S.dbl=0;S.busy=false;render();return}}dbl=false}
  else if(dbl){S.dbl++;if(S.dbl>=3){jail(p);say(NM[p]+' rolled three doubles in a row: jail!');S.phase='end';S.busy=false;render();return}}else S.dbl=0;
  if(pl.out){S.busy=false;render();return}
  for(i=1;i<=n;i++)way.push('h'+(pl.pos+i)%40);over=pl.pos+n>=40;pl.pos=(pl.pos+n)%40;pl.way=way.join(',');pl.go=(pl.go||0)+1;S.msg=NM[p]+' rolled '+d[0]+' and '+d[1];render();await sleep(n*170+300);if(my!==S.id)return;if(over){gain(p,ST.go);render()}
  await land(p);if(my!==S.id)return;S.busy=false;render()}

K_run(G);
