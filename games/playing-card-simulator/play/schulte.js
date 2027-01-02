var G={id:'schulte',name:'Number Hunt',emoji:'🔍',tag:'Find the numbers in order across a scrambled grid. Pure visual speed.',
 opts:[{g:'Variant',k:'mode',l:'Order',v:[['asc','Count up'],['desc','Count down'],['rb','Red & black']],def:'asc'},
 {g:'Variant',k:'n',l:'Grid',v:[[3,'3×3'],[4,'4×4'],[5,'5×5'],[6,'6×6']],def:5},
 {g:'Settings',k:'shuffle',l:'After each tap',v:[[false,'Keep grid'],[true,'Reshuffle']],def:false},
 {g:'Settings',k:'pen',l:'Wrong tap',v:[[0,'No penalty'],[1000,'+1 s'],[2000,'+2 s']],def:1000}],
 low:true,key:function(s){return s.mode+' '+s.n+'x'+s.n+(s.shuffle?' sh':'')},fmt:tsec2,
 how:'<p>Tap the numbers in order as fast as you can. <b>Count up</b> goes 1 → last, <b>Count down</b> goes from the biggest number to 1.</p><p><b>Red &amp; black</b> alternates: black 1, red highest, black 2, red next lowest… The grid prompt tells you what to find next. <b>Reshuffle</b> mixes the board after every correct tap. Lowest time wins.</p>',start:start,act:function(){}};
function tgt(k){var N=P.n*P.n;if(ST.mode==='asc')return {v:k+1,c:'b'};if(ST.mode==='desc')return {v:N-k,c:'b'};var rc=Math.floor(N/2);return k%2===0?{v:k/2+1,c:'b'}:{v:rc-(k-1)/2,c:'r'}}
function build(){var N=P.n*P.n,L=[];if(ST.mode==='rb'){var bc=Math.ceil(N/2),rc=Math.floor(N/2);for(var i=1;i<=bc;i++)L.push({v:i,c:'b'});for(var j=1;j<=rc;j++)L.push({v:j,c:'r'})}else for(var k=1;k<=N;k++)L.push({v:k,c:'b'});P.cells=shuf(L)}
function start(){P={n:ST.n,k:0,el:0,run:false,pen:0};build();draw();pd(tap);loop(function(dt){if(P.run){P.el+=dt;hud()}})}
function hud(){var t=tgt(Math.min(P.k,P.n*P.n-1));K_hud([['Time',tsec2(P.el+P.pen)],['Find',(ST.mode==='rb'?(t.c==='r'?'🔴 ':'⚫ '):'')+t.v],['Done',P.k+'/'+P.n*P.n]])}
function draw(){var n=P.n,s=Math.max(30,Math.min(80,Math.floor(Math.min($('table').clientWidth-16,$('table').clientHeight-16)/n)-5)),h='<div id="kmsg"></div><div style="display:grid;grid-template-columns:repeat('+n+','+s+'px);gap:5px">';
  P.cells.forEach(function(c,i){h+='<div class="big" data-i="'+i+'" style="width:'+s+'px;height:'+s+'px;border-radius:9px;font-size:'+Math.round(s*.5)+'px;background:'+(c.d?'rgba(255,255,255,.06)':'#f4efe2')+';color:'+(c.d?'#fff3':c.c==='r'?'#d1242f':'#14171c')+';box-shadow:inset 0 -3px 0 #0003">'+c.v+'</div>'});
  K_set(h+'</div>');hud();K_ctl([])}
function tap(e){var t=e.target.closest('[data-i]');if(!t)return;var c=P.cells[+t.dataset.i];if(c.d)return;P.run=true;var g=tgt(P.k);
  if(c.v===g.v&&c.c===g.c){c.d=1;P.k++;if(P.k>=P.n*P.n){P.over=1;hud();var tm=Math.round(P.el+P.pen);K_end('Found them all!','Time '+tsec2(tm),true,tm,300,true);draw();return}
    if(ST.shuffle){var rest=P.cells.filter(function(x){return !x.d}),dn=P.cells.filter(function(x){return x.d});P.cells=shuf(rest.concat(dn))}draw()}
  else{P.pen+=ST.pen;t.style.background='#c0392b';t.classList.add('shk');hud()}}
K_run(G);
