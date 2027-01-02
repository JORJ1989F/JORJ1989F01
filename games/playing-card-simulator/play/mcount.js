MG({id:'mcount',name:'Count Recall',emoji:'🔟',tag:'Pictures flash on a field — how many of one kind?',
 opts:[{g:'Board',k:'k',l:'Kinds',v:[[2,'2 kinds'],[3,'3 kinds'],[4,'4 kinds']],def:3},{g:'Variant',k:'in',l:'Answer by',v:[['c','Choices'],['t','Typing']],def:'c'},{g:'Board',k:'f',l:'Field',v:[['s','Small (6×4)'],['l','Large (8×6)']],def:'s'}],
 how:'<p>Several kinds of pictures are scattered on a field for a short while. Then you are asked to count one kind.</p>',
 gen:function(L){var cols=ST.f==='s'?6:8,rows=ST.f==='s'?4:6,N=cols*rows,kinds=sample(EM.all,ST.k),tot=Math.min(Math.floor(N*.6),5+L*2),cnt=kinds.map(function(){return 1}),i;for(i=ST.k;i<tot;i++)cnt[R(ST.k)]++;var cells=[];kinds.forEach(function(e,j){for(var c=0;c<cnt[j];c++)cells.push(e)});var tg=R(ST.k),pos=sample(range2(N),cells.length),grid=[];for(i=0;i<N;i++)grid.push('');pos.forEach(function(p,j){grid[p]=cells[j]});
  var q={show:gh(N,cols,function(i){return {h:grid[i],s:'background:transparent;border-color:transparent'}},cols===6?52:38,cols===6?30:22),ms:1200+tot*260,p:'How many '+kinds[tg]+' ?',q:'<span style="font-size:48px">'+kinds[tg]+'</span>'};
  if(ST.in==='t'){q.t='num';q.a=cnt[tg]}else{q.t='opt';q.o=uniq(nopts2(cnt[tg])).map(String);q.a=String(cnt[tg]);q.cols=4}return q}});
function range2(n){var a=[];for(var i=0;i<n;i++)a.push(i);return a}
function nopts2(a){var o=[a],t=0;while(o.length<4&&t<50){t++;var v=a+(R(5)-2);if(v>0&&o.indexOf(v)<0)o.push(v)}return o}
