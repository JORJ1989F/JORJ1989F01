function gcd(a,b){return b?gcd(b,a%b):a}
function IN(){return {g:'Variant',k:'in',l:'Answer by',v:[['c','Choices'],['t','Typing']],def:'c'}}
function fin2(q,a,sp,fmt){fmt=fmt||String;if(ST.in==='t'){q.typed='num';q.a=a;q.show=fmt(a);q.tol=1e-6}else{q.o=uniq(nopts(a,4,sp||3,fmt));q.a=fmt(a)}return q}
function rd(x,p){var m=Math.pow(10,p||0);return Math.round(x*m)/m}
QG({id:'xneg',name:'Negative Numbers',emoji:'🌡️',tag:'Signs, sums and products below zero.',
 opts:[{g:'Variant',k:'t',l:'Operation',v:[['a','Add / subtract'],['m','Multiply / divide'],['x','Mixed']],def:'a'},{g:'Board',k:'r',l:'Size',v:[[9,'to 9'],[20,'to 20'],[50,'to 50']],def:20},IN()],
 how:'<p>Mind the signs: two negatives multiply to a positive; subtracting a negative adds.</p>',
 gen:function(){var t=ST.t==='x'?pick(['a','m']):ST.t,s=function(n){return n<0?'('+n+')':String(n)},a=ri(-ST.r,ST.r)||3,b=ri(-ST.r,ST.r)||2;
  if(t==='a'){var o=R(2);return fin2({p:'Calculate',q:s(a)+(o?' − ':' + ')+s(b),fs:30},o?a-b:a+b,Math.max(3,Math.round(ST.r/4)))}
  a=ri(-12,12)||5;b=ri(-12,12)||4;if(R(2))return fin2({p:'Multiply',q:s(a)+' × '+s(b),fs:30},a*b,Math.max(3,Math.round(Math.abs(a*b)/8)));return fin2({p:'Divide',q:s(a*b)+' ÷ '+s(a),fs:30},b,3)}});
