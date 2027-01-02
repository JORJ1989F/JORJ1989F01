function gcd(a,b){return b?gcd(b,a%b):a}
function IN(){return {g:'Variant',k:'in',l:'Answer by',v:[['c','Choices'],['t','Typing']],def:'c'}}
function fin2(q,a,sp,fmt){fmt=fmt||String;if(ST.in==='t'){q.typed='num';q.a=a;q.show=fmt(a);q.tol=1e-6}else{q.o=uniq(nopts(a,4,sp||3,fmt));q.a=fmt(a)}return q}
function rd(x,p){var m=Math.pow(10,p||0);return Math.round(x*m)/m}
QG({id:'xtarget',name:'Sum Target',emoji:'🎯',tag:'Pick the pair (or trio) that hits the target.',
 opts:[{g:'Variant',k:'t',l:'Operation',v:[['a','Add'],['m','Multiply'],['d','Difference'],['x','Mixed']],def:'a'},{g:'Board',k:'m',l:'Numbers up to',v:[[10,'10'],[20,'20'],[50,'50']],def:20},{g:'Board',k:'n',l:'Choices',v:[[3,'3'],[4,'4'],[6,'6']],def:4}],
 how:'<p>One of the options gives exactly the target — pick it.</p>',
 gen:function(){var t=ST.t==='x'?pick(['a','m','d']):ST.t,M=ST.t==='m'?Math.min(ST.m,12):ST.m,a=ri(2,M),b=ri(2,M),tg=t==='a'?a+b:t==='m'?a*b:Math.abs(a-b),sy=t==='a'?' + ':t==='m'?' × ':' − ',ok=(t==='d'&&b>a?b+sy+a:a+sy+b),o=[ok],tt=0;
  while(o.length<ST.n&&tt<300){tt++;var x=ri(2,M),y=ri(2,M),v=t==='a'?x+y:t==='m'?x*y:Math.abs(x-y);if(v===tg)continue;var s=(t==='d'&&y>x?y+sy+x:x+sy+y);if(o.indexOf(s)<0)o.push(s)}
  return {p:'Which makes',q:'= '+tg,fs:46,o:o,a:ok,cols:ST.n===3?1:2,ofs:26}}});
