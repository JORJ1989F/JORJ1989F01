function gcd(a,b){return b?gcd(b,a%b):a}
function IN(){return {g:'Variant',k:'in',l:'Answer by',v:[['c','Choices'],['t','Typing']],def:'c'}}
function fin2(q,a,sp,fmt){fmt=fmt||String;if(ST.in==='t'){q.typed='num';q.a=a;q.show=fmt(a);q.tol=1e-6}else{q.o=uniq(nopts(a,4,sp||3,fmt));q.a=fmt(a)}return q}
function rd(x,p){var m=Math.pow(10,p||0);return Math.round(x*m)/m}
QG({id:'xgcd',name:'GCD & LCM',emoji:'🔗',tag:'Greatest common divisor and least common multiple.',
 opts:[{g:'Variant',k:'t',l:'Find the',v:[['g','GCD (highest common factor)'],['l','LCM'],['x','Either']],def:'g'},{g:'Board',k:'m',l:'Numbers up to',v:[[20,'20'],[50,'50'],[100,'100']],def:50},IN()],
 how:'<p>GCD: the largest number dividing both. LCM: the smallest number both divide into.</p>',
 gen:function(){var t=ST.t==='x'?pick(['g','l']):ST.t,a,b,g,t2=0;do{a=ri(4,ST.m);b=ri(4,ST.m);g=gcd(a,b);t2++}while((g===1||a===b||(t==='l'&&a*b/g>400))&&t2<100);var l=a*b/g;
  return t==='g'?fin2({p:'GCD of',q:a+' and '+b,fs:32},g,3):fin2({p:'LCM of',q:a+' and '+b,fs:32},l,Math.max(4,Math.round(l/8)))}});
