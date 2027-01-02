var LET='CHKLQRST'.split('');
var G={id:'nback',name:'N-Back',emoji:'🧠',tag:'Does this match the one from N steps ago? A true working-memory workout.',
 opts:[{g:'Variant',k:'n',l:'N',h:'How far back to compare',v:[[1,'1-back'],[2,'2-back'],[3,'3-back']],def:2},
 {g:'Variant',k:'kind',l:'Track',v:[['pos','Position'],['letter','Letter'],['dual','Both (dual)']],def:'pos'},
 {g:'Settings',k:'trials',l:'Trials',v:[[20,'20'],[30,'30'],[40,'40']],def:20},
 {g:'Settings',k:'speed',l:'Pace',v:[[2600,'Relaxed'],[2000,'Normal'],[1500,'Fast']],def:2000}],
 key:function(s){return s.n+'back '+s.kind+' '+s.trials+' '+s.speed},fmt:function(v){return v+'%'},
 how:'<p>Squares light up one at a time (and letters appear). Press <b>Match</b> when the current one is the <b>same as the one N steps ago</b>: with 2-back, compare to the one before the previous.</p><p><b>Dual</b> tracks the position and the letter at the same time, with a button for each. The first N trials cannot match. Your score is balanced accuracy: hits on real matches and correct rests together, so mashing the button does not help.</p>',start:start,act:act};
function mkseq(){var s=[],N=ST.n;for(var i=0;i<ST.trials;i++){var p=R(9),l=pick(LET);if(i>=N){if(Math.random()<.3)p=s[i-N].p;if(Math.random()<.3)l=s[i-N].l}s.push({p:p,l:l})}return s}
function start(){P={i:0,t:0,seq:mkseq(),prs:{p:false,l:false},h:0,m:0,fa:0,cr:0,tm:0,nt:0,over:0};draw();loop(tick)}
function types(){return ST.kind==='pos'?['p']:ST.kind==='letter'?['l']:['p','l']}
function tick(dt){P.t+=dt;if(P.t>=ST.speed){judge();P.i++;P.t=0;P.prs={p:false,l:false};if(P.i>=ST.trials){fin();return}draw()}else if(P.t-dt<650&&P.t>=650)stim(false)}
function judge(){if(P.i<ST.n)return;types().forEach(function(k){var tg=P.seq[P.i][k]===P.seq[P.i-ST.n][k];if(tg){P.nt++;if(P.prs[k])P.h++;else P.m++}else{P.tm++;if(P.prs[k])P.fa++;else P.cr++}})}
function stim(on){var c=document.querySelector('[data-p].on');if(c&&!on){c.classList.remove('on');c.style.background='rgba(255,255,255,.12)';c.textContent=''}var L=$('bigl');if(L&&!on)L.textContent=''}
function hud(){K_hud([['Trial',Math.min(P.i+1,ST.trials)+'/'+ST.trials],['Hits',P.h],['False',P.fa]])}
function draw(){var s=Math.min(86,K_fit(3,30,150)),cur=P.seq[P.i],h='<div id="kmsg">Match with '+ST.n+' step'+(ST.n>1?'s':'')+' back</div>';
  if(ST.kind==='letter')h+='<div id="bigl" class="big" style="width:150px;height:150px;margin:20px 0;font-size:96px;background:rgba(255,255,255,.1)">'+cur.l+'</div>';
  else{h+='<div class="tg" style="grid-template-columns:repeat(3,'+s+'px);gap:7px;margin:14px 0">';for(var i=0;i<9;i++){var on=i===cur.p;h+='<div class="big'+(on?' on':'')+'" data-p="'+i+'" style="width:'+s+'px;height:'+s+'px;border-radius:12px;font-size:'+Math.round(s*.6)+'px;background:'+(on?'linear-gradient(#7dc7ff,#2a7de1)':'rgba(255,255,255,.12)')+'">'+(on&&ST.kind==='dual'?cur.l:'')+'</div>'}h+='</div>'}
  h+='<div style="display:flex;gap:10px;width:100%;max-width:400px;margin-top:8px">';
  if(ST.kind==='dual')h+='<button data-a="m" data-k="p" style="flex:1;height:64px;border:0;border-radius:14px;background:#2a7de1;color:#fff;font:900 17px Roboto,Arial,sans-serif">▦ Position match</button><button data-a="m" data-k="l" style="flex:1;height:64px;border:0;border-radius:14px;background:#d1452f;color:#fff;font:900 17px Roboto,Arial,sans-serif">Aa Letter match</button>';
  else h+='<button data-a="m" data-k="'+(ST.kind==='pos'?'p':'l')+'" style="flex:1;height:64px;border:0;border-radius:14px;background:#2a7de1;color:#fff;font:900 20px Roboto,Arial,sans-serif">✔ Match!</button>';
  K_set(h+'</div>');hud();K_ctl([])}
function act(d){if(d.a!=='m'||P.over)return;P.prs[d.k]=true;var b=document.querySelector('[data-a="m"][data-k="'+d.k+'"]');if(b){b.style.filter='brightness(1.5)';b.style.transform='scale(.97)'}}
function fin(){P.over=1;var tp=P.nt?P.h/P.nt:1,tn=P.tm?P.cr/P.tm:1,sc=Math.round(100*(tp+tn)/2);K_end(sc>=85?'Sharp mind! 🧠':sc>=65?'Nice work':'Keep training','Hits '+P.h+'/'+P.nt+' · false alarms '+P.fa+' · accuracy '+sc+'%',true,sc,300,true)}
K_run(G);
