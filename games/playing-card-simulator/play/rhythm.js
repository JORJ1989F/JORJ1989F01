var PATS={a:'1011',b:'1101',c:'1001',d:'1110',e:'1010'};
var G={id:'rhythm',name:'Beat Tapper',emoji:'🥁',tag:'Tap in time as the notes reach the gold line. Feel the groove.',
 opts:[{g:'Variant',k:'mode',l:'Mode',v:[['beat','On the beat'],['pat','Pattern'],['off','Off the beat']],def:'beat'},
 {g:'Variant',k:'bpm',l:'Tempo',v:[[60,'60 BPM'],[90,'90 BPM'],[120,'120 BPM'],[150,'150 BPM']],def:90},
 {g:'Variant',k:'beats',l:'Length',v:[[16,'16 beats'],[32,'32 beats']],def:16},
 {g:'Settings',k:'pat',l:'Pattern',h:'Pattern mode: ● = tap, ○ = rest',v:[['a','● ○ ● ●'],['b','● ● ○ ●'],['c','● ○ ○ ●'],['d','● ● ● ○'],['e','● ○ ● ○']],def:'a'},
 {g:'Settings',k:'win',l:'Timing window',v:[[1.4,'Wide'],[1,'Normal'],[.75,'Tight']],def:1},
 {g:'Settings',k:'snd',l:'Metronome click',v:[[true,'On'],[false,'Off']],def:true}],
 key:function(s){return s.mode+' '+s.bpm+' '+s.beats+' w'+s.win+(s.mode==='pat'?' '+s.pat:'')},fmt:function(v){return v+' pts'},
 how:'<p>Notes slide toward the gold line. Tap the moment a note touches it. <b>Perfect</b> is worth 3 points, <b>Good</b> 2, <b>OK</b> 1; a wild extra tap costs a point.</p><p><b>On the beat</b> asks for a tap on every beat. <b>Pattern</b> repeats a 4-beat pattern: tap the ● beats and rest on the ○ beats. <b>Off the beat</b> asks you to tap <i>between</i> the metronome clicks. Turn the click off if you want to keep time by sight alone.</p>',start:start,act:function(){}};
function start(){var p=60000/ST.bpm,T=[],B=ST.beats,i;
  if(ST.mode==='beat')for(i=0;i<B;i++)T.push(i*p);else if(ST.mode==='off')for(i=0;i<B;i++)T.push((i+.5)*p);else{var pt=PATS[ST.pat];for(i=0;i<B;i++)if(pt[i%4]==='1')T.push(i*p)}
  P={p:p,T:T,J:T.map(function(){return null}),t:-2*p-300,fr:performance.now(),nb:-2,pts:0,pf:0,gd:0,ok:0,ms:0,ex:0,B:B,w:[45*ST.win,90*ST.win,150*ST.win]};
  var h='<div id="kmsg">Get ready…</div><div id="lane" style="position:relative;width:100%;height:150px;background:rgba(0,0,0,.35);border-radius:14px;overflow:hidden"><div style="position:absolute;left:64px;top:0;bottom:0;width:4px;background:#ffd75e;box-shadow:0 0 14px #ffd75e"></div><div id="nts"></div></div>';
  h+='<div class="big" id="tb" style="margin-top:14px;width:min(80%,260px);height:110px;font-size:34px;background:linear-gradient(#ffd75e,#e08a00);color:#3a2400;box-shadow:0 7px 0 #9a5a00">TAP</div>';
  K_set(h);K_ctl([]);pd(tap);var N='';T.forEach(function(t,i){N+='<div class="nt" data-i="'+i+'" style="position:absolute;top:50%;left:0;width:38px;height:38px;margin:-19px 0 0 -19px;border-radius:50%;background:'+(ST.mode==='off'?'#7dc7ff':'#ff7ac8')+';box-shadow:0 0 10px #fff8;will-change:transform"></div>'});$('nts').innerHTML=N;
  var tk='';for(i=0;i<B;i++)tk+='<i class="tk" data-b="'+i+'" style="position:absolute;top:0;width:2px;height:12px;background:#fff4"></i>';$('nts').insertAdjacentHTML('beforeend',tk);
  hud();loop(tick)}
function hud(){K_hud([['Points',P.pts],['Perfect',P.pf],['Streak',P.st||0]])}
function tick(dt){P.t+=dt;P.fr=performance.now();var t=P.t;
  while(P.nb*P.p<=t&&P.nb<P.B){if(ST.snd&&P.nb>=-2)tone(P.nb%4===0?880:660,.06,.1);P.nb++}
  document.querySelectorAll('.nt').forEach(function(e){var i=+e.dataset.i,x=64+(P.T[i]-t)*.33;e.style.transform='translateX('+x+'px)';e.style.opacity=P.J[i]!==null?'.15':'1'});
  document.querySelectorAll('.tk').forEach(function(e){var x=64+(+e.dataset.b*P.p-t)*.33;e.style.transform='translateX('+x+'px)'});
  var m=$('kmsg');if(t<0&&m)m.textContent='Get ready… '+Math.ceil(-t/P.p)+'';
  for(var i=0;i<P.T.length;i++)if(P.J[i]===null&&t-P.T[i]>P.w[2]){P.J[i]=-1;P.ms++;P.st=0;if(m)m.textContent='Miss'}
  var last=P.T[P.T.length-1];if(t>last+P.w[2]+300&&!P.over)fin();hud()}
function tap(){var t=P.t+(performance.now()-P.fr),m=$('kmsg'),bi=-1,bd=1e9;
  for(var i=0;i<P.T.length;i++)if(P.J[i]===null){var d=Math.abs(t-P.T[i]);if(d<bd){bd=d;bi=i}}
  var b=$('tb');b.style.transform='scale(.95)';setTimeout(function(){b.style.transform=''},70);
  if(bi<0||bd>P.w[2]+25){if(t>-P.p){P.ex++;P.pts=Math.max(0,P.pts-1);P.st=0;if(m)m.textContent='Extra tap −1'}return}
  var d2=t-P.T[bi],g=bd<=P.w[0]?3:bd<=P.w[1]?2:1;P.J[bi]=g;P.pts+=g;P.st=(P.st||0)+1;if(g===3)P.pf++;else if(g===2)P.gd++;else P.ok++;
  if(m)m.textContent=(g===3?'PERFECT!':g===2?'Good':'OK')+(g<3?(d2<0?' · early':' · late'):'')}
function fin(){P.over=1;var mx=P.T.length*3,pc=Math.round(100*P.pts/mx);K_end(pc>=90?'Groove master! 🥁':pc>=60?'Nice rhythm':'Keep practising',P.pts+' / '+mx+' points · '+P.pf+' perfect · '+P.gd+' good · '+P.ok+' ok · '+P.ms+' missed',true,P.pts,300,true)}
K_run(G);
