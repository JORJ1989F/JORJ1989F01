var P=null;
var G={id:'wbee',name:'Honey Words',emoji:'🐝',tag:'Make words from a handful of letters — every word must use the golden centre letter.',
 opts:[{g:'Variant',k:'mode',l:'Mode',v:[['classic','Free play'],['timed','Timed 3:00'],['target','Reach Amazing']],def:'classic'},
 {g:'Board',k:'n',l:'Letters',v:[[5,'5'],[6,'6'],[7,'7']],def:7},
 {g:'Settings',k:'min',l:'Shortest word',v:[[3,'3'],[4,'4'],[5,'5']],def:4}],
 key:function(s){return s.mode+' '+s.n+' '+s.min},fmt:function(v){return v+' pts'},
 how:'<p>Build words using the letters shown (letters can repeat). Every word must contain the <b style="color:#ffd75e">gold centre letter</b> and be at least the minimum length. A word using <b>every</b> letter is a pangram worth a big bonus.</p><p>Points: short words 1, longer words 1 per letter. Ranks go Beginner → Good → Solid → Nice → Great → Amazing → Genius. Tap 🏁 to finish.</p>',start:start,act:act};
var RK=[['Beginner',0],['Good',.1],['Solid',.22],['Nice',.35],['Great',.5],['Amazing',.68],['Genius',.85]];
function sc(w,n){var p=w.length<=4?1:w.length;if(new Set(w.split('')).size>=n)p+=n;return p}
function start(){var n=ST.n,pg=null,sol,tries=0,L,cn;
 do{var pool=cl(7).concat(ALLW.filter(function(w){return w.length>=n&&w.length<=9}));pg=pick(pool.filter(function(w){return new Set(w.split('')).size===n}));L=Array.from(new Set(pg.split('')));cn=pick(L);sol=ALLW.filter(function(w){return w.length>=ST.min&&w.indexOf(cn)>=0&&w.split('').every(function(c){return L.indexOf(c)>=0})});tries++}while(sol.length<12&&tries<200);
 var set={},tot=0;sol.forEach(function(w){set[w]=1;tot+=sc(w,n)});L=shuf(L.filter(function(c){return c!==cn}));
 P={L:L,cn:cn,sol:set,tot:tot,found:[],pts:0,cur:'',over:0,t0:Date.now(),pg:pg};physKey(function(k){act({a:'k',v:k})});draw();if(ST.mode==='timed')loop(function(){hudu();if(Date.now()-P.t0>=180000&&!P.over)fin()})}
function rank(){var f=P.pts/P.tot,r=RK[0][0];RK.forEach(function(x){if(f>=x[1])r=x[0]});return r}
function hudu(){K_hud([['Rank',rank()],['Points',P.pts+'/'+P.tot],[ST.mode==='timed'?'Left':'Words',ST.mode==='timed'?K_fmt(Math.max(0,180-Math.floor((Date.now()-P.t0)/1000))):P.found.length+'/'+Object.keys(P.sol).length]])}
function draw(){var T=$('table'),n=P.L.length+1,sz=Math.min(54,Math.floor((T.clientWidth-20)/Math.min(n,7))-6),h='<div class="tc" style="height:38px;font:900 26px Roboto;letter-spacing:.08em;margin:6px 0;color:#fff">'+esc(wup(P.cur))+'<span style="opacity:.4">|</span></div><div class="wrow" style="margin:6px 0;flex-wrap:wrap">';
 var all=P.L.slice();all.splice(Math.floor(all.length/2),0,P.cn);all.forEach(function(c){h+=tl(c,sz,'b'+(c===P.cn?' s':' f'),'data-a="k" data-v="'+c+'"')});
 h+='</div><div class="wlist" style="margin-top:8px;gap:3px;flex:1;overflow:auto;align-content:flex-start">'+P.found.slice().reverse().map(function(w){return '<span class="chip"'+(new Set(w.split('')).size>=P.L.length+1?' style="background:#ffd75e;color:#2a1d00"':'')+'>'+w+'</span>'}).join('')+'</div>';
 K_set('<div style="display:flex;flex-direction:column;height:100%"><div id="kmsg" class="tc" style="min-height:18px">'+(P.msg||'Use the gold letter in every word')+'</div>'+h+'</div>');K_ctl([['del','⌫','Delete'],['shuf','🔀','Shuffle'],['ok','✔','Enter'],['fin','🏁','Finish']]);hudu()}
function act(d){if(P.over)return;
 if(d.a==='k'){var v=d.v;if(v==='back'){P.cur=P.cur.slice(0,-1)}else if(v==='enter'){return act({a:'ok'})}else if(P.cur.length<20&&(v===P.cn||P.L.indexOf(v)>=0))P.cur+=v;P.msg='';draw()}
 else if(d.a==='del'){P.cur=P.cur.slice(0,-1);draw()}
 else if(d.a==='shuf'){shuf(P.L);draw()}
 else if(d.a==='fin')fin();
 else if(d.a==='ok'){var w=P.cur;if(w.length<ST.min){toast('Too short');return}if(w.indexOf(P.cn)<0){toast('Missing centre letter');shk('.wrow');return}if(P.found.indexOf(w)>=0){toast('Already found');P.cur='';draw();return}
  if(!P.sol[w]){toast(isW(w)?'Not valid here':'Not in word list');return}
  P.found.push(w);var p=sc(w,P.L.length+1);P.pts+=p;P.cur='';P.msg=(new Set(w.split('')).size>=P.L.length+1?'PANGRAM! ':'')+'+'+p;draw();if(ST.mode==='target'&&P.pts>=Math.ceil(P.tot*.68))fin(true)}}
function fin(w){P.over=1;var miss=Object.keys(P.sol).filter(function(x){return P.found.indexOf(x)<0}).sort(function(a,b){return b.length-a.length}).slice(0,6).map(wup).join(', ');
 var win=ST.mode==='target'?!!w:true;K_end(win?'Rank: '+rank():'Not enough',P.pts+' of '+P.tot+' pts · '+P.found.length+' words<br>Biggest misses: '+miss,win,P.pts,400,true)}
K_run(G);
