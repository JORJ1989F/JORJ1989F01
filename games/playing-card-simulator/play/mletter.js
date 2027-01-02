MG({id:'mletter',name:'Letter Span',emoji:'🔤',tag:'Letters flash by; type them back.',
 opts:[{g:'Variant',k:'d',l:'Recall',v:[['f','Forward'],['b','Backward']],def:'f'},{g:'Board',k:'s',l:'Letters',v:[['c','Consonants only'],['a','All letters']],def:'c'},{g:'Variant',k:'w',l:'Shown',v:[['o','One by one'],['a','All at once']],def:'o'}],
 how:'<p>Letters appear one by one or together. Type them back in order (or reversed). Consonants only avoids accidental words.</p>',
 gen:function(L){var n=Math.min(12,2+L),pool=(ST.s==='c'?'bcdfghjklmnpqrstvwxz':'abcdefghijklmnopqrstuvwxyz').split(''),s=[],i;for(i=0;i<n;i++)s.push(pick(pool));var a=s.slice();if(ST.d==='b')a.reverse();
  var q={t:'text',a:a.join(''),p:ST.d==='f'?'Type the letters in order':'Type them BACKWARDS',rv:'Answer: '+a.join('').toUpperCase()};
  if(ST.w==='o'){q.stream=s.map(function(c){return c.toUpperCase()});q.each=800}else{q.show='<div class="tc" style="font:900 36px Roboto;letter-spacing:.18em;margin:30px 0;word-break:break-all">'+s.join('').toUpperCase()+'</div>';q.ms=700*n+900}return q}});
