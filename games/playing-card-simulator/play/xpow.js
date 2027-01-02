function gcd(a,b){return b?gcd(b,a%b):a}
function IN(){return {g:'Variant',k:'in',l:'Answer by',v:[['c','Choices'],['t','Typing']],def:'c'}}
function fin2(q,a,sp,fmt){fmt=fmt||String;if(ST.in==='t'){q.typed='num';q.a=a;q.show=fmt(a);q.tol=1e-6}else{q.o=uniq(nopts(a,4,sp||3,fmt));q.a=fmt(a)}return q}
function rd(x,p){var m=Math.pow(10,p||0);return Math.round(x*m)/m}
QG({id:'xpow',name:'Powers & Cubes',emoji:'⬆️',tag:'Exponents, cubes and powers of 2 and 10.',
 opts:[{g:'Variant',k:'t',l:'Powers of',v:[['c','Cubes'],['2','Two'],['10','Ten'],['m','Mixed bases 2–6']],def:'m'},{g:'Board',k:'e',l:'Max exponent',v:[[3,'up to 3'],[5,'up to 5'],[8,'up to 8']],def:5},IN()],
 how:'<p>Work out the power.</p>',
 gen:function(){var b=ST.t==='c'?ri(2,10):ST.t==='2'?2:ST.t==='10'?10:ri(2,6),e=ST.t==='c'?3:ri(2,ST.t==='m'&&ST.e>5?5:ST.e),a=Math.pow(b,e);return fin2({p:'Calculate',q:'<span>'+b+'<sup>'+e+'</sup></span>',fs:40},a,Math.max(3,Math.round(a/8)))}});
