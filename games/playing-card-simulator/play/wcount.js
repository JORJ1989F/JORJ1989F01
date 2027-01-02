var P=null;
var G={id:'wcount',name:'Longest Word',emoji:'⏱️',tag:'Pick your letters, then find the longest word before the clock runs out.',
 opts:[{g:'Variant',k:'mode',l:'Letters',v:[['pick','You choose'],['random','Random'],['hard','Few vowels']],def:'pick'},
 {g:'Variant',k:'rounds',l:'Rounds',v:[[3,'3'],[5,'5'],[10,'10']],def:5},
 {g:'Board',k:'n',l:'Rack size',v:[[7,'7'],[9,'9'],[11,'11']],def:9},
 {g:'Settings',k:'time',l:'Time per round',v:[[30,'30 s'],[45,'45 s'],[60,'60 s']],def:45}],
 key:function(s){return s.mode+' '+s.rounds+' '+s.n+' '+s.time},fmt:function(v){return v+' pts'},
 how:'<p>Build the longest word you can from the rack. In <b>You choose</b> mode tap Vowel or Consonant to deal each letter. Each tile can be used once. Your score for a round is the length of your longest valid word (a word using the whole rack scores double).</p><p>After each round you see the longest word that was possible.</p>',start:start,act:act};
var V='eeeeeeeeaaaaaaaiiiiiiooooouuu',C='ttttttnnnnnnrrrrrrssssssllllddddgggbbccmmppffhhvvwwyykjxqz';
function start(){P={r:0,tot:0,best:0,over:0};physKey(function(k){act({a:'k',v:k})});nr()}
function nr(){P.r++;P.rack=[];P.cur=[];P.found=[];P.ph=ST.mode==='pick'?'pick':'play';P.msg='';
 if(ST.mode!=='pick'){var nv=ST.mode==='hard'?2+R(2):3+R(2),best;for(var t=0;t<30;t++){var a=[];for(var i=0;i<ST.n;i++)a.push(i<nv?pick(V.split('')):pick(C.split('')));shuf(a);P.rack=a;if(bestW(a).length>=5)break}beginPlay()}
 else draw()}
function beginPlay(){P.ph='play';P.t0=Date.now();P.bw=bestW(P.rack);P.sc=0;P.msg='';draw();var r=P.r,e=K.ep;loop(function(){if(P.ph!=='play'||P.r!==r)return;hudu();if(Date.now()-P.t0>=ST.time*1000)endR()})}
function bestW(rack){var b='';ALLW.forEach(function(w){if(w.length>b.length&&w.length<=rack.length&&subset(w,rack))b=w});return b}
function hudu(){var l=P.ph==='play'?Math.max(0,ST.time-Math.floor((Date.now()-P.t0)/1000)):ST.time;K_hud([['Round',P.r+'/'+ST.rounds],['Total',P.tot+(P.ph==='play'?' (+'+P.sc+')':'')],['Time',l+'s']])}
function draw(){var T=$('table'),n=ST.n,sz=Math.min(46,Math.floor((T.clientWidth-16)/Math.min(n,8))-5),h='';
 if(P.ph==='pick'){h='<div class="tc" style="margin:10px 0 6px;font-weight:800">Choose '+(n-P.rack.length)+' more letter'+(n-P.rack.length===1?'':'s')+'</div><div class="wrow" style="flex-wrap:wrap;min-height:'+(sz+8)+'px">'+P.rack.map(function(c){return tl(c,sz,'f')}).join('')+'</div>';
  K_set('<div style="display:flex;flex-direction:column;align-items:center;height:100%">'+h+'<div style="flex:1"></div><div class="wrow" style="gap:12px;margin:20px 0"><button class="wbtn pri" data-a="v" style="flex:1;max-width:170px;min-height:70px;font-size:22px">Vowel</button><button class="wbtn" data-a="c" style="flex:1;max-width:170px;min-height:70px;font-size:22px">Consonant</button></div></div>');K_ctl([]);hudu();return}
 var cs=P.cur.map(function(i){return P.rack[i]}).join('');
 h='<div id="kmsg" class="tc" style="min-height:20px;margin:4px 0">'+(P.msg||'Longest valid word so far: '+(P.sc||0))+'</div><div class="wrow" style="margin:6px 0;min-height:'+(sz+6)+'px">'+(P.cur.length?P.cur.map(function(i){return tl(P.rack[i],sz,'s','data-a="pop"')}).join(''):'<div style="opacity:.5;align-self:center">Tap tiles or type</div>')+'</div><div class="wrow" style="flex-wrap:wrap;margin:8px 0">'+P.rack.map(function(c,i){return tl(c,sz,P.cur.indexOf(i)>=0?'x':'f b','data-a="t" data-v="'+i+'"')}).join('')+'</div>';
 if(P.ph==='res')h+='<div class="tc" style="margin-top:8px">Best possible: <b style="color:#ffd75e">'+P.bw.toUpperCase()+'</b> ('+P.bw.length+')</div>';
 K_set('<div style="display:flex;flex-direction:column;height:100%">'+h+'</div>');K_ctl(P.ph==='res'?[['next','▶️',P.r>=ST.rounds?'Finish':'Next round',false,1]]:[['del','⌫','Delete'],['shuf','🔀','Shuffle'],['ok','✔','Enter'],['done','🏁','Done']]);hudu()}
function act(d){if(P.over)return;
 if(P.ph==='pick'){if(d.a==='v'||d.a==='c'){P.rack.push(d.a==='v'?pick(V.split('')):pick(C.split('')));if(P.rack.length>=ST.n){shuf(P.rack);beginPlay()}else draw()}return}
 if(P.ph==='res'){if(d.a==='next'){if(P.r>=ST.rounds){P.over=1;K_end('Finished! ⏱️','Total: '+P.tot+' pts over '+ST.rounds+' rounds',true,P.tot,400)}else nr()}return}
 if(d.a==='t'){var i=+d.v;if(P.cur.indexOf(i)<0){P.cur.push(i);P.msg='';draw()}}
 else if(d.a==='pop'||d.a==='del'){P.cur.pop();draw()}
 else if(d.a==='shuf'){shuf(P.rack);P.cur=[];draw()}
 else if(d.a==='done')endR();
 else if(d.a==='k'){var v=d.v;if(v==='back'){P.cur.pop();draw()}else if(v==='enter')act({a:'ok'});else{var j=-1;P.rack.forEach(function(c,i){if(j<0&&c===v&&P.cur.indexOf(i)<0)j=i});if(j>=0){P.cur.push(j);draw()}}}
 else if(d.a==='ok'){var w=P.cur.map(function(i){return P.rack[i]}).join('');if(w.length<3){toast('Too short');return}if(!isW(w)){toast(w.toUpperCase()+' not in word list');shk('.wrow');return}
  var s=w.length===P.rack.length?w.length*2:w.length;if(s>P.sc){P.sc=s;P.msg='New best: '+w.toUpperCase()+' (+'+s+')'}else P.msg=w.toUpperCase()+' ok (not longer)';P.cur=[];draw()}}
function endR(){if(P.ph!=='play')return;P.ph='res';P.tot+=P.sc;draw()}
K_run(G);
