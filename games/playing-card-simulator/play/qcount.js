var G={id:'qcount',name:'Quick Count',emoji:'👁️',tag:'Dots flash on screen for a heartbeat. How many did you see?',
 opts:[{g:'Variant',k:'mode',l:'Mode',v:[['count','Count all'],['color','Count the red ones'],['compare','Which side has more']],def:'count'},
 {g:'Variant',k:'max',l:'Dots',v:[[6,'Few'],[9,'Some'],[15,'Many'],[25,'Lots']],def:9},
 {g:'Settings',k:'show',l:'Flash time',v:[[500,'0.5 s'],[1000,'1 s'],[2000,'2 s']],def:1000},
 {g:'Settings',k:'rounds',l:'Rounds',v:[[10,'10'],[15,'15'],[20,'20']],def:10}],
 key:function(s){return s.mode+' '+s.max+' '+s.show+' '+s.rounds},fmt:function(v){return v+' right'},
 how:'<p>A burst of dots flashes up and disappears. <b>Count all</b>: pick how many there were. <b>Count the red ones</b>: ignore the blue ones. <b>Which side has more</b>: two clusters flash, tap the side that had more dots.</p><p>Shorter flash times and more dots make it harder. Score is how many rounds you get right.</p>',start:start,act:act};
function start(){P={r:0,ok:0,ph:'show',q:null,over:0};round()}
function dots(n,w,h,col,min){var out=[],tries=0,d=min||28;while(out.length<n){var x=rf(14,w-14),y=rf(14,h-14),good=true;for(var i=0;i<out.length;i++)if(Math.hypot(out[i].x-x,out[i].y-y)<d){good=false;break}if(good)out.push({x:x,y:y,c:col});else if(++tries>400){tries=0;d=Math.max(14,d-2)}}return out}
function round(){var m=ST.max,q={};
  if(ST.mode==='count'){q.n=ri(Math.max(2,Math.round(m*.4)),m);q.d=dots(q.n,300,300,'#ffd75e');q.ans=q.n}
  else if(ST.mode==='color'){var tot=ri(Math.round(m*1.2),Math.round(m*1.7)),red=ri(2,Math.max(3,Math.round(m*.7)));q.d=dots(tot,300,300,'#4aa3ff');for(var i=0;i<red;i++)q.d[i].c='#ff5d6c';q.ans=red}
  else{var a=ri(Math.max(3,Math.round(m*.4)),m),ratio=Math.max(.15,.5-P.r*.03),b=Math.max(1,Math.round(a*(1+ratio)));if(b===a)b=a+1;if(Math.random()<.5){q.l=dots(a,150,260,'#ffd75e',26);q.r=dots(b,150,260,'#ffd75e',26);q.ans=1}else{q.l=dots(b,150,260,'#ffd75e',26);q.r=dots(a,150,260,'#ffd75e',26);q.ans=0}}
  if(ST.mode!=='compare'){var o={};o[q.ans]=1;var l=[q.ans];while(l.length<4){var v=q.ans+ri(-3,3);if(v<1||o[v])continue;o[v]=1;l.push(v)}q.o=l.sort(function(a,b){return a-b})}
  P.q=q;P.ph='show';P.fb=null;draw();later(ST.show,function(){P.ph='ask';draw()})}
function hud(){K_hud([['Round',Math.min(P.r+1,ST.rounds)+'/'+ST.rounds],['Right',P.ok],['Flash',(ST.show/1000)+'s']])}
function draw(){var q=P.q,h='<div id="kmsg">'+(P.ph==='show'?'Watch!':ST.mode==='compare'?'Which side had more dots?':ST.mode==='color'?'How many RED dots?':'How many dots?')+'</div>';
  function box(w,hh,arr,attr){return '<div '+attr+' style="position:relative;width:'+w+'px;height:'+hh+'px;background:rgba(0,0,0,.35);border-radius:14px;'+(P.ph==='ask'&&attr?'cursor:pointer;border:3px solid '+(P.fb?(+attr.match(/data-s="(\d)"/)[1]===q.ans?'#4cd07a':'#ff5d6c'):'#fff4'):'')+'">'+(P.ph==='show'?arr.map(function(d){return '<i style="position:absolute;left:'+(d.x-10)+'px;top:'+(d.y-10)+'px;width:20px;height:20px;border-radius:50%;background:'+d.c+'"></i>'}).join(''):(attr?'<div class="big" style="height:100%;font-size:60px;opacity:.5">?</div>':''))+'</div>'}
  if(ST.mode==='compare')h+='<div style="display:flex;gap:10px;margin-top:14px">'+box(150,260,q.l,'data-a="s" data-s="0"')+box(150,260,q.r,'data-a="s" data-s="1"')+'</div>';
  else{h+=box(300,300,q.d,'');if(P.ph==='ask')h+=keypad(q.o.map(function(v){return [v,v]}),4)}
  K_set(h);hud();K_ctl([])}
function act(d){if(P.ph!=='ask'||P.fb||P.over)return;var pick_=d.a==='s'?+d.s:+d.v;if(d.a!=='s'&&d.a!=='k')return;var ok=pick_===P.q.ans;if(ok)P.ok++;P.fb={ok:ok};P.r++;
  if(ST.mode!=='compare')toast(ok?'✔ Correct!':'It was '+P.q.ans);else toast(ok?'✔ Correct!':'Other side!');draw();
  if(P.r>=ST.rounds){P.over=1;K_end('Finished!',P.ok+' of '+ST.rounds+' correct',true,P.ok,600,true);return}later(900,round)}
K_run(G);
