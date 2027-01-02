function gcd(a,b){return b?gcd(b,a%b):a}
function IN(){return {g:'Variant',k:'in',l:'Answer by',v:[['c','Choices'],['t','Typing']],def:'c'}}
function fin2(q,a,sp,fmt){fmt=fmt||String;if(ST.in==='t'){q.typed='num';q.a=a;q.show=fmt(a);q.tol=1e-6}else{q.o=uniq(nopts(a,4,sp||3,fmt));q.a=fmt(a)}return q}
function rd(x,p){var m=Math.pow(10,p||0);return Math.round(x*m)/m}
QG({id:'xfrac',name:'Fraction Of',emoji:'🍰',tag:'Find a fraction of an amount.',
 opts:[{g:'Variant',k:'f',l:'Fractions',v:[['e','½ ¼ ¾'],['m','Thirds & fifths'],['h','Any (up to twelfths)']],def:'e'},{g:'Board',k:'m',l:'Amount up to',v:[[40,'40'],[120,'120'],[600,'600']],def:120},IN()],
 how:'<p>Divide by the bottom, multiply by the top. Amounts are chosen to divide exactly.</p>',
 gen:function(){var d=ST.f==='e'?pick([2,4,4]):ST.f==='m'?pick([3,5,3,5,10]):ri(2,12),n=ri(1,d-1),k=ri(1,Math.max(1,Math.floor(ST.m/d))),amt=d*k;if(amt<d*2)amt=d*2;return fin2({p:'Find '+n+'/'+d+' of',q:String(amt),fs:46},amt/d*n,Math.max(3,Math.round(amt/d*n/6)))}});
