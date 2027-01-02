var PAIRS=[['🍎','🍅'],['😀','😃'],['🌕','🌝'],['🐶','🐕'],['🍋','🧀'],['🔵','🔷'],['😊','☺️'],['⭐','🌟'],['🍩','🥯'],['🐱','🐈'],['🧡','❤️'],['🍊','🏀']];
var G={id:'oddc',name:'Odd One Out',emoji:'🕵️',tag:'One tile is just a little different. Spot it before time runs out.',
 opts:[{g:'Variant',k:'mode',l:'Mode',v:[['timed','Timed 60 s'],['lives','3 lives'],['sprint','Sprint 15 levels']],def:'timed'},
 {g:'Variant',k:'kind',l:'Look for',v:[['shade','Shade'],['hue','Hue'],['emoji','Emoji']],def:'shade'},
 {g:'Settings',k:'max',l:'Biggest board',v:[[5,'5×5'],[6,'6×6'],[8,'8×8']],def:6}],
 get low(){return ST.mode==='sprint'},key:function(s){return s.mode+' '+s.kind+' '+s.max},fmt:function(v){return ST.mode==='sprint'?tsec(v):'Level '+v},
 how:'<p>Every tile looks the same except one. Tap the odd one. Each level gets harder: the board grows and the difference shrinks.</p><p><b>Timed</b> gives you 60 seconds, the score is the level you reach. <b>3 lives</b> ends after three wrong taps. <b>Sprint</b> is a race through 15 levels, lowest time wins.</p>',start:start,act:act};
function start(){P={L:1,left:60000,lives:3,el:0,odd:-1};loop(function(dt){P.el+=dt;if(ST.mode==='timed'){P.left-=dt;if(P.left<=0){P.left=0;hud();fin('Time!');return}}hud()});next()}
function hud(){K_hud([['Level',P.L],ST.mode==='timed'?['Time',Math.ceil(P.left/1000)+'s']:ST.mode==='lives'?['Lives','❤'.repeat(P.lives)]:['Time',tsec(P.el)],ST.mode==='sprint'?['Goal','15']:['Board',g()+'×'+g()]])}
function g(){return Math.min(ST.max,2+Math.floor((P.L-1)/2))}
function next(){var n=g(),tot=n*n;P.odd=R(tot);var h='<div id="kmsg"></div><div class="tg" style="grid-template-columns:repeat('+n+',var(--s));--s:'+Math.min(78,K_fit(n,16,10))+'px;gap:6px">',L=P.L;
  var hue=R(360),d=Math.max(3,26-L*1.5),a,b;
  if(ST.kind==='shade'){var l=50+rf(-8,8);a='hsl('+hue+',65%,'+l+'%)';b='hsl('+hue+',65%,'+(l+(Math.random()<.5?d:-d))+'%)'}
  else if(ST.kind==='hue'){a='hsl('+hue+',70%,55%)';b='hsl('+(hue+Math.max(4,34-L*2))%360+',70%,55%)'}
  else{var pr=PAIRS[Math.min(PAIRS.length-1,Math.floor((L-1)/2))];if(Math.random()<.5)pr=[pr[1],pr[0]];a=pr[0];b=pr[1]}
  for(var i=0;i<tot;i++){var v=i===P.odd?b:a;h+='<div class="tl" data-a="t" data-i="'+i+'" style="'+(ST.kind==='emoji'?'background:rgba(255,255,255,.12);font-size:'+Math.min(78,K_fit(n,16,10))*.62+'px':'background:'+v)+'">'+(ST.kind==='emoji'?v:'')+'</div>'}
  K_set(h+'</div>');K_ctl([]);hud()}
function act(d){if(d.a!=='t'||P.over)return;if(+d.i===P.odd){if(ST.mode==='sprint'&&P.L>=15){P.over=1;fin('Done!',true);return}P.L++;next()}
  else{if(ST.mode==='lives'){P.lives--;if(P.lives<=0){fin('Out of lives');return}toast('Not that one!')}else if(ST.mode==='timed'){P.left-=2000;toast('−2 seconds')}else{P.el+=2000;toast('+2 seconds')}hud()}}
function fin(t,sp){P.over=1;if(ST.mode==='sprint'){var tt=Math.round(P.el);K_end('Done!','15 levels in '+tsec(tt),true,tt,300,true)}else K_end(t,'You reached level '+P.L,true,P.L,300,true)}
K_run(G);
