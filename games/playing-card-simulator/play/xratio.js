function gcd(a,b){return b?gcd(b,a%b):a}
function IN(){return {g:'Variant',k:'in',l:'Answer by',v:[['c','Choices'],['t','Typing']],def:'c'}}
function fin2(q,a,sp,fmt){fmt=fmt||String;if(ST.in==='t'){q.typed='num';q.a=a;q.show=fmt(a);q.tol=1e-6}else{q.o=uniq(nopts(a,4,sp||3,fmt));q.a=fmt(a)}return q}
function rd(x,p){var m=Math.pow(10,p||0);return Math.round(x*m)/m}
QG({id:'xratio',name:'Ratios & Rates',emoji:'🥣',tag:'Simplify ratios, scale recipes, compare prices.',
 opts:[{g:'Variant',k:'t',l:'Task',v:[['s','Simplify ratio'],['c','Scale a recipe'],['u','Unit rate'],['x','Mixed']],def:'s'},{g:'Board',k:'m',l:'Difficulty',v:[['e','Easy'],['h','Harder']],def:'e'}],
 how:'<p>Simplify ratios to lowest terms, scale amounts up or down, or find a rate per one unit.</p>',
 gen:function(){var t=ST.t==='x'?pick(['s','c','u']):ST.t,h=ST.m==='h';
  if(t==='s'){var a=ri(1,h?9:5),b=ri(1,h?9:5);if(gcd(a,b)>1||a===b)b=a+1;var k=ri(2,h?12:6),r=a+':'+b;return {p:'Simplify the ratio',q:(a*k)+' : '+(b*k),o:uniq(mix(r,[a+':'+(b+1),(a+1)+':'+b,b+':'+a,a+':'+(b*2),(a*k)+':'+b],4)),a:r}}
  if(t==='c'){var p=ri(2,h?9:5),c=ri(2,h?8:5),m=ri(2,h?9:5);return fin2({p:'A recipe uses '+p+' cups for '+c+' people. How many cups for '+(c*m)+' people?',q:'🥣',fs:46},p*m,3)}
  var n=ri(2,h?12:8),pr=ri(2,h?12:8)*n;return fin2({p:n+' items cost $'+pr+'. Price of one item ($)?',q:'🏷️',fs:46},pr/n,2)}});
