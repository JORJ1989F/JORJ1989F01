MG({id:'mtotal',name:'Running Total',emoji:'➕',tag:'Numbers flash by; keep a running sum.',
 opts:[{g:'Variant',k:'s',l:'Signs',v:[['p','Plus only'],['m','Plus and minus']],def:'p'},{g:'Board',k:'r',l:'Size',v:[[5,'1–5'],[9,'1–9'],[20,'1–20']],def:9},{g:'Variant',k:'w',l:'Pace',v:[['n','Even'],['v','Varied']],def:'n'}],
 how:'<p>Numbers flash one at a time. Add them up (minus signs subtract) and type the final total with the keypad. A leading − is allowed.</p>',
 gen:function(L){var n=Math.min(12,2+L),s=[],t=0,i;for(i=0;i<n;i++){var v=ri(1,ST.r)*(ST.s==='m'&&Math.random()<.4?-1:1);s.push(v);t+=v}
  return {t:'num',a:t,stream:s.map(function(v){return v<0?'−'+(-v):'+'+v}),each:ST.w==='v'?900+R(600):1000,p:'Type the total',sp:'Keep adding…'}}});
