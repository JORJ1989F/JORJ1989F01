function gcd(a,b){return b?gcd(b,a%b):a}
function IN(){return {g:'Variant',k:'in',l:'Answer by',v:[['c','Choices'],['t','Typing']],def:'c'}}
function fin2(q,a,sp,fmt){fmt=fmt||String;if(ST.in==='t'){q.typed='num';q.a=a;q.show=fmt(a);q.tol=1e-6}else{q.o=uniq(nopts(a,4,sp||3,fmt));q.a=fmt(a)}return q}
function rd(x,p){var m=Math.pow(10,p||0);return Math.round(x*m)/m}
QG({id:'xadd',name:'Add Sprint',emoji:'➕',tag:'Fast mental addition.',
 opts:[{g:'Board',k:'d',l:'Digits',v:[[1,'1-digit'],[2,'2-digit'],[3,'3-digit'],[4,'4-digit']],def:2},{g:'Board',k:'n',l:'Numbers added',v:[[2,'2'],[3,'3'],[4,'4']],def:2},IN()],
 how:'<p>Add the numbers and answer by choice or by typing.</p>',
 gen:function(){var lo=ST.d===1?1:Math.pow(10,ST.d-1),hi=Math.pow(10,ST.d)-1,s=[],t=0,i;for(i=0;i<ST.n;i++){var v=ri(lo,hi);s.push(v);t+=v}return fin2({p:'Add',q:s.join(' + '),fs:ST.n>2?24:30},t,Math.max(3,Math.round(t/12)))}});
