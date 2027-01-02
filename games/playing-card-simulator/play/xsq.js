function gcd(a,b){return b?gcd(b,a%b):a}
function IN(){return {g:'Variant',k:'in',l:'Answer by',v:[['c','Choices'],['t','Typing']],def:'c'}}
function fin2(q,a,sp,fmt){fmt=fmt||String;if(ST.in==='t'){q.typed='num';q.a=a;q.show=fmt(a);q.tol=1e-6}else{q.o=uniq(nopts(a,4,sp||3,fmt));q.a=fmt(a)}return q}
function rd(x,p){var m=Math.pow(10,p||0);return Math.round(x*m)/m}
QG({id:'xsq',name:'Squares & Roots',emoji:'√',tag:'Perfect squares and square roots.',
 opts:[{g:'Board',k:'m',l:'Up to',v:[[10,'10²'],[15,'15²'],[20,'20²'],[30,'30²']],def:15},{g:'Variant',k:'t',l:'Question',v:[['s','n² = ?'],['r','√n = ?'],['x','Mixed']],def:'s'},IN()],
 how:'<p>Squares and their roots.</p>',
 gen:function(){var n=ri(2,ST.m),t=ST.t==='x'?pick(['s','r']):ST.t;if(t==='s')return fin2({p:'Square',q:n+'²',fs:40},n*n,Math.max(3,n));return fin2({p:'Square root',q:'√'+(n*n),fs:40},n,3)}});
