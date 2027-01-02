QG({id:'zelem',name:'Element Match',emoji:'⚗️',tag:'Symbols, names and atomic numbers.',
 opts:[{g:'Variant',k:'t',l:'Match',v:[['s','Symbol → name'],['n','Name → symbol'],['z','Atomic number → name'],['x','Mixed']],def:'s'},{g:'Board',k:'m',l:'Elements',v:[[20,'First 20'],[36,'First 36'],[54,'First 54']],def:20},{g:'Board',k:'c',l:'Choices',v:[[3,'3'],[4,'4'],[6,'6']],def:4}],
 how:'<p>Match chemical symbols, names and atomic numbers for the periodic table.</p>',
 gen:function(){var P2=ELS.slice(0,ST.m),e=pick(P2),t=ST.t==='x'?pick(['s','n','z']):ST.t,nm=P2.map(function(x){return x.n}),sy=P2.map(function(x){return x.s});
  if(t==='s')return {p:'Name of this element',q:e.s,fs:52,o:mix(e.n,nm,ST.c),a:e.n};
  if(t==='n')return {p:'Symbol of '+e.n,q:e.n,o:mix(e.s,sy,ST.c),a:e.s};
  return {p:'Element number '+e.z,q:'#'+e.z,fs:48,o:mix(e.n,nm,ST.c),a:e.n}}});
