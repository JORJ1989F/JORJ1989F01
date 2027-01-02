QG({id:'zstate',name:'US States',emoji:'🗽',tag:'State capitals and abbreviations.',
 opts:[{g:'Variant',k:'t',l:'Quiz on',v:[['c','Capitals'],['a','Abbreviations'],['x','Mixed']],def:'c'},{g:'Board',k:'n',l:'Choices',v:[[3,'3'],[4,'4'],[6,'6']],def:4},{g:'Variant',k:'d',l:'Direction',v:[['f','State → answer'],['r','Answer → state']],def:'f'}],
 how:'<p>Match each US state with its capital city or two-letter postal code.</p>',
 gen:function(){var s=pick(STS),t=ST.t==='x'?pick(['c','a']):ST.t,k=t==='c'?'c':'a',all=STS.map(function(x){return x[k]});
  if(ST.d==='f')return {p:(t==='c'?'Capital':'Abbreviation')+' of…',q:s.n,o:mix(s[k],all,ST.n),a:s[k]};
  return {p:'Which state?',q:s[k],o:mix(s.n,STS.map(function(x){return x.n}),ST.n),a:s.n}}});
