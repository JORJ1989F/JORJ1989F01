function gcd(a,b){return b?gcd(b,a%b):a}
function IN(){return {g:'Variant',k:'in',l:'Answer by',v:[['c','Choices'],['t','Typing']],def:'c'}}
function fin2(q,a,sp,fmt){fmt=fmt||String;if(ST.in==='t'){q.typed='num';q.a=a;q.show=fmt(a);q.tol=1e-6}else{q.o=uniq(nopts(a,4,sp||3,fmt));q.a=fmt(a)}return q}
function rd(x,p){var m=Math.pow(10,p||0);return Math.round(x*m)/m}
QG({id:'xangle',name:'Angle Facts',emoji:'📐',tag:'Missing angles in lines, triangles and shapes.',
 opts:[{g:'Variant',k:'t',l:'Rule',v:[['c','Complementary (90°)'],['s','Straight line (180°)'],['t','Triangle (180°)'],['q','Quadrilateral (360°)'],['x','Mixed']],def:'s'},IN()],
 how:'<p>Complementary angles add to 90°, angles on a straight line to 180°, triangle angles to 180°, quadrilateral angles to 360°.</p>',
 gen:function(){var t=ST.t==='x'?pick(['c','s','t','q']):ST.t,tot,n,q;if(t==='c'){tot=90;n=1}else if(t==='s'){tot=180;n=1}else if(t==='t'){tot=180;n=2}else{tot=360;n=3}var parts=[],left=tot-10*(n+1),i;for(i=0;i<n;i++){var v=ri(10,Math.max(11,Math.floor(left/(n-i)*1.4)));v=Math.min(v,left-(n-i-1)*5);parts.push(Math.max(5,v));left-=parts[i]}var sum=parts.reduce(function(a,b){return a+b},0),x=tot-sum;if(x<=0){parts=parts.map(function(){return 20});x=tot-20*n}
  return fin2({p:{c:'Complementary angles',s:'Angles on a straight line',t:'Angles in a triangle',q:'Angles in a quadrilateral'}[t]+' — find x',q:parts.map(function(p){return p+'°'}).concat(['x']).join(', '),fs:26},x,Math.max(4,Math.round(x/6)),function(v){return v+'°'})}});
