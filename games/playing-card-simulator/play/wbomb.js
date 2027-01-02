var P=null,FR=null;
var G={id:'wbomb',name:'Word Bomb',emoji:'💣',tag:'Type a word containing the letters before the fuse burns out!',
 opts:[{g:'Variant',k:'mode',l:'Mode',v:[['solo','Survival'],['duel','Duel vs computer'],['sprint','Sprint 15 words']],def:'solo'},
 {g:'Settings',k:'diff',l:'Letters',v:[['e','Easy'],['m','Medium'],['h','Hard']],def:'m'},
 {g:'Settings',k:'fuse',l:'Fuse',v:[[6,'6 s'],[10,'10 s'],[15,'15 s']],def:10},
 {g:'Settings',k:'lives',l:'Lives',v:[[2,'2'],[3,'3'],[5,'5']],def:3}],
 get low(){return ST.mode==='sprint'},key:function(s){return s.mode+' '+s.diff+' '+s.fuse+' '+s.lives},fmt:function(v){return ST.mode==='sprint'?K_fmt(v):v+' words'},
 how:'<p>The bomb shows a few letters. Type a real word that <b>contains them in that order</b> before the fuse runs out. Words can\'t be reused. A blast costs a life.</p><p><b>Survival</b>: keep going until you are out of lives. <b>Duel</b>: you and the computer pass the bomb; the one who is out of lives first loses. <b>Sprint</b>: answer 15 prompts as fast as you can.</p>',start:start,act:act};
function frags(){if(FR)return FR;var m={};ALLW.forEach(function(w){var s={};for(var L=2;L<=3;L++)for(var i=0;i+L<=w.length;i++)s[w.slice(i,i+L)]=1;for(var k in s)m[k]=(m[k]||0)+1});FR=m;return m}
function newFrag(){var f=frags(),lo=ST.diff==='e'?250:ST.diff==='m'?60:15,hi=ST.diff==='e'?9999:ST.diff==='m'?250:60,a=Object.keys(f).filter(function(k){return f[k]>=lo&&f[k]<hi});return pick(a)}
function start(){P={fr:newFrag(),used:{},ans:0,lives:ST.lives,cl:ST.lives,turn:'me',cur:'',t0:Date.now(),over:0,t0s:Date.now()};physKey(function(k){act({a:'k',v:k})});reset();draw();
 loop(function(){if(P.over||P.hold)return;var l=ST.fuse*1000-(Date.now()-P.t0);var b=$('fz');if(b)b.firstChild.style.width=Math.max(0,l/ST.fuse/10)+'%';if(l<=0){if(P.turn==='me')boom();}})}
function reset(){P.t0=Date.now();P.cur='';if(ST.mode==='duel'&&P.turn==='cpu')cpuT()}
function cpuT(){var d=ST.diff==='e'?.55:ST.diff==='m'?.75:.9,wait=1200+R(ST.fuse*600),fr=P.fr,e=K.ep;P.hold=0;setTimeout(function(){if(e!==K.ep||P.over||P.turn!=='cpu'||P.fr!==fr)return;
  if(Math.random()<d){var c=ALLW.filter(function(w){return w.indexOf(fr)>=0&&!P.used[w]});if(c.length){var w=pick(c);P.used[w]=1;P.last='Computer: '+w.toUpperCase();P.fr=newFrag();P.turn='me';reset();draw();return}}
  P.cl--;P.last='Computer’s bomb exploded! 💥';if(P.cl<=0){P.over=1;draw();K_end('You win! 🏆','The computer is out of lives',true,P.ans,500,true);return}
  P.fr=newFrag();P.turn='me';reset();draw()},wait)}
function boom(){P.lives--;P.last='💥 Boom! Missed “'+P.fr.toUpperCase()+'”';if(P.lives<=0){P.over=1;draw();
  if(ST.mode==='duel')K_end('Boom! 💥','You ran out of lives',false,null,500);else if(ST.mode==='sprint')K_end('Blown up 💥','Answered '+P.ans+' of 15',false,null,500);else K_end('Game over 💥',P.ans+' words survived',P.ans>0,P.ans,500,true);return}
 P.fr=newFrag();if(ST.mode==='duel'){P.turn='cpu'}reset();draw()}
function draw(){var T=$('table'),h='<div class="tc" style="margin:6px 0 2px;opacity:.85" id="kmsg">'+(P.last||'Type a word containing:')+'</div><div class="tc" style="font-size:58px;margin:0">'+(P.turn==='cpu'?'🤖':'💣')+'</div><div class="tc" style="font:900 44px Roboto;letter-spacing:.12em;color:#ffd75e;margin:0 0 6px">'+P.fr.toUpperCase()+'</div><div class="pbar" id="fz" style="height:12px"><i style="width:100%;background:#ff7a45"></i></div>';
 h+='<div class="tc" style="height:40px;font:900 28px Roboto;letter-spacing:.06em;margin:8px 0">'+(P.turn==='me'?esc(wup(P.cur))+'<span style="opacity:.4">|</span>':'<span style="opacity:.6;font-size:18px">Computer is thinking…</span>')+'</div>';
 K_set('<div style="display:flex;flex-direction:column;align-items:center;height:100%">'+h+'<div style="flex:1"></div>'+kbd({}) +'</div>');
 K_hud([['Lives','❤️'.repeat(Math.max(0,P.lives))+(ST.mode==='duel'?' · 🤖'+P.cl:'')],[ST.mode==='sprint'?'Words':'Score',P.ans+(ST.mode==='sprint'?'/15':'')],['Time',ST.mode==='sprint'?K_fmt((Date.now()-P.t0s)/1000):'—']]);K_ctl([])}
function act(d){if(P.over||d.a!=='k'||P.turn!=='me')return;var v=d.v;
 if(v==='back'){P.cur=P.cur.slice(0,-1);draw()}
 else if(v==='enter'){var w=P.cur;if(w.indexOf(P.fr)<0){toast('Must contain '+P.fr.toUpperCase());shk('.tc');return}if(!isW(w)){toast('Not in word list');return}if(P.used[w]){toast('Already used');return}
  P.used[w]=1;P.ans++;P.last='✔ '+w.toUpperCase();
  if(ST.mode==='sprint'&&P.ans>=15){P.over=1;var t=Math.round((Date.now()-P.t0s)/1000);draw();K_end('Defused! 💣','15 words in '+K_fmt(t),true,t,400);return}
  P.fr=newFrag();if(ST.mode==='duel')P.turn='cpu';reset();draw()}
 else if(P.cur.length<18){P.cur+=v;draw()}}
K_run(G);
