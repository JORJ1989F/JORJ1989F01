function gcd(a,b){return b?gcd(b,a%b):a}
function IN(){return {g:'Variant',k:'in',l:'Answer by',v:[['c','Choices'],['t','Typing']],def:'c'}}
function fin2(q,a,sp,fmt){fmt=fmt||String;if(ST.in==='t'){q.typed='num';q.a=a;q.show=fmt(a);q.tol=1e-6}else{q.o=uniq(nopts(a,4,sp||3,fmt));q.a=fmt(a)}return q}
function rd(x,p){var m=Math.pow(10,p||0);return Math.round(x*m)/m}
QG({id:'xalg',name:'Solve for x',emoji:'🔤',tag:'One- and two-step equations.',
 opts:[{g:'Variant',k:'t',l:'Form',v:[['a','x + a = b'],['m','ax = b'],['t','ax + b = c'],['d','x/a + b = c'],['x','Mixed']],def:'a'},{g:'Board',k:'r',l:'Answer size',v:[[10,'up to 10'],[20,'up to 20'],[50,'up to 50']],def:10},{g:'Variant',k:'g',l:'Answers',v:[['p','Positive'],['n','May be negative']],def:'p'},IN()],
 how:'<p>Find the value of x. Undo operations in reverse order.</p>',
 gen:function(){var t=ST.t==='x'?pick(['a','m','t','d']):ST.t,x=ri(1,ST.r)*(ST.g==='n'&&R(2)?-1:1),a=ri(2,9),b=ri(1,20),sg=function(n){return n<0?'− '+(-n):'+ '+n},q;
  if(t==='a')q='x + '+b+' = '+(x+b);else if(t==='m')q=a+'x = '+(a*x);else if(t==='t')q=a+'x '+sg(b)+' = '+(a*x+b);else{x=a*ri(1,Math.max(2,Math.round(ST.r/3)))*(ST.g==='n'&&R(2)?-1:1);q='x/'+a+' '+sg(b)+' = '+(x/a+b)}
  return fin2({p:'x = ?',q:q,fs:28},x,3)}});
