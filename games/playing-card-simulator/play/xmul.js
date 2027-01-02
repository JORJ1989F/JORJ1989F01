function gcd(a,b){return b?gcd(b,a%b):a}
function IN(){return {g:'Variant',k:'in',l:'Answer by',v:[['c','Choices'],['t','Typing']],def:'c'}}
function fin2(q,a,sp,fmt){fmt=fmt||String;if(ST.in==='t'){q.typed='num';q.a=a;q.show=fmt(a);q.tol=1e-6}else{q.o=uniq(nopts(a,4,sp||3,fmt));q.a=fmt(a)}return q}
function rd(x,p){var m=Math.pow(10,p||0);return Math.round(x*m)/m}
QG({id:'xmul',name:'Times Tables',emoji:'✖️',tag:'Multiplication facts and missing factors.',
 opts:[{g:'Board',k:'t',l:'Tables up to',v:[[5,'5×'],[9,'9×'],[12,'12×'],[20,'20×']],def:12},{g:'Variant',k:'m',l:'Question',v:[['p','a × b = ?'],['f','a × ? = c'],['x','Mixed']],def:'p'},IN()],
 how:'<p>Multiply, or find the missing factor.</p>',
 gen:function(){var a=ri(2,ST.t),b=ri(2,ST.t),m=ST.m==='x'?pick(['p','f']):ST.m;if(m==='p')return fin2({p:'Multiply',q:a+' × '+b,fs:34},a*b,Math.max(2,Math.round(a*b/10)));return fin2({p:'Find the missing factor',q:a+' × ? = '+(a*b),fs:30},b,3)}});
