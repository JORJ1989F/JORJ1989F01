var P=null;
var G={id:'wrecall',name:'Word Recall',emoji:'🧠',tag:'Memorise the words, then pick them out from a crowd of decoys.',
 opts:[{g:'Variant',k:'mode',l:'Mode',v:[['endless','Endless (3 lives)'],['five','5 levels'],['zen','Relaxed']],def:'endless'},
 {g:'Variant',k:'ord',l:'Recall',v:[[false,'Any order'],[true,'In order']],def:false},
 {g:'Board',k:'start',l:'Start with',v:[[3,'3 words'],[4,'4 words'],[6,'6 words']],def:3},
 {g:'Settings',k:'show',l:'Study time / word',v:[[1,'1 s'],[1.6,'1.6 s'],[2.5,'2.5 s']],def:1.6},
 {g:'Settings',k:'theme',l:'Words from',v:[['all','Everything'],['Animals','Animals'],['Food','Food'],['Nature','Nature'],['Jobs','Jobs']],def:'all'}],
 key:function(s){return s.mode+' '+s.ord+' '+s.start+' '+s.show+' '+s.theme},fmt:function(v){return 'Level '+v},
 how:'<p>A set of words is shown for a few seconds. When they vanish, tap the words you saw among the decoys. Each level adds one more word.</p><p><b>In order</b> means you must tap them in the order they were shown. <b>Endless</b> ends after 3 mistakes; <b>5 levels</b> is a short challenge; <b>Relaxed</b> never ends a run.</p>',start:start,act:act};
function start(){P={lv:0,n:ST.start,lives:3,over:0};round()}
function round(){var pool=ST.theme==='all'?cr(4,8):TH0[ST.theme],n=P.n,w=shuf(pool.slice()).slice(0,n),dec=shuf(pool.filter(function(x){return w.indexOf(x)<0})).slice(0,Math.max(n,6));P.w=w;P.opts=shuf(w.concat(dec.slice(0,Math.min(dec.length,Math.max(n,5)+2))));P.ph='show';P.pick=[];P.t0=Date.now();draw();var l=P.lv,tot=n*ST.show*1000,e=K.ep;
 loop(function(){if(P.ph!=='show'||P.lv!==l)return;var f=Date.now()-P.t0;var b=$('sb');if(b)b.firstChild.style.width=Math.max(0,100-f/tot*100)+'%';if(f>=tot){P.ph='rec';P.pick=[];draw()}})}
function hudu(){K_hud([['Level',P.lv+1],['Words',P.n],['Lives',ST.mode==='zen'?'∞':'❤️'.repeat(Math.max(0,P.lives))]])}
function draw(){var h='';
 if(P.ph==='show'){h='<div class="tc" id="kmsg" style="margin:12px 0 8px;font-weight:800">Memorise'+(ST.ord?' in order':'')+'…</div><div class="pbar" id="sb" style="height:10px"><i style="width:100%;background:#ffd75e"></i></div><div class="wlist" style="margin-top:16px;gap:10px">'+P.w.map(function(w,i){return '<div class="wbtn" style="font-size:22px;text-transform:capitalize;background:#f4efe2;color:#14171c">'+(ST.ord?(i+1)+'. ':'')+w+'</div>'}).join('')+'</div>'}
 else{h='<div class="tc" id="kmsg" style="margin:12px 0 8px;font-weight:800">Tap the '+P.n+' words you saw'+(ST.ord?' — in order':'')+' ('+P.pick.length+'/'+P.n+')</div><div class="wlist" style="gap:8px">'+P.opts.map(function(w){var k=P.pick.indexOf(w);return '<button class="wbtn'+(k>=0?' sel':'')+'" data-a="o" data-v="'+w+'" style="font-size:18px;text-transform:capitalize">'+(k>=0&&ST.ord?(k+1)+'. ':'')+w+'</button>'}).join('')+'</div>'}
 K_set('<div style="height:100%;overflow:auto">'+h+'</div>');hudu();K_ctl(P.ph==='rec'?[['clr','↩️','Clear']]:[])}
function act(d){if(P.over||K.busy)return;
 if(d.a==='clr'){P.pick=[];draw();return}
 if(d.a!=='o'||P.ph!=='rec')return;var w=d.v,k=P.pick.indexOf(w);if(k>=0){P.pick.splice(k,1);draw();return}P.pick.push(w);
 if(ST.ord&&P.w[P.pick.length-1]!==w){P.pick.pop();return miss(w)}
 if(!ST.ord&&P.w.indexOf(w)<0){P.pick.pop();return miss(w)}
 draw();if(P.pick.length>=P.n){P.lv++;if(ST.mode==='five'&&P.lv>=5){P.over=1;K_end('Great memory! 🧠','5 levels cleared',true,P.lv,400);return}P.n++;toast('Level '+(P.lv+1));lock(500,round)}}
function miss(w){toast('✖ '+w+' was not in the list');P.ph='res';if(ST.mode!=='zen')P.lives--;
 if(P.lives<=0&&ST.mode!=='zen'){P.over=1;K_end('Game over','Words: '+P.w.join(', ')+'<br>Reached level '+(P.lv+1),P.lv>0,P.lv,400,true);return}
 lock(900,function(){round()})}
K_run(G);
