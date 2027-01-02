function gcd(a,b){return b?gcd(b,a%b):a}
function IN(){return {g:'Variant',k:'in',l:'Answer by',v:[['c','Choices'],['t','Typing']],def:'c'}}
function fin2(q,a,sp,fmt){fmt=fmt||String;if(ST.in==='t'){q.typed='num';q.a=a;q.show=fmt(a);q.tol=1e-6}else{q.o=uniq(nopts(a,4,sp||3,fmt));q.a=fmt(a)}return q}
function rd(x,p){var m=Math.pow(10,p||0);return Math.round(x*m)/m}
QG({id:'xsub',name:'Subtract Sprint',emoji:'➖',tag:'Fast mental subtraction.',
 opts:[{g:'Board',k:'d',l:'Digits',v:[[1,'1-digit'],[2,'2-digit'],[3,'3-digit'],[4,'4-digit']],def:2},{g:'Variant',k:'g',l:'Answers',v:[['p','Never negative'],['n','May be negative']],def:'p'},IN()],
 how:'<p>Subtract the second number from the first. With "May be negative" the answer can fall below zero.</p>',
 gen:function(){var lo=ST.d===1?1:Math.pow(10,ST.d-1),hi=Math.pow(10,ST.d)-1,a=ri(lo,hi),b=ri(lo,hi);if(ST.g==='p'&&b>a){var t=a;a=b;b=t}return fin2({p:'Subtract',q:a+' − '+b,fs:30},a-b,Math.max(3,Math.round(Math.abs(a-b)/12)))}});
