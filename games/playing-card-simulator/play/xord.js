function gcd(a,b){return b?gcd(b,a%b):a}
function IN(){return {g:'Variant',k:'in',l:'Answer by',v:[['c','Choices'],['t','Typing']],def:'c'}}
function fin2(q,a,sp,fmt){fmt=fmt||String;if(ST.in==='t'){q.typed='num';q.a=a;q.show=fmt(a);q.tol=1e-6}else{q.o=uniq(nopts(a,4,sp||3,fmt));q.a=fmt(a)}return q}
function rd(x,p){var m=Math.pow(10,p||0);return Math.round(x*m)/m}
QG({id:'xord',name:'Order of Operations',emoji:'🧮',tag:'BIDMAS/PEMDAS expressions.',
 opts:[{g:'Board',k:'l',l:'Steps',v:[[2,'2 operations'],[3,'3 operations'],[4,'4 operations']],def:3},{g:'Variant',k:'p',l:'Brackets',v:[['n','No brackets'],['y','With brackets'],['m','Some brackets']],def:'n'},IN()],
 how:'<p>Brackets first, then × and ÷, then + and −, left to right.</p>',
 gen:function(){var ops=['+','−','×'],n=ST.l+1,v=[],o=[],i,e,t=0;for(t=0;t<30;t++){v=[];o=[];for(i=0;i<n;i++)v.push(ri(2,9));for(i=0;i<n-1;i++)o.push(pick(ops));var br=ST.p==='y'||(ST.p==='m'&&R(2)),bi=R(n-1),parts=[];for(i=0;i<n;i++){var s=String(v[i]);if(br&&i===bi)s='('+s;if(br&&i===bi+1)s+=')';parts.push(s);if(i<n-1)parts.push(o[i])}
  e=parts.join(' ');var js=e.replace(/×/g,'*').replace(/−/g,'-');var r;try{r=Function('return '+js)()}catch(x){continue}if(Math.abs(r)<=400&&r===Math.floor(r))return fin2({p:'Evaluate',q:e,fs:26},r,Math.max(3,Math.round(Math.abs(r)/8)))}return fin2({p:'Evaluate',q:'2 + 3 × 4',fs:30},14,3)}});
