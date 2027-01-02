var P=null,SC=null;
var G={id:'wchain',name:'Word Chain',emoji:'⛓️',tag:'Each word must start with the last letter of the one before it.',
 opts:[{g:'Variant',k:'mode',l:'Mode',v:[['cpu','Vs computer'],['solo','Solo chain'],['last2','Last two letters']],def:'cpu'},
 {g:'Settings',k:'min',l:'Shortest word',v:[[3,'3'],[4,'4'],[5,'5']],def:4},
 {g:'Settings',k:'time',l:'Time per turn',v:[[10,'10 s'],[20,'20 s'],[30,'30 s']],def:20},
 {g:'Settings',k:'cpu',l:'Computer skill',v:[['e','Easy'],['m','Medium'],['h','Tough']],def:'m'}],
 key:function(s){return s.mode+' '+s.min+' '+s.time+' '+s.cpu},fmt:function(v){return v+' words'},
 how:'<p>Type a real word that begins with the <b>last letter</b> of the previous word. No repeats. You have a limited time per turn.</p><p><b>Vs computer</b>: take turns; whoever cannot answer loses. <b>Solo chain</b>: build the longest chain on your own. <b>Last two letters</b> (vs computer) needs your word to start with the previous word\'s last <b>two</b> letters.</p>',start:start,act:act};
function lastp(w){return ST.mode==='last2'?w.slice(-2):w.slice(-1)}
function start(){var f=cl(ST.min+1).filter(function(w){return w.length>=ST.min});var w=pick(f.length?f:cl(5));P={ch:[w],used:{},me:0,turn:'me',cur:'',t0:Date.now(),over:0,msg:''};P.used[w]=1;physKey(function(k){act({a:'k',v:k})});draw();
 loop(function(){if(P.over||P.turn!=='me')return;var l=ST.time*1000-(Date.now()-P.t0),b=$('fz');if(b)b.firstChild.style.width=Math.max(0,l/ST.time/10)+'%';if(l<=0){P.over=1;K_end('Time!','Your chain: '+P.me+' words',ST.mode==='solo'&&P.me>0,P.me,400,true)}})}
function cands(p){return ALLW.filter(function(w){return w.length>=ST.min&&w.indexOf(p)===0&&!P.used[w]})}
function cpuT(){P.turn='cpu';draw();var e=K.ep;setTimeout(function(){if(e!==K.ep||P.over)return;var p=lastp(P.ch[P.ch.length-1]),c=cands(p);
  if(!c.length||(ST.cpu==='e'&&Math.random()<.12)){P.over=1;draw();K_end('You win! 🏆','The computer is stuck after “'+P.ch[P.ch.length-1].toUpperCase()+'”',true,P.me,400,true);return}
  var w;if(ST.cpu==='h'){c.sort(function(a,b){return cands(lastp(a)).length-cands(lastp(b)).length});w=c[Math.floor(Math.random()*Math.min(5,c.length))]}else if(ST.cpu==='m'){w=pick(c.filter(function(x){return x.length>=5}).concat(c))}else{w=pick(c.filter(function(x){return x.length<=6}).concat(c.slice(0,3)))}
  P.used[w]=1;P.ch.push(w);P.turn='me';P.t0=Date.now();P.msg='Computer: '+w.toUpperCase();draw()},700+R(900))}
function draw(){var p=lastp(P.ch[P.ch.length-1]),h='<div id="kmsg" class="tc" style="margin:4px 0;min-height:20px">'+(P.msg||'')+'</div><div class="tc" style="margin:4px 0">Start with:</div><div class="tc" style="font:900 46px Roboto;color:#ffd75e;letter-spacing:.1em;margin:0">'+p.toUpperCase()+'</div><div class="pbar" id="fz" style="height:10px;margin:6px 0"><i style="width:100%;background:#ff7a45"></i></div>';
 h+='<div class="tc" style="height:38px;font:900 26px Roboto;letter-spacing:.06em">'+(P.turn==='me'?esc(wup(P.cur))+'<span style="opacity:.4">|</span>':'<span style="opacity:.6;font-size:18px">Computer thinking…</span>')+'</div><div class="wlist" style="gap:3px;flex:1;overflow:auto;align-content:flex-start;margin-top:4px">'+P.ch.slice().reverse().map(function(w,i){return '<span class="chip"'+(i===0?' style="background:#ffd75e;color:#2a1d00"':'')+'>'+w+'</span>'}).join('')+'</div>';
 K_set('<div style="display:flex;flex-direction:column;height:100%">'+h+kbd({})+'</div>');K_hud([['Chain',P.ch.length],['Yours',P.me],['Mode',ST.mode==='cpu'?'vs CPU':ST.mode==='solo'?'Solo':'Last 2']]);K_ctl([])}
function act(d){if(P.over||d.a!=='k'||P.turn!=='me')return;var v=d.v;
 if(v==='back'){P.cur=P.cur.slice(0,-1);draw()}
 else if(v==='enter'){var w=P.cur,p=lastp(P.ch[P.ch.length-1]);if(w.indexOf(p)!==0){toast('Must start with '+p.toUpperCase());shk('.tc');return}if(w.length<ST.min){toast('At least '+ST.min+' letters');return}if(!isW(w)){toast('Not in word list');return}if(P.used[w]){toast('Already used');return}
  P.used[w]=1;P.ch.push(w);P.me++;P.cur='';P.msg='✔ '+w.toUpperCase();if(ST.mode==='solo'){P.t0=Date.now();draw()}else cpuT()}
 else if(P.cur.length<20){P.cur+=v;draw()}}
K_run(G);
