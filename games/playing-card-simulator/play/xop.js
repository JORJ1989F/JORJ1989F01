function gcd(a,b){return b?gcd(b,a%b):a}
function IN(){return {g:'Variant',k:'in',l:'Answer by',v:[['c','Choices'],['t','Typing']],def:'c'}}
function fin2(q,a,sp,fmt){fmt=fmt||String;if(ST.in==='t'){q.typed='num';q.a=a;q.show=fmt(a);q.tol=1e-6}else{q.o=uniq(nopts(a,4,sp||3,fmt));q.a=fmt(a)}return q}
function rd(x,p){var m=Math.pow(10,p||0);return Math.round(x*m)/m}
QG({id:'xop',name:'Missing Operator',emoji:'❓',tag:'Pick + − × ÷ to make the equation true.',
 opts:[{g:'Variant',k:'o',l:'Operators',v:[['a','+ and −'],['m','× and ÷'],['x','All four']],def:'x'},{g:'Board',k:'m',l:'Numbers up to',v:[[9,'9'],[12,'12'],[20,'20']],def:12}],
 how:'<p>Choose the operator that makes the equation correct. Only one operator works.</p>',
 gen:function(){var set=ST.o==='a'?['+','−']:ST.o==='m'?['×','÷']:['+','−','×','÷'],t=0,a,b,op,c;do{a=ri(2,ST.m);b=ri(2,ST.m);op=pick(set);if(op==='÷'){a=a*b}c=op==='+'?a+b:op==='−'?a-b:op==='×'?a*b:a/b;var cnt=0;set.forEach(function(o){var r=o==='+'?a+b:o==='−'?a-b:o==='×'?a*b:a/b;if(r===c)cnt++});t++}while((cnt!==1||c<0||c!==Math.floor(c))&&t<200);
  return {p:'Which operator?',q:a+' ? '+b+' = '+c,fs:34,o:set.slice(),a:op,keep:1,cols:set.length,ofs:30}}});
