QG({id:'zflag',name:'Flag Finder',emoji:'🚩',tag:'Name the country from its flag.',
 opts:[{g:'Board',k:'reg',l:'Region',v:[['all','World'],['E','Europe'],['A','Asia'],['F','Africa'],['N','N. America'],['S','S. America'],['O','Oceania']],def:'all'},{g:'Variant',k:'dir',l:'Direction',v:[['f','Flag → country'],['k','Country → flag']],def:'f'},{g:'Board',k:'n',l:'Choices',v:[[3,'3'],[4,'4'],[6,'6']],def:4}],
 how:'<p>Identify the country from its flag emoji, or find the flag for a named country.</p>',
 gen:function(){var p=CT.filter(function(c){return ST.reg==='all'||c.k===ST.reg}),c=pick(p);
  if(ST.dir==='f')return {p:'Which country?',q:flagOf(c.i),fs:84,h:100,o:mix(c.n,CT.map(function(x){return x.n}),ST.n),a:c.n};
  var o=mix(c.i,CT.map(function(x){return x.i}),ST.n).map(flagOf);return {p:'Find the flag of…',q:c.n,o:o,a:flagOf(c.i),ofs:40,cols:ST.n===3?3:ST.n===4?2:3}}});
