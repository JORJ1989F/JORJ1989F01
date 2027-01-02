var NB=null;
var G={id:'mnback',name:'N-Back Stream',emoji:'🔁',tag:'Spot when it matches the one from N steps ago.',
 opts:[{g:'Variant',k:'n',l:'N (steps back)',v:[[1,'1-back'],[2,'2-back'],[3,'3-back']],def:2},{g:'Variant',k:'m',l:'Stimulus',v:[['p','Position'],['l','Letter'],['d','Dual (both)']],def:'p'},{g:'Board',k:'t',l:'Trials',v:[[20,'20'],[30,'30'],[45,'45']],def:20},{g:'Variant',k:'s',l:'Pace',v:[['s','Slow (3 s)'],['n','Normal (2.2 s)'],['f','Fast (1.5 s)']],def:'n'}],
 low:false,key:function(s){return [s.n,s.m,s.t,s.s].join(' ')},fmt:function(v){return v+'%'},
 how:'<p>One item appears every few seconds. Tap <b>Match</b> when the current item is the same as the one <b>N steps back</b>. <b>Position</b> uses a 3×3 grid, <b>Letter</b> uses letters, <b>Dual</b> checks both with two buttons. Score is balanced accuracy (50% = guessing).</p>',start:start,act:act};
function start(){var N=+ST.n,T=+ST.t,seq=[],i;for(i=0;i<T;i++){var p,l;if(i>=N&&Math.random()<.3){p=seq[i-N].p}else p=R(9);if(i>=N&&Math.random()<.3){l=seq[i-N].l}else l=pick('CDFGHKLMNPQRST'.split(''));seq.push({p:p,l:l})}
 NB={seq:seq,i:-1,tap:[0,0],h:[0,0],fa:[0,0],m:[0,0],cr:[0,0],nm:[0,0],over:0,sid:0};physKey(function(k){if(k==='a'||k==='enter'||k===' ')act({a:'m1'});if(k==='l')act({a:'m2'})});step()}
function dur(){return ST.s==='s'?3000:ST.s==='f'?1500:2200}
function step(){var b=NB,sid=++b.sid;if(b.i>=0)evalT();b.i++;if(b.i>=b.seq.length)return finish();b.tap=[0,0];draw(true);var e=K.ep;setTimeout(function(){if(NB!==b||b.sid!==sid||e!==K.ep)return;draw(false)},Math.min(1000,dur()*.5));setTimeout(function(){if(NB!==b||b.sid!==sid||e!==K.ep||b.over)return;step()},dur())}
function evalT(){var b=NB,N=+ST.n,t=b.i;if(t<N)return;[0,1].forEach(function(k){if(k===0&&ST.m==='l')return;if(k===1&&ST.m==='p')return;var key=k?'l':'p',isM=b.seq[t][key]===b.seq[t-N][key];if(isM){b.m[k]++;if(b.tap[k])b.h[k]++}else{b.nm[k]++;if(!b.tap[k])b.cr[k]++;else b.fa[k]++}})}
function draw(on){var b=NB,s=b.seq[b.i],h='',N=+ST.n;
 if(ST.m==='l')h='<div class="tc" style="font:900 120px Roboto;height:190px;display:flex;align-items:center;justify-content:center">'+(on?s.l:'')+'</div>';
 else h=gh(9,3,function(i){return {c:on&&i===s.p?'lit':'',h:ST.m==='d'&&on&&i===s.p?s.l:''}},84,34);
 var btns='<div style="display:flex;gap:10px;margin:10px 8px">'+(ST.m!=='l'?'<button class="wbtn pri" data-a="m1" style="flex:1;min-height:64px;font-size:20px">'+(ST.m==='d'?'Position match':'Match')+'</button>':'')+(ST.m!=='p'?'<button class="wbtn pri" data-a="m2" style="flex:1;min-height:64px;font-size:20px">'+(ST.m==='d'?'Letter match':'Match')+'</button>':'')+'</div>';
 K_set('<div style="display:flex;flex-direction:column;height:100%;overflow:auto"><div class="tc" style="margin:8px 0;font-weight:800;opacity:.9">Trial '+(b.i+1)+' / '+b.seq.length+' · is it the same as '+N+' back?</div>'+h+btns+'</div>');K_hud([['Trial',(b.i+1)+'/'+b.seq.length],['N-back',N],['Hits',b.h[0]+b.h[1]]]);K_ctl([])}
function act(d){var b=NB;if(!b||b.over)return;if(d.a==='m1'){b.tap[ST.m==='l'?1:0]=1;toast('✔ Match logged')}if(d.a==='m2'){b.tap[1]=1;toast('✔ Match logged')}}
function finish(){var b=NB;b.over=1;var ks=ST.m==='p'?[0]:ST.m==='l'?[1]:[0,1],sc=[],hits=0,mt=0,fa=0;ks.forEach(function(k){var hr=b.m[k]?b.h[k]/b.m[k]:1,cr=b.nm[k]?b.cr[k]/b.nm[k]:1;sc.push((hr+cr)/2);hits+=b.h[k];mt+=b.m[k];fa+=b.fa[k]});var pct=Math.round(100*sc.reduce(function(a,c){return a+c},0)/sc.length);K_end('Finished',hits+' of '+mt+' matches found · '+fa+' false alarms',true,pct,400,true)}
K_run(G);
