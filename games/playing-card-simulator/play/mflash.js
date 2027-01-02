MG({id:'mflash',name:'Grid Flash',emoji:'🔲',tag:'Remember which squares lit up.',
 opts:[{g:'Board',k:'n',l:'Grid',v:[[3,'3×3'],[4,'4×4'],[5,'5×5'],[6,'6×6']],def:4},{g:'Variant',k:'w',l:'Shown',v:[['t','All together'],['o','One at a time']],def:'t'},{g:'Variant',k:'c',l:'Lit squares',v:[['a','Grows with level'],['f','Always a third']],def:'a'}],
 how:'<p>Some squares light up. Tap exactly those squares. The round checks when you have tapped as many as were lit; tap a square again to unselect.</p>',
 gen:function(L){var n=ST.n,N=n*n,k=ST.c==='f'?Math.max(2,Math.round(N/3)):Math.min(Math.floor(N*.55),2+Math.ceil(L*.7)),set=sample(range(N),k),cells=range(N).map(function(){return ''});
  var q={t:'set',cells:cells,cols:n,set:set,p:'Tap the '+k+' squares that lit up',cs:n>=5?52:70,ch:34,sp:'Watch the lights…'};
  if(ST.w==='o'){q.items=cells;q.flash=shuf(set.slice());q.each=700}else{q.show=gh(N,n,function(i){return {c:set.indexOf(i)>=0?'lit':''}},n>=5?52:70);q.ms=900+380*k}return q}});
function range(n){var a=[];for(var i=0;i<n;i++)a.push(i);return a}
