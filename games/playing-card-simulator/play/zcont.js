QG({id:'zcont',name:'Continent Sort',emoji:'🌍',tag:'Which continent is this country in?',
 opts:[{g:'Board',k:'n',l:'Continents',v:[[4,'4 (no Oceania/S.Am)'],[6,'All 6']],def:6},{g:'Variant',k:'w',l:'Show',v:[['n','Country name'],['f','Flag'],['c','Capital']],def:'n'}],
 how:'<p>Tap the continent that the country (or flag, or capital) belongs to.</p>',
 gen:function(){var N={E:'Europe',A:'Asia',F:'Africa',N:'North America',S:'South America',O:'Oceania'},keys=ST.n===4?['E','A','F','N']:['E','A','F','N','S','O'];
  var p=CT.filter(function(c){return keys.indexOf(c.k)>=0}),c=pick(p);
  return {p:'Which continent?',q:ST.w==='n'?c.n:ST.w==='f'?flagOf(c.i):c.c,fs:ST.w==='f'?84:30,o:keys.map(function(k){return N[k]}),a:N[c.k],keep:0,cols:2}}});
