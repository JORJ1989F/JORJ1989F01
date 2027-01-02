function toRom(n){var m=[[1000,'M'],[900,'CM'],[500,'D'],[400,'CD'],[100,'C'],[90,'XC'],[50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']],r='';m.forEach(function(x){while(n>=x[0]){r+=x[1];n-=x[0]}});return r}
QG({id:'zroman',name:'Roman Numerals',emoji:'🏛',tag:'Convert between Roman and Arabic numbers.',
 opts:[{g:'Variant',k:'d',l:'Direction',v:[['r','Roman → number'],['a','Number → Roman'],['x','Mixed']],def:'r'},{g:'Board',k:'max',l:'Range',v:[[20,'1–20'],[100,'1–100'],[500,'1–500'],[3999,'1–3999']],def:100},{g:'Variant',k:'in',l:'Answer by',v:[['c','Choices'],['t','Typing']],def:'c'}],
 how:'<p>Convert Roman numerals to numbers or back. Typing mode: for numbers use the keypad; for Roman answers choices are shown.</p>',
 gen:function(){var n=ri(1,ST.max),d=ST.d==='x'?pick(['r','a']):ST.d;
  if(d==='r'){var q={p:'What number is this?',q:toRom(n),a:n};if(ST.in==='t'){q.typed='num';q.show=n;return q}q.o=nopts(n,4,Math.max(3,Math.floor(n/8)),String);q.a=String(n);return q}
  var rs=uniq(nopts(n,4,Math.max(3,Math.floor(n/8)),function(x){return toRom(Math.max(1,x))}));return {p:'Write '+n+' in Roman numerals',q:String(n),o:rs,a:toRom(n)}}});
