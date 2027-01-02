function gcd(a,b){return b?gcd(b,a%b):a}
function IN(){return {g:'Variant',k:'in',l:'Answer by',v:[['c','Choices'],['t','Typing']],def:'c'}}
function fin2(q,a,sp,fmt){fmt=fmt||String;if(ST.in==='t'){q.typed='num';q.a=a;q.show=fmt(a);q.tol=1e-6}else{q.o=uniq(nopts(a,4,sp||3,fmt));q.a=fmt(a)}return q}
function rd(x,p){var m=Math.pow(10,p||0);return Math.round(x*m)/m}
QG({id:'xdiv',name:'Division Drills',emoji:'➗',tag:'Divide with and without remainders.',
 opts:[{g:'Board',k:'t',l:'Divisor up to',v:[[5,'5'],[9,'9'],[12,'12'],[20,'20']],def:9},{g:'Variant',k:'r',l:'Remainders',v:[['n','Exact only'],['q','Quotient only (round down)'],['r','Remainder only']],def:'n'},IN()],
 how:'<p>Divide. <b>Quotient only</b> asks for the whole-number part; <b>Remainder only</b> asks what is left over.</p>',
 gen:function(){var b=ri(2,ST.t),q=ri(2,ST.t+3),r=ST.r==='n'?0:R(b),a=b*q+r;if(ST.r==='r')return fin2({p:'Remainder of',q:a+' ÷ '+b,fs:32},r,2);return fin2({p:ST.r==='n'?'Divide':'Whole-number part of',q:a+' ÷ '+b,fs:32},q,3)}});
