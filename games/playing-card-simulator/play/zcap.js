QG({id:'zcap',name:'Capital Quest',emoji:'🏛️',tag:'Match countries and their capitals.',
 opts:[{g:'Board',k:'reg',l:'Region',v:[['all','World'],['E','Europe'],['A','Asia'],['F','Africa'],['N','N. America'],['S','S. America'],['O','Oceania']],def:'all'},{g:'Variant',k:'dir',l:'Direction',v:[['c','Country → capital'],['k','Capital → country'],['x','Mixed']],def:'c'},{g:'Board',k:'n',l:'Choices',v:[[3,'3'],[4,'4'],[6,'6']],def:4}],
 how:'<p>Pick the capital city of the country shown (or the country for a capital). Choose a region to narrow the pool.</p>',
 gen:function(){var p=CT.filter(function(c){return ST.reg==='all'||c.k===ST.reg}),all=CT,c=pick(p),d=ST.dir==='x'?pick(['c','k']):ST.dir;
  if(d==='c')return {p:'Capital of…',q:c.n,o:mix(c.c,all.map(function(x){return x.c}),ST.n),a:c.c};
  return {p:'Which country has this capital?',q:c.c,o:mix(c.n,all.map(function(x){return x.n}),ST.n),a:c.n}}});
